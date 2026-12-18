import { getDocument, GlobalWorkerOptions, PDFWorker, AnnotationMode } from '../e-stamp/vendor/pdfjs-6.5.438/pdf.min.js';

const vendorBase = new URL('../e-stamp/vendor/pdfjs-6.5.438/', import.meta.url);
GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.js', vendorBase).href;

export {MOBILE_BREAKPOINT, MOBILE_LIMITS, DESKTOP_LIMITS, LIMITS} from './pdf-limits.js';

export function hasPdfSignatureMarker(bytes) {
  const ascii = new TextDecoder('latin1').decode(bytes);
  return (
    ascii.includes('/ByteRange') &&
    (ascii.includes('/Type/Sig') ||
      ascii.includes('/Type /Sig') ||
      ascii.includes('/SubFilter/adbe') ||
      ascii.includes('/SubFilter /adbe') ||
      ascii.includes('/SubFilter/ETSI') ||
      ascii.includes('/SubFilter /ETSI'))
  );
}

export function checkMagicPdfHeader(bytes) {
  if (bytes.length < 5) return false;
  return new TextDecoder().decode(bytes.subarray(0, 1024)).includes('%PDF-');
}

export { AnnotationMode };

export function startLocalPdf(data, options = {}) {
  return getDocument({
    data,
    stopAtErrors: true,
    enableXfa: false,
    isEvalSupported: false,
    cMapUrl: new URL('cmaps/', vendorBase).href,
    cMapPacked: true,
    standardFontDataUrl: new URL('standard_fonts/', vendorBase).href,
    wasmUrl: new URL('wasm/', vendorBase).href,
    iccUrl: new URL('iccs/', vendorBase).href,
    maxImageSize: 32_000_000,
    ...options,
  });
}

export function createLocalPdfWorker() {
  const port = new Worker(GlobalWorkerOptions.workerSrc, {type: 'module'});
  const worker = PDFWorker.create({port, verbosity: 0});
  return {port, worker, destroy() { worker.destroy(); port.terminate(); }};
}

export async function loadLocalPdf(data) {
  const task = startLocalPdf(data);
  try {
    return await task.promise;
  } catch (error) {
    await task.destroy().catch(() => {});
    throw error;
  }
}
