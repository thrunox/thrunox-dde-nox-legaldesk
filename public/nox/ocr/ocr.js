import {loadLocalPdf, checkMagicPdfHeader} from '../pdf-local.js';
import {PDFDocument, degrees} from '../split-pdf/vendor/pdf-lib-1.17.1.js';

const $ = selector => document.querySelector(selector);
const searchable = new URLSearchParams(location.search).get('tool') === 'searchable-pdf';
const source = $('#source'), run = $('#run'), clear = $('#clear'), download = $('.download');
const status = $('#status');
const title = searchable ? 'Searchable PDF' : 'OCR';
$('h1').textContent = title;
document.title = title + ' · NOX LegalDesk';
$('nav a:nth-child(' + (searchable ? 2 : 1) + ')').setAttribute('aria-current','page');
$('#help').textContent = searchable
  ? 'Add selectable text to scans and download a searchable PDF. Pages with existing text are kept as they are.'
  : 'Extract printed English text from scans. Review and copy the result or download a text file.';
if (searchable) run.textContent = 'Create searchable PDF';
source.disabled = false;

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
source.onchange = reset;
clear.onclick = () => { source.value = ''; reset(); };

function scaleFor(width,height) {
  return Math.min(3, 3600 / Math.max(width,height), Math.sqrt(7000000 / (width*height)));
}

async function processFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d',{alpha:false});
  let pdf, output, worker, bitmap;
  const pages = [];
  let empty = 0;
  try {
    if (checkMagicPdfHeader(bytes)) {
      pdf = await loadLocalPdf(bytes.slice());
      if (pdf.numPages > 50) throw new Error('Split the PDF into groups of up to 50 pages first.');
      if (searchable) output = await PDFDocument.load(bytes);
    } else {
      if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Choose a PDF, JPG, PNG or WebP file.');
      bitmap = await createImageBitmap(file);
      const scale = Math.min(1,scaleFor(bitmap.width,bitmap.height));
      canvas.width = Math.ceil(bitmap.width*scale);
      canvas.height = Math.ceil(bitmap.height*scale);
      ctx.fillStyle = 'white';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      if (searchable) {
        output = await PDFDocument.create();
        const image = await output.embedJpg(canvas.toDataURL('image/jpeg',0.96));
        const size = image.scale(0.5);
        output.addPage([size.width,size.height]).drawImage(image,size);
      }
    }
    const count = pdf?.numPages || 1;
    for (let n=1; n<=count; n++) {
      const message = 'Page '+n+' of '+count;
      status.textContent = message+' · Reading…';
      const page = await pdf?.getPage(n);
      let view;
      try {
        if (page) {
          const {items} = await page.getTextContent();
          const existing = items.map(i => (i.str || '') + (i.hasEOL ? '\n' : '')).join('').trim();
          if (existing) {
            pages.push(existing);
            continue;
          }
          const size = page.getViewport({scale:1});
          view = page.getViewport({scale:scaleFor(size.width,size.height)});
          canvas.width = Math.ceil(view.width);
          canvas.height = Math.ceil(view.height);
          await page.render({canvasContext:ctx,viewport:view,background:'white'}).promise;
        }
        if (!worker) {
          status.textContent = 'Loading English recognition…';
          const base = new URL('./vendor/',import.meta.url).href;
          worker = await Tesseract.createWorker('eng',1,{
            workerPath:base+'worker.min.js', corePath:base, langPath:base.slice(0,-1),
            workerBlobURL:false, cacheMethod:'none', errorHandler:()=>{}
          });
        }
        status.textContent = message+' · Recognizing text…';
        const {data} = await worker.recognize(canvas,{pdfTextOnly:true},{text:true,pdf:searchable});
        pages.push(data.text.trim());
        if (!data.text.trim()) { empty++; continue; }
        if (searchable) {
          const target = output.getPage(n-1);
          const [layer] = await output.embedPdf(data.pdf);
          // Map the lower left of the displayed scan back to the PDF crop box.
          const [x,y] = view ? view.convertToPdfPoint(0,view.height) : [0,0];
          target.drawPage(layer,{
            x,y,rotate:degrees(page?.rotate || 0),
            width:view ? canvas.width/view.scale : target.getWidth(),
            height:view ? canvas.height/view.scale : target.getHeight()
          });
        }
      } finally { page?.cleanup(); }
    }
    if (empty === count) throw new Error('No text detected. Try a clearer, upright English scan.');
    const text = pages.join('\n\n');
    const blob = searchable ? new Blob([await output.save()],{type:'application/pdf'})
      : new Blob([text],{type:'text/plain;charset=utf-8'});
    if (!searchable) {
      $('textarea').value = text;
      $('#preview').hidden = false;
    }
    download.href = URL.createObjectURL(blob);
    download.download = file.name.replace(/\.[^.]+$/,'') + (searchable ? '-searchable.pdf' : '-ocr.txt');
    download.textContent = searchable ? 'Download PDF' : 'Download TXT';
    download.hidden = false;
    status.textContent = 'Text found on '+(count-empty)+' of '+count+' pages.';
  } finally {
    bitmap?.close();
    canvas.width = canvas.height = 0;
    await worker?.terminate();
    await pdf?.loadingTask.destroy();
  }
}
run.onclick = async () => {
  reset();
  source.disabled = run.disabled = clear.disabled = true;
  status.textContent = 'Opening file…';
  try { await processFile(source.files[0]); }
  catch (error) {
    status.textContent = '';
    $('#error').textContent = error.name === 'PasswordException' ? 'Unlock this PDF first.'
      : error.message || 'Recognition failed. Try a smaller scan.';
  } finally { source.disabled = run.disabled = clear.disabled = false; }
};
