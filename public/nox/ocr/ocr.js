import {loadLocalPdf, checkMagicPdfHeader} from '../pdf-local.js';
import {PDFDocument, degrees} from '../split-pdf/vendor/pdf-lib-1.17.1.js';
import {OPS, Util} from '../../e-stamp/vendor/pdfjs-6.5.438/pdf.min.js';
import {makeWord} from '../convert/word.js';

const $ = selector => document.querySelector(selector);
const source = $('#source'), run = $('#run'), clear = $('#clear'), download = $('.download');
const status = $('#status');
const modeInputs = [...document.querySelectorAll('input[name="output"]')];

const initialParam = new URLSearchParams(location.search).get('tool');
let searchable = initialParam !== 'ocr';

function syncModeUI(updateUrl = false) {
  for (const input of modeInputs) {
    input.checked = (input.value === 'searchable-pdf') === searchable;
  }
  run.textContent = searchable ? 'Create searchable PDF' : 'Extract to Word (.docx)';
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set('tool', searchable ? 'searchable-pdf' : 'ocr');
    history.replaceState(null, '', url.search);
  }
}

function reset() {
  if (download.href) URL.revokeObjectURL(download.href);
  download.removeAttribute('href');
  download.hidden = $('#preview').hidden = true;
  $('textarea').value = status.textContent = $('#error').textContent = '';
  const file = source.files[0];
  $('#filename').textContent = file?.name || '';
  clear.disabled = !file;
  run.disabled = !file || !file.size || file.size > 25_000_000;
  if (file && run.disabled) $('#error').textContent = 'Choose a nonempty file up to 25 MB.';
}

for (const input of modeInputs) {
  input.addEventListener('change', () => {
    searchable = input.value === 'searchable-pdf';
    syncModeUI(true);
    reset();
  });
}

source.onchange = reset;
clear.onclick = () => { source.value = ''; reset(); };
syncModeUI(false);
source.disabled = false;

function scaleFor(width, height) {
  return Math.min(3, 3600 / Math.max(width, height), Math.sqrt(7000000 / (width * height)));
}

// A page number or a short digital heading can sit on top of a full-page scan.
async function hasScan(page) {
  const {fnArray} = await page.getOperatorList();
  return fnArray.some(op => op === OPS.paintImageXObject || op === OPS.paintInlineImageXObject);
}

// Mask selectable runs only on the temporary OCR canvas, never in the output.
function maskText(ctx, view, items) {
  for (const item of items) {
    if (!item.str?.trim()) continue;
    const [a, b, , , x, y] = Util.transform(view.transform, item.transform);
    const h = Math.max(1, item.height * view.scale);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(b, a));
    ctx.fillStyle = 'white';
    ctx.fillRect(-1, -h * 1.05, item.width * view.scale + 2, h * 1.4);
    ctx.restore();
  }
}

async function withTimeout(task, ms, message) {
  let timer;
  try {
    return await Promise.race([task, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), ms);
    })]);
  } finally { clearTimeout(timer); }
}

async function processFile(file, makeSearchable) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', {alpha: false});
  let pdf, output, worker, bitmap;
  const pages = [];
  let empty = 0, progressLabel = '';
  try {
    if (checkMagicPdfHeader(bytes)) {
      pdf = await loadLocalPdf(bytes.slice());
      if (pdf.numPages > 50) throw new Error('Split the PDF into groups of up to 50 pages first.');
      if (makeSearchable) output = await PDFDocument.load(bytes);
    } else {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        throw new Error('Choose a PDF, JPG, PNG or WebP file.');
      }
      bitmap = await createImageBitmap(file);
      const scale = Math.min(Math.max(1, 1800 / Math.max(bitmap.width, bitmap.height)), scaleFor(bitmap.width, bitmap.height));
      canvas.width = Math.ceil(bitmap.width * scale);
      canvas.height = Math.ceil(bitmap.height * scale);
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      if (makeSearchable) {
        output = await PDFDocument.create();
        const image = await output.embedJpg(canvas.toDataURL('image/jpeg', 0.96));
        const size = {width: bitmap.width / 2, height: bitmap.height / 2};
        output.addPage([size.width, size.height]).drawImage(image, size);
      }
    }
    const count = pdf?.numPages || 1;
    for (let n = 1; n <= count; n++) {
      const message = 'Page ' + n + ' of ' + count;
      status.textContent = message + ' · Reading…';
      const page = await pdf?.getPage(n);
      let view, existing = '';
      try {
        if (page) {
          const {items} = await page.getTextContent();
          existing = items.map(i => (i.str || '') + (i.hasEOL ? '\n' : '')).join('').trim();
          if (existing && (existing.length > 200 || !await hasScan(page))) {
            pages.push(existing);
            continue;
          }
          const size = page.getViewport({scale: 1});
          view = page.getViewport({scale: scaleFor(size.width, size.height)});
          canvas.width = Math.ceil(view.width);
          canvas.height = Math.ceil(view.height);
          await page.render({canvasContext: ctx, viewport: view, background: 'white'}).promise;
          if (existing) maskText(ctx, view, items);
        }
        if (!worker) {
          status.textContent = 'Loading English recognition…';
          const base = new URL('./vendor/', import.meta.url).href;
          let fail;
          const failure = new Promise((_, reject) => { fail = reject; });
          const loading = Tesseract.createWorker('eng', 1, {
            workerPath: base + 'worker.min.js', corePath: base, langPath: base.slice(0, -1),
            workerBlobURL: false, cachePath: 'nox-english-v1',
            logger: ({status: stage, progress}) => {
              if (stage === 'recognizing text' && progressLabel && Number.isFinite(progress)) {
                status.textContent = progressLabel + ' ' + Math.round(progress * 100) + '%';
              }
            },
            errorHandler: () => fail(new Error('Could not load English OCR. Check your connection and try again.'))
          });
          try {
            worker = await withTimeout(Promise.race([loading, failure]), 90000, 'OCR took too long to load. Check your connection and retry.');
          } catch (error) {
            loading.then(w => w.terminate()).catch(() => {});
            throw error;
          }
        }
        status.textContent = progressLabel = message + ' · Recognizing text…';
        const recognize = mode => withTimeout(worker.recognize(canvas,
          {pdfTextOnly: true, tessedit_pageseg_mode: mode}, {text: true, pdf: makeSearchable}),
          120000, 'Recognition timed out. Try splitting the document or using a smaller image.');
        let {data} = await recognize('3');
        if (!data.text.trim() || data.confidence < 60) {
          status.textContent = progressLabel = message + ' · Checking small or scattered text…';
          const alternate = (await recognize('11')).data;
          if (alternate.text.trim() && (!data.text.trim() || alternate.confidence > data.confidence)) data = alternate;
        }
        const detected = data.text.trim();
        pages.push([detected, existing].filter(Boolean).join('\n'));
        if (!detected) { if (!existing) empty++; continue; }
        if (makeSearchable) {
          const target = output.getPage(n - 1);
          const [layer] = await output.embedPdf(data.pdf);
          // Map the lower left of the displayed scan back to the PDF crop box.
          const [x, y] = view ? view.convertToPdfPoint(0, view.height) : [0, 0];
          target.drawPage(layer, {
            x, y, rotate: degrees(page?.rotate || 0),
            width: view ? canvas.width / view.scale : target.getWidth(),
            height: view ? canvas.height / view.scale : target.getHeight()
          });
        }
      } finally { page?.cleanup(); }
    }
    if (empty === count) throw new Error('No text detected. Try a clearer, upright English scan.');
    const text = pages.join('\n\n');
    const blob = makeSearchable
      ? new Blob([await output.save()], {type: 'application/pdf'})
      : makeWord(pages);
    if (!makeSearchable) {
      $('textarea').value = text;
      $('#preview').hidden = false;
    }
    download.href = URL.createObjectURL(blob);
    download.download = file.name.replace(/\.[^.]+$/, '') + (makeSearchable ? '-searchable.pdf' : '-ocr.docx');
    download.textContent = makeSearchable ? 'Download PDF' : 'Download DOCX';
    download.hidden = false;
    status.textContent = 'Text found on ' + (count - empty) + ' of ' + count + ' pages.';
  } finally {
    bitmap?.close();
    canvas.width = canvas.height = 0;
    await worker?.terminate();
    await pdf?.loadingTask.destroy();
  }
}

run.onclick = async () => {
  reset();
  const makeSearchable = searchable;
  for (const input of modeInputs) input.disabled = true;
  source.disabled = run.disabled = clear.disabled = true;
  status.textContent = 'Opening file…';
  try {
    await processFile(source.files[0], makeSearchable);
  } catch (error) {
    status.textContent = '';
    $('#error').textContent = error.name === 'PasswordException'
      ? 'Unlock this PDF first.'
      : error.message || 'Recognition failed. Try a smaller scan.';
  } finally {
    for (const input of modeInputs) input.disabled = false;
    source.disabled = run.disabled = clear.disabled = false;
  }
};
