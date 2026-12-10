import { SplitError } from '../split-pdf/plan.js';
import { INSPECTION_TIMEOUT, formatBytes } from '../split-pdf/limits.js';
import { abortable, operateWorker } from './worker-client.js';
import { requestPassword } from './dialog.js';
import { hasStampText } from './permissions.js';

const worker = new URL('./worker.js', import.meta.url);

export async function inspectFile(file, operation, limit, signal = new AbortController().signal) {
  if (!file.size) throw new SplitError('header', 'Invalid PDF file. Select a nonempty PDF.');
  if (file.size > limit) throw new SplitError('limit', 'File exceeds supported limits. Select a PDF up to ' + formatBytes(limit) + '.');
  const original = new Uint8Array(await abortable(file.arrayBuffer(), signal));
  const header = new TextDecoder().decode(original.subarray(0, 1024));
  const trailer = new TextDecoder().decode(original.subarray(-2048));
  if (!/%PDF-\d\.\d/.test(header)) throw new SplitError('header', 'Invalid PDF file. Select another file.');
  const xref = /startxref\s+(\d+)\s+%%EOF[\x00\x09\x0a\x0c\x0d\x20]*$/.exec(trailer);
  const offset = xref ? Number(xref[1]) : -1;
  if (offset < 0 || offset >= original.length ||
      !/^(?:xref\s|\d+\s+\d+\s+obj\b)/.test(new TextDecoder().decode(original.subarray(offset, offset + 64)))) {
    throw new SplitError('header', 'Damaged PDF structure. This file has an invalid PDF ending or cross-reference. Select another file.');
  }
  const attempt = async (password = '', scoped = signal, passwordProtected = false) => {
    const bytes = original.slice();
    const deadline = new AbortController();
    const timeout = setTimeout(() => deadline.abort(new SplitError('timeout', 'PDF inspection timed out. Try a smaller or simpler file.')), INSPECTION_TIMEOUT);
    try {
      return await operateWorker({bytes, operation, password, passwordProtected}, AbortSignal.any([scoped, deadline.signal]), [bytes.buffer], worker);
    } finally {
      clearTimeout(timeout);
    }
  };
  let result = await attempt();
  const passwordProtected = Boolean(result.passwordRequired);
  if (passwordProtected) {
    result = await requestPassword(file.name, false, signal, (password, scoped) => attempt(password, scoped, true));
    if (!result) return {passwordRequired: true};
  }
  if (result.issue && result.security?.encrypted && result.security.mdpKnown && !result.security.certified && !result.security.fieldRestricted &&
      result.security.credential !== 'owner') {
    const owner = await requestPassword(file.name, true, signal, (password, scoped) => attempt(password, scoped, passwordProtected));
    if (owner) result = owner;
  }
  if (result.failure) throw result.failure;
  if (result.error) throw new SplitError('structure', result.error);
  if (result.issue) return {...result, working: undefined};
  const {working, ...details} = result;
  const workingFile = working ? new Blob([working], {type: 'application/pdf'}) : file;
  return {...details, workingFile};
}

export async function classifyPreview(pdf, security, step = promise => promise) {
  // Sample a few pages for advisory labels. Image-only scans do not need OCR.
  let containsText = false;
  for (const index of new Set([1, Math.min(2, pdf.numPages), pdf.numPages])) {
    const page = await step(pdf.getPage(index));
    try {
      const content = await step(page.getTextContent({disableNormalization: false}));
      const sample = content.items.slice(0, 400).map(item => item.str ?? '').join(' ').slice(0, 8192);
      containsText ||= Boolean(sample.trim());
      security.stamped ||= hasStampText(sample);
    } catch (error) {
      if (error instanceof SplitError || error.name === 'AbortError') throw error;
      // Text extraction is advisory. A readable canvas can still display a scan.
      containsText = true;
    } finally {
      page.cleanup();
    }
  }
  security.scanned = security.imagePresent && !containsText;
}
