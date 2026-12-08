import { PDFDocument, degrees } from '../split-pdf/vendor/pdf-lib-1.17.1.js';
import { validatePlan } from './model.js';

const boxes = ['getMediaBox', 'getCropBox', 'getBleedBox', 'getTrimBox', 'getArtBox'];

self.onmessage = async ({data: {bytes, sourceId, count, plan, byteLimit}}) => {
  try {
    validatePlan(plan, sourceId, count);
    const original = await PDFDocument.load(bytes, {updateMetadata:false, throwOnInvalidObject:true});
    if (original.getPageCount() !== count) throw new Error();
    const sourcePages = original.getPages();
    let total = 0;
    const outputs = [];
    for (const [index, output] of plan.outputs.entries()) {
      self.postMessage({phase:'writing', index});
      const wholeDocument = output.pages.length === count && output.pages.every((page, i) => page.sourceIndex === i);
      const target = wholeDocument ? original : await PDFDocument.create();
      const pages = wholeDocument ? sourcePages : await target.copyPages(original, output.pages.map(page => page.sourceIndex));
      pages.forEach((page, i) => {
        page.setRotation(degrees(output.pages[i].rotation));
        if (!wholeDocument) target.addPage(page);
      });
      const result = await target.save({updateFieldAppearances:false});
      total += result.byteLength;
      if (total > byteLimit) {
        self.postMessage({error:'The complete output exceeds the device limit. Select fewer pages or save fewer files.'});
        return;
      }
      const check = await PDFDocument.load(result, {updateMetadata:false, throwOnInvalidObject:true});
      if (check.getPageCount() !== pages.length) throw new Error();
      check.getPages().forEach((page, position) => {
        const {sourceIndex, rotation} = output.pages[position];
        if (page.getRotation().angle !== rotation || boxes.some(method => {
          const expected = sourcePages[sourceIndex][method]();
          const actual = page[method]();
          return Object.keys(expected).some(key => Math.abs(expected[key] - actual[key]) > .001);
        })) throw new Error();
      });
      outputs.push(new Blob([result], {type:'application/pdf'}));
    }
    self.postMessage({result:outputs});
  } catch {
    self.postMessage({error:'The organized document could not be verified. No output was published.'});
  }
};
