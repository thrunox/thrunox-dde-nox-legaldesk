import { hasStampText, permissionIssue } from './permissions.js';
import { PDFDocument, PDFName, PDFDict, PDFArray, PDFRawStream, PDFRef, PDFInvalidObject, PDFHexString, PDFString } from '../split-pdf/vendor/pdf-lib-1.17.1.js';
import { MAX_PAGES, SplitError } from '../split-pdf/plan.js';
import { MAX_IMAGE_PIXELS, MAX_PAGE_POINTS, safetyMessages } from '../split-pdf/limits.js';

const pdfName = name => PDFName.of(name);
const nameValue = object => object instanceof PDFName ? object.decodeText() : '';
const boxes = ['MediaBox', 'CropBox', 'BleedBox', 'TrimBox', 'ArtBox'];
const activeActions = new Set(['JavaScript', 'Launch', 'SubmitForm', 'ImportData', 'Rendition', 'RichMediaExecute', 'GoToR', 'GoToE', 'URI', 'Movie', 'Sound']);

function fail(code) {
  throw new SplitError(code, safetyMessages[code]);
}

const dictionary = object => object instanceof PDFDict;

function knownFieldLock(params) {
  if (!dictionary(params)) return false;
  const action = nameValue(params.lookup(pdfName('Action')));
  if (action === 'All') return true;
  const fields = params.lookup(pdfName('Fields'));
  return ['Include', 'Exclude'].includes(action) && fields instanceof PDFArray &&
    fields.asArray().every(field => field instanceof PDFString || field instanceof PDFHexString);
}

function inspectGraph(document) {
  const {context, catalog} = document;
  const flags = new Set();
  const levels = [];
  let mdpKnown = true;
  let nonSignatureField = false;
  const seen = new Set();
  const stack = [...context.enumerateIndirectObjects().map(([, object]) => object), context.trailerInfo.Root];
  while (stack.length) {
    let object = stack.pop();
    if (object instanceof PDFRef) {
      object = context.lookup(object);
      if (!object) continue; // Null references are permitted as optional PDF values.
    }
    if (object instanceof PDFRawStream) {
      if (object.dict.has(pdfName('F'))) flags.add('active');
      object = object.dict;
    }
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
      flags.add('image-present');
      const width = object.lookup(pdfName('Width'))?.asNumber?.();
      const height = object.lookup(pdfName('Height'))?.asNumber?.();
      if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0 || width * height > MAX_IMAGE_PIXELS) {
        flags.add('image');
      }
    }
    const method = value('TransformMethod');
    if (type === 'Sig' || type === 'DocTimeStamp' || has('ByteRange')) flags.add('signature');
    if (has('DocMDP') || method === 'DocMDP') flags.add('certified');
    const fieldLock = value('FT') === 'Sig' && has('V') && has('Lock');
    if (method === 'FieldMDP' || fieldLock) flags.add('field-lock');
    if (fieldLock && !knownFieldLock(object.lookup(pdfName('Lock')))) mdpKnown = false;
    if (method === 'DocMDP' || method === 'FieldMDP') {
      const params = object.lookup(pdfName('TransformParams'));
      if (!dictionary(params)) {
        mdpKnown = false;
      } else if (method === 'DocMDP') {
        const level = params.lookup(pdfName('P'))?.asNumber?.();
        if ([1, 2, 3].includes(level)) levels.push(level);
        else mdpKnown = false;
      } else if (!knownFieldLock(params)) {
        mdpKnown = false;
      }
    }
    if (['UR', 'UR3'].includes(method)) flags.add('structure');
    if (value('FT') === 'Sig') flags.add('signature-field');
    else if (has('FT')) nonSignatureField = true;
    if (has('XFA')) flags.add('xfa');
    if (has('AcroForm')) flags.add('form');
    if (subType === 'Stamp') {
      const title = object.lookup(pdfName('Name'));
      if (title && hasStampText(String(title))) flags.add('stamp');
    }
    if (type === 'Filespec' || type === 'EmbeddedFile' || subType === 'FileAttachment' || has('EmbeddedFiles') || has('AF')) flags.add('attachment');
    if (activeActions.has(value('S')) || has('JS') || has('JavaScript') || has('AA') ||
        ['RichMedia', 'Movie', 'Sound', 'Screen', '3D'].includes(subType)) flags.add('active');
    if (has('Annots')) {
      const annotations = object.lookup(pdfName('Annots'));
      if (!(annotations instanceof PDFArray) || annotations.asArray().some(entry => {
        const annotation = context.lookup(entry);
        if (!dictionary(annotation)) return true;
        return !isSignatureWidget(annotation);
      })) flags.add('annotation');
    }
    for (const key of ['Title', 'Subject', 'Keywords', 'Contents', 'NM']) {
      const entry = object.lookup(pdfName(key));
      if ((entry instanceof PDFString || entry instanceof PDFHexString) &&
          (key !== 'Contents' || subType === 'Stamp') && hasStampText(entry.decodeText().slice(0, 4096))) flags.add('stamp');
    }
    for (const [, entry] of object.entries()) stack.push(entry);
  }
  if (catalog.has(pdfName('OpenAction'))) flags.add('active');
  const perms = catalog.lookup(pdfName('Perms'));
  if (catalog.has(pdfName('Perms')) && (!dictionary(perms) || perms.keys().some(key => key.decodeText() !== 'DocMDP'))) flags.add('structure');
  if (['OCProperties', 'Threads', 'Collection', 'SpiderInfo', 'Requirements'].some(key => catalog.has(pdfName(key)))) flags.add('structure');
  if (flags.has('certified') && levels.length !== 1) mdpKnown = false;
  const signed = flags.has('signature') || flags.has('certified') || flags.has('field-lock');
  return {flags, security: {
    signed, certified: flags.has('certified'), fieldRestricted: flags.has('field-lock'),
    docMdpLevel: levels[0] ?? null, mdpKnown, stamped: flags.has('stamp'), imagePresent: flags.has('image-present'),
  }, signatureOnly: flags.has('signature-field') && !nonSignatureField && !flags.has('xfa')};
}

function isSignatureWidget(annotation) {
  return nameValue(annotation.lookup(pdfName('Subtype'))) === 'Widget' &&
    [annotation, annotation.lookup(pdfName('Parent'))].some(field =>
      dictionary(field) && nameValue(field.lookup(pdfName('FT'))) === 'Sig');
}

function stripSignatures(pdf) {
  pdf.catalog.delete(pdfName('AcroForm'));
  const {context} = pdf;
  for (const page of pdf.getPages()) {
    const annots = page.node.lookup(pdfName('Annots'));
    if (annots instanceof PDFArray) {
      for (let index = annots.size() - 1; index >= 0; index--) {
        const entry = annots.lookup(index);
        if (dictionary(entry) && isSignatureWidget(entry)) annots.remove(index);
      }
    }
  }
  for (const [ref, entry] of context.enumerateIndirectObjects()) {
    if (dictionary(entry) && (['Sig', 'DocTimeStamp'].includes(nameValue(entry.lookup(pdfName('Type')))) ||
        nameValue(entry.lookup(pdfName('FT'))) === 'Sig' || isSignatureWidget(entry) || entry.has(pdfName('ByteRange')))) context.delete(ref);
  }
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

export async function parseStructure(bytes) {
  try {
    return await PDFDocument.load(bytes, {updateMetadata: false, throwOnInvalidObject: true});
  } catch (error) {
    const encrypted = /input document to .* is encrypted/i.test(error.message);
    fail(encrypted ? 'encrypted' : 'unreadable');
  }
}

export async function inspectStructure(bytes, pdf, operation, encryption, original) {
  const {flags, security, signatureOnly} = inspectGraph(pdf);
  const pageCount = checkPages(pdf);
  const syntax = new TextDecoder('latin1').decode(original);
  // Check retained revisions even when a later update removes the certification entry.
  // Decryption rewrites the cross-reference chain, so encrypted history must be treated conservatively.
  if (operation !== 'inspect') {
    const revisions = /startxref[\t\r\n ]+(\d+)[\t\r\n ]+%%EOF/g;
    const previous = [];
    let prior;
    for (const mark of syntax.matchAll(revisions)) {
      if (prior && Number(prior[1]) < prior.index) previous.push(prior);
      if (previous.length > 6 || (encryption.encrypted && previous.length)) {
        security.mdpKnown = false;
        break;
      }
      prior = mark;
    }
    if (security.mdpKnown) {
      for (const match of previous) {
        try {
          const old = await parseStructure(original.subarray(0, match.index + match[0].length));
          const {security: earlier} = inspectGraph(old);
          security.signed ||= earlier.signed;
          security.certified ||= earlier.certified;
          security.fieldRestricted ||= earlier.fieldRestricted;
          security.mdpKnown &&= earlier.mdpKnown;
          security.stamped ||= earlier.stamped;
        } catch {
          security.mdpKnown = false;
        }
      }
    }
  }
  if (encryption.encrypted && /\/(?:ByteRange|DocMDP|FieldMDP)\b/.test(syntax)) security.signed = true;
  const properties = {...security, ...encryption};
  const issue = permissionIssue(properties, operation);
  if (operation !== 'inspect' && !issue) {
    if (flags.has('active')) fail('active');
    if (flags.has('structure')) fail('structure');
    if (flags.has('image')) fail('image');
    if (flags.has('xfa')) fail('form');
    if (security.signed && flags.has('form') && !signatureOnly) fail('form');
    if (operation !== 'merge') {
      if (flags.has('signature-field') && !security.signed) fail('signature-field');
      if (flags.has('form') && !security.signed) fail('form');
      if (flags.has('attachment')) fail('attachment');
      if (flags.has('annotation')) fail('annotation');
    }
  }
  let working = encryption.encrypted && !issue ? bytes : null;
  if (operation !== 'inspect' && !issue && security.signed) {
    stripSignatures(pdf);
    working = await pdf.save({updateFieldAppearances: false});
  }
  const review = ['Outlines', 'PageLabels', 'StructTreeRoot', 'Metadata', 'Dests', 'ViewerPreferences', 'Names', 'OutputIntents', 'MarkInfo', 'Lang']
    .some(key => pdf.catalog.has(pdfName(key)));
  return {pageCount, review, security: properties, issue, working};
}
