import { SplitError, validateSplitPlan } from './plan.js';
import { formatBytes, INSPECTION_TIMEOUT, MAX_IMAGE_PIXELS, MAX_PAGE_POINTS, safetyMessages } from './limits.js';

const { checkMagicPdfHeader, createLocalPdfWorker, startLocalPdf } =
  await import('../pdf-local.js' + new URL(import.meta.url).search);

function abortable(promise, signal) {
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason);
    signal.addEventListener('abort', abort, {once: true});
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
  });
}

export function operateWorker(data, signal, transfer = [], url = new URL('./worker.js', import.meta.url), progress = () => {}) {
  signal.throwIfAborted();
  const worker = new Worker(url, {type: 'module'});
  const work = new Promise((resolve, reject) => {
    worker.onmessage = ({data}) => {
      if (data.phase) progress(data);
      else if (data.error) reject(new SplitError('worker', data.error));
      else resolve(data.result);
    };
    worker.onerror = event => {
      event.preventDefault();
      reject(new SplitError('worker', 'Could not start local document processing. Reload this page and try again.'));
    };
    worker.onmessageerror = () => reject(new SplitError('worker', 'Could not read the local processing result.'));
    worker.postMessage(data, transfer);
  });
  return abortable(work, signal).finally(() => worker.terminate());
}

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
  return new SplitError('unreadable', error.name === 'PasswordException' ? safetyMessages.encrypted : safetyMessages.unreadable);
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

async function validateRenderer(session, document, pageCount) {
  if (document.numPages !== pageCount) throw new SplitError('unreadable', safetyMessages.unreadable);
  const [metadata, permissions, signatures, actions] = await session.step(Promise.all([
    document.getMetadata(), document.getPermissions(), document.getSignatures(), document.hasJSActions(),
  ]));
  if (metadata.info?.EncryptFilterName || permissions !== null) throw new SplitError('encrypted', safetyMessages.encrypted);
  if (signatures?.length || metadata.info?.IsSignaturesPresent) throw new SplitError('signature', safetyMessages.signature);
  if (document.isPureXfa || metadata.info?.IsAcroFormPresent || metadata.info?.IsXFAPresent) throw new SplitError('form', safetyMessages.form);
  if (actions) throw new SplitError('active', safetyMessages.active);
  // Request geometry without rendering or decoding page images.
  const geometry = [];
  for (let from = 1; from <= pageCount; from += 12) {
    const batch = Array.from({length: Math.min(12, pageCount - from + 1)}, (_, offset) => document.getPage(from + offset));
    geometry.push(...(await session.step(Promise.all(batch))).map(pageGeometry));
  }
  return geometry;
}

export async function inspectSource(file, limits, controller) {
  if (!file.size || file.size > limits.sourceBytes) {
    throw new SplitError('limit', 'Select a PDF between 1 byte and ' + formatBytes(limits.sourceBytes) + '.');
  }
  const {signal} = controller;
  const timeout = setTimeout(() => controller.abort(new SplitError('timeout', 'Document inspection timed out. Try a smaller or simpler PDF.')), INSPECTION_TIMEOUT);
  let session;
  try {
    const bytes = await readFile(file, signal);
    const trailer = new TextDecoder().decode(bytes.subarray(-2_048));
    if (!checkMagicPdfHeader(bytes) || !/%%EOF[\x00\x09\x0a\x0c\x0d\x20]*$/.test(trailer)) {
      throw new SplitError('header', 'Select a readable PDF file. This file has an invalid PDF header or ending.');
    }
    const {pageCount, review} = await operateWorker({operation: 'inspect', bytes}, signal, [bytes.buffer]);
    session = createSession(signal);
    const document = await session.open(await readFile(file, signal));
    const geometry = await validateRenderer(session, document, pageCount);
    return {document, geometry, pageCount, review, dispose: session.dispose};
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
    const document = await session.open(await readFile(source.file, signal));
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
    return {document, dispose: session.dispose};
  } catch (error) {
    session.dispose();
    throw publicPdfError(error);
  } finally {
    clearTimeout(timeout);
  }
}
