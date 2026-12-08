import { PDFDocument, PDFName, PDFDict, PDFArray, PDFRawStream, PDFRef, PDFInvalidObject } from './vendor/pdf-lib-1.17.1.js';
import { MAX_PAGES, SplitError } from './plan.js';
import { MAX_IMAGE_PIXELS, MAX_PAGE_POINTS, safetyMessages } from './limits.js';

const pdfName = name => PDFName.of(name);
const nameValue = object => object instanceof PDFName ? object.decodeText() : '';
const boxes = ['MediaBox', 'CropBox', 'BleedBox', 'TrimBox', 'ArtBox'];
const activeActions = new Set(['JavaScript', 'Launch', 'SubmitForm', 'ImportData', 'Rendition', 'RichMediaExecute', 'GoToR', 'GoToE', 'URI', 'Movie', 'Sound']);

function fail(code) {
  throw new SplitError(code, safetyMessages[code]);
}

function inspectGraph(document) {
  const {context, catalog} = document;
  const flags = new Set();
  const seen = new Set();
  const stack = [...context.enumerateIndirectObjects().map(([, object]) => object), context.trailerInfo.Root];
  while (stack.length) {
    let object = stack.pop();
    if (object instanceof PDFRef) {
      object = context.lookup(object);
      if (!object) continue; // Null references are permitted as optional PDF values.
    }
    if (object instanceof PDFRawStream) object = object.dict;
    if (object instanceof PDFInvalidObject) fail('unreadable');
    if (!(object instanceof PDFDict || object instanceof PDFArray) || seen.has(object)) continue;
    seen.add(object);
    if (seen.size > 200_000) fail('resources');
    if (object instanceof PDFArray) {
      for (let index = 0; index < object.size(); index++) stack.push(object.get(index));
      continue;
    }
    const has = key => object.has(pdfName(key));
    const value = key => nameValue(object.lookup(pdfName(key)));
    const type = value('Type');
    const subType = value('Subtype');
    if (subType === 'Image') {
      const width = object.lookup(pdfName('Width'))?.asNumber?.();
      const height = object.lookup(pdfName('Height'))?.asNumber?.();
      if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0 || width * height > MAX_IMAGE_PIXELS) {
        flags.add('image');
      }
    }
    if (type === 'Sig' || type === 'DocTimeStamp' || has('ByteRange') || has('DocMDP') ||
        ['DocMDP', 'FieldMDP', 'UR', 'UR3'].includes(value('TransformMethod'))) flags.add('signature');
    if (value('FT') === 'Sig') flags.add('signature-field');
    if (has('XFA') || has('AcroForm')) flags.add('form');
    if (type === 'Filespec' || type === 'EmbeddedFile' || subType === 'FileAttachment' || has('EmbeddedFiles') || has('AF')) flags.add('attachment');
    if (activeActions.has(value('S')) || has('JS') || has('JavaScript') || has('AA') ||
        ['RichMedia', 'Movie', 'Sound', 'Screen', '3D'].includes(subType)) flags.add('active');
    if (has('Annots')) {
      const annotations = object.lookup(pdfName('Annots'));
      if (!(annotations instanceof PDFArray) || annotations.size()) flags.add('annotation');
    }
    for (const [, entry] of object.entries()) stack.push(entry);
  }
  if (catalog.has(pdfName('OpenAction'))) flags.add('active');
  if (['OCProperties', 'Threads', 'Collection', 'SpiderInfo', 'Requirements', 'Perms'].some(key => catalog.has(pdfName(key)))) flags.add('structure');
  return ['signature', 'signature-field', 'form', 'attachment', 'annotation', 'active', 'structure', 'image'].find(code => flags.has(code));
}

function checkPages(pdf) {
  const pages = pdf.getPages();
  if (!pages.length || pages.length > MAX_PAGES) fail('pages');
  for (const page of pages) {
    const unit = page.node.lookup(pdfName('UserUnit'));
    const scale = unit?.asNumber?.() ?? 1;
    const rotation = page.getRotation().angle;
    if (!Number.isFinite(scale) || scale <= 0 || !Number.isInteger(rotation) || rotation % 90 !== 0) fail('dimensions');
    for (const name of boxes) {
      const {x, y, width, height} = page['get' + name]();
      if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0 ||
          Math.max(width, height) * scale > MAX_PAGE_POINTS || Math.max(Math.abs(x), Math.abs(y)) * scale > MAX_PAGE_POINTS * 2) fail('dimensions');
    }
  }
  return pages.length;
}

export async function inspectStructure(bytes) {
  let pdf;
  try {
    pdf = await PDFDocument.load(bytes, {updateMetadata: false, throwOnInvalidObject: true});
  } catch (error) {
    fail(error.constructor?.name === 'EncryptedPDFError' || /input document to .* is encrypted/i.test(error.message) ? 'encrypted' : 'unreadable');
  }
  if (pdf.isEncrypted || pdf.context.trailerInfo.Encrypt) fail('encrypted');
  const blocked = inspectGraph(pdf);
  if (blocked) fail(blocked);
  const pageCount = checkPages(pdf);
  const review = ['Outlines', 'PageLabels', 'StructTreeRoot', 'Metadata', 'Dests', 'ViewerPreferences', 'Names', 'OutputIntents', 'MarkInfo', 'Lang']
    .some(key => pdf.catalog.has(pdfName(key)));
  return {pageCount, review};
}
