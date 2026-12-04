import { getDocument, GlobalWorkerOptions, AnnotationMode } from './vendor/pdfjs-6.5.438/pdf.min.js';

const vendor = new URL('./vendor/pdfjs-6.5.438/', import.meta.url);
GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.js', vendor).href;

const root = document.getElementById('document-review');
const element = id => root.querySelector('#document-' + id);
const fileInput = element('file');
const status = element('status');
const sigWarning = element('sig-warning');
const viewer = element('view');
const compact = matchMedia('(max-width: 760px)');
const fileLimit = () => compact.matches ? { mb: 15, pages: 100 } : { mb: 40, pages: 300 };

function showLimits() {
  const {mb, pages} = fileLimit();
  element('limit').textContent = 'Up to ' + mb + ' MB and ' + pages + ' pages.';
}
showLimits();
compact.addEventListener('change', showLimits);

let generation = 0;
let loading = null;
let pdf = null;
let pageNumber = 0;
let rendering = false;

function announce(detail) {
  root.dispatchEvent(new CustomEvent('documentchange', {bubbles: true, detail}));
}

function clearDocument() {
  generation++;
  const previous = loading;
  loading = null;
  pdf = null;
  pageNumber = 0;
  rendering = false;
  fileInput.value = '';
  status.textContent = '';
  if (sigWarning) sigWarning.hidden = true;
  viewer.hidden = true;
  element('remove').hidden = true;
  const canvas = element('canvas');
  canvas.width = canvas.height = 1;
  element('counter').textContent = '';
  previous?.destroy().catch(() => {});
  announce(null);
}
window.clearDocumentPreview = clearDocument;

element('remove').addEventListener('click', () => {
  clearDocument();
  fileInput.focus();
});

function buttons() {
  element('back').disabled = rendering || pageNumber <= 1;
  element('forward').disabled = rendering || !pdf || pageNumber >= pdf.numPages;
}

async function drawPage(number, version) {
  rendering = true;
  buttons();
  const page = await pdf.getPage(number);
  if (version !== generation) return;
  const base = page.getViewport({scale: 1});
  const scale = Math.min(1500 / base.width, 1800 / base.height);
  if (!Number.isFinite(scale) || scale <= 0) throw new Error('Invalid PDF page dimensions.');
  const viewport = page.getViewport({scale});
  const next = document.createElement('canvas');
  next.width = Math.max(1, Math.floor(viewport.width));
  next.height = Math.max(1, Math.floor(viewport.height));
  next.id = 'document-canvas';
  next.setAttribute('role', 'img');
  next.setAttribute('aria-label', 'Document preview, page ' + number);
  await page.render({canvas: next, viewport, annotationMode: AnnotationMode.ENABLE}).promise;
  if (version !== generation) return;
  element('canvas').replaceWith(next);
  page.cleanup();
  pageNumber = number;
  element('stamp').hidden = number !== 1;
  element('counter').textContent = 'Page ' + number + ' of ' + pdf.numPages;
  viewer.hidden = false;
  rendering = false;
  buttons();
}

async function navigate(direction) {
  const number = pageNumber + direction;
  if (!pdf || rendering || number < 1 || number > pdf.numPages) return;
  const version = generation;
  try {
    await drawPage(number, version);
  } catch {
    if (version === generation) {
      clearDocument();
      status.textContent = 'This page could not be displayed. Choose a readable PDF and try again.';
    }
  }
}
element('back').addEventListener('click', () => navigate(-1));
element('forward').addEventListener('click', () => navigate(1));

function hasSignatureMarkers(buffer) {
  const raw = new TextDecoder('latin1').decode(buffer);
  return raw.includes('/ByteRange') && (raw.includes('/Type/Sig') || raw.includes('/Type /Sig') || raw.includes('/SubFilter/adbe') || raw.includes('/SubFilter /adbe') || raw.includes('/SubFilter/ETSI') || raw.includes('/SubFilter /ETSI'));
}

class SelectionError extends Error {}
fileInput.addEventListener('change', async () => {
  const file = fileInput.files[0];
  if (!file) return;
  clearDocument();
  const version = generation;
  element('remove').hidden = false;
  status.textContent = 'Opening ' + file.name + '…';
  try {
    const limits = fileLimit();
    if (file.size > limits.mb * 1000000) throw new SelectionError('Choose a PDF smaller than ' + limits.mb + ' MB.');
    const buffer = await file.arrayBuffer();
    if (version !== generation) return;
    if (!new TextDecoder().decode(buffer.slice(0, 1024)).includes('%PDF-')) {
      throw new SelectionError('Choose a valid PDF file.');
    }
    const hash = await crypto.subtle.digest('SHA-256', buffer);
    if (version !== generation) return;
    const signedPdf = hasSignatureMarkers(buffer);
    loading = getDocument({
      data: new Uint8Array(buffer), stopAtErrors: true, enableXfa: false, isEvalSupported: false,
      cMapUrl: new URL('cmaps/', vendor).href, cMapPacked: true,
      standardFontDataUrl: new URL('standard_fonts/', vendor).href, wasmUrl: new URL('wasm/', vendor).href,
      iccUrl: new URL('iccs/', vendor).href, maxImageSize: 32_000_000
    });
    const opened = await loading.promise;
    if (version !== generation) return;
    const metadata = await opened.getMetadata();
    if (version !== generation) return;
    if (metadata.info.EncryptFilterName) throw new SelectionError('Choose an unencrypted PDF to preview.');
    if (opened.numPages > limits.pages) throw new SelectionError('Choose a PDF with ' + limits.pages + ' pages or fewer.');
    pdf = opened;
    await drawPage(1, version);
    if (version !== generation) return;
    if (sigWarning) sigWarning.hidden = !signedPdf;
    status.textContent = file.name + ' · ' + opened.numPages + (opened.numPages === 1 ? ' page' : ' pages');
    const fingerprint = Array.from(new Uint8Array(hash), value => value.toString(16).padStart(2, '0')).join('');
    announce({fingerprint, filename: file.name, pages: opened.numPages, sizeBytes: file.size, hasSignature: signedPdf});
  } catch (error) {
    if (version !== generation) return;
    clearDocument();
    status.textContent = error instanceof SelectionError ? error.message
      : error.name === 'PasswordException' ? 'Choose an unencrypted PDF to preview.'
      : 'This PDF could not be previewed. Choose a readable PDF and try again.';
  }
});
