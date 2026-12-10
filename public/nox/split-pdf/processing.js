import { SplitError, validateSplitPlan } from './plan.js';
import { formatBytes, INSPECTION_TIMEOUT, MAX_IMAGE_PIXELS, MAX_PAGE_POINTS, safetyMessages } from './limits.js';

const { checkMagicPdfHeader, createLocalPdfWorker, startLocalPdf } =
  await import('../pdf-local.js' + new URL(import.meta.url).search);

import { abortable, operateWorker } from '../pdf-security/worker-client.js';
import { inspectFile, classifyPreview } from '../pdf-security/inspection.js';
export { operateWorker };

export function createSession(signal) {
  const runner = createLocalPdfWorker();
  const failure = new AbortController();
  const sessionSignal = AbortSignal.any([signal, failure.signal]);
  const tasks = new Set();
  const broken = event => {
    event.preventDefault();
    failure.abort(new SplitError('worker', 'The PDF engine could not finish reading this document.'));
  };
  runner.port.addEventListener('error', broken);
  let closed = false;

  function dispose() {
    if (closed) return;
    closed = true;
    sessionSignal.removeEventListener('abort', dispose);
    for (const task of tasks) {
      // Let PDF.js clear its state and terminate the worker even if its reply is delayed.
      void task.destroy().catch(() => {});
    }
    tasks.clear();
    runner.destroy();
  }
  sessionSignal.addEventListener('abort', dispose, {once: true});
  return {
    async open(bytes) {
      sessionSignal.throwIfAborted();
      const task = startLocalPdf(bytes, {worker: runner.worker, verbosity: 0, canvasMaxAreaInBytes: 32_000_000,
        maxImageSize: MAX_IMAGE_PIXELS, useWasm: true, useSystemFonts: false});
      tasks.add(task);
      return abortable(task.promise, sessionSignal);
    },
    async close(document) {
      if (closed) return;
      await abortable(document.loadingTask.destroy(), sessionSignal);
      tasks.delete(document.loadingTask);
    },
    step: promise => abortable(promise, sessionSignal),
    dispose,
  };
}

export async function readFile(file, signal) {
  signal.throwIfAborted();
  return new Uint8Array(await abortable(file.arrayBuffer(), signal));
}

function publicPdfError(error) {
  if (error instanceof SplitError || error.name === 'AbortError') return error;
  return new SplitError('unreadable', error.name === 'PasswordException' ? 'Unsupported encryption.' : 'Unable to read PDF pages. Select another file.');
}

export function pageGeometry(page) {
  const {view, rotate, userUnit} = page;
  const [left, bottom, right, top] = view;
  if (![...view, rotate, userUnit].every(Number.isFinite) || right <= left || top <= bottom ||
    userUnit <= 0 || Math.max(right - left, top - bottom) * userUnit > MAX_PAGE_POINTS) {
    throw new SplitError('dimensions', safetyMessages.dimensions);
  }
  return [...view, rotate, userUnit];
}

async function verifyUnencrypted(session, document) {
  const [metadata, permissions] = await session.step(Promise.all([document.getMetadata(), document.getPermissions()]));
  if (metadata.info?.EncryptFilterName || permissions !== null) {
    throw new SplitError('encrypted', 'The PDF engines disagree about this file’s encryption. Select another file or obtain an authorized copy.');
  }
}

async function validateRenderer(session, document, pageCount) {
  if (document.numPages !== pageCount) throw new SplitError('unreadable', safetyMessages.unreadable);
  await verifyUnencrypted(session, document);
  if (document.isPureXfa || await session.step(document.hasJSActions())) throw new SplitError('active', safetyMessages.active);
  // Request geometry without rendering or decoding page images.
  const geometry = [];
  for (let from = 1; from <= pageCount; from += 12) {
    const batch = Array.from({length: Math.min(12, pageCount - from + 1)}, (_, offset) => document.getPage(from + offset));
    geometry.push(...(await session.step(Promise.all(batch))).map(pageGeometry));
  }
  return geometry;
}

export async function inspectSource(file, limits, controller, operation) {
  const {signal} = controller;
  const checked = await inspectFile(file, operation, limits.sourceBytes, signal);
  if (checked.issue) throw new SplitError('permissions', checked.issue);
  if (checked.passwordRequired) throw new DOMException('Password entry cancelled.', 'AbortError');
  const deadline = new AbortController();
  const scoped = AbortSignal.any([signal, deadline.signal]);
  const timeout = setTimeout(() => deadline.abort(new SplitError('timeout', 'Document inspection timed out. Try a smaller or simpler PDF.')), INSPECTION_TIMEOUT);
  let session;
  try {
    session = createSession(scoped);
    const document = await session.open(await readFile(checked.workingFile, scoped));
    const geometry = await validateRenderer(session, document, checked.pageCount);
    await classifyPreview(document, checked.security, session.step);
    return {...checked, document, geometry, dispose: session.dispose};
  } catch (error) {
    session?.dispose();
    throw publicPdfError(error);
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateSplit(source, plan, limits, signal, progress) {
  validateSplitPlan(plan, source.id, source.pageCount);
  const session = createSession(signal);
  const results = [];
  let totalSize = 0;
  try {
    const document = await session.open(await readFile(source.workingFile, signal));
    if (document.numPages !== source.pageCount) throw new SplitError('unreadable', safetyMessages.unreadable);
    for (const [index, entry] of plan.outputs.entries()) {
      const {sourcePageIndices, filename} = entry;
      const part = index + 1;
      progress('Creating PDF ' + part + ' of ' + plan.outputs.length + '…', index, plan.outputs.length);
      const data = await session.step(document.extractPages([{document: null, includePages: sourcePageIndices}]));
      const invalid = () => new SplitError('verification', 'PDF ' + part + ' could not be verified. No results were published.');
      if (!data?.byteLength || !checkMagicPdfHeader(data)) throw invalid();
      totalSize += data.byteLength;
      if (totalSize > limits.outputBytes) {
        throw new SplitError('limit', 'The outputs exceed ' + formatBytes(limits.outputBytes) + '. Reduce the selection or number of outputs.');
      }
      progress('Verifying PDF ' + part + ' of ' + plan.outputs.length + '…', index, plan.outputs.length);
      const blob = new Blob([data], {type: 'application/pdf'});
      // PDF.js transfers its input buffer, so keep the downloadable Blob before verifying.
      const verified = await session.open(data);
      if (verified.numPages !== sourcePageIndices.length) throw invalid();
      for (const [position, sourceIndex] of sourcePageIndices.entries()) {
        const geometry = pageGeometry(await session.step(verified.getPage(position + 1)));
        if (geometry.some((value, i) => Math.abs(value - source.geometry[sourceIndex][i]) > 0.001)) throw invalid();
      }
      await session.close(verified);
      results.push({...entry, blob});
      progress('Verified PDF ' + part + ' of ' + plan.outputs.length + '.', part, plan.outputs.length);
    }
    return {results, totalSize};
  } catch (error) {
    if (error instanceof SplitError || error.name === 'AbortError') throw error;
    throw new SplitError('generation', 'The split could not be completed. No results were published. Review the settings and retry.');
  } finally {
    session.dispose();
  }
}

export const createZip = (outputs, limit, signal) => operateWorker({
  operation: 'zip',
  outputs: outputs.map(({filename, blob}) => ({filename, blob})),
  limit,
}, signal);

export async function openVerifiedPdf(blob, signal, expectedPages) {
  const deadline = new AbortController();
  const scoped = AbortSignal.any([signal, deadline.signal]);
  const timeout = setTimeout(() => deadline.abort(new SplitError('timeout', 'The local PDF preview timed out.')), INSPECTION_TIMEOUT);
  const session = createSession(scoped);
  try {
    const document = await session.open(await readFile(blob, scoped));
    if (document.numPages !== expectedPages) throw new SplitError('verification', safetyMessages.unreadable);
    await verifyUnencrypted(session, document);
    return {document, dispose: session.dispose};
  } catch (error) {
    session.dispose();
    throw publicPdfError(error);
  } finally {
    clearTimeout(timeout);
  }
}
