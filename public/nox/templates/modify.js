import {PDFDocument,StandardFonts,degrees,rgb} from '../split-pdf/vendor/pdf-lib-1.17.1.js';
import {hasPdfSignatureMarker} from '../pdf-local.js';

async function read(blob){
  const bytes=new Uint8Array(await blob.arrayBuffer());
  if(hasPdfSignatureMarker(bytes))throw Error('Use an unsigned original for editing.');
  const doc=await PDFDocument.load(bytes,{updateMetadata:false});
  if(doc.getForm().getFields().length)throw Error('Use a flat PDF without interactive fields.');
  return doc;
}
function pick(){
  return new Promise(resolve=>{
    const input=document.createElement('input');
    input.type='file';input.accept='application/pdf';
    input.onchange=()=>resolve(input.files[0]);
    input.oncancel=()=>resolve(null);
    input.click();
  });
}
export async function modify(blob,mode){
  const extra=mode==='merge'?await pick():null;
  if(mode==='merge'&&!extra)return;
  if(blob.size+(extra?.size||0)>40000000)throw Error('Use PDFs totalling up to 40 MB.');
  const doc=await read(blob);
  if(extra){
    const appendix=await read(extra);
    if(doc.getPageCount()+appendix.getPageCount()>300)throw Error('Use up to 300 pages.');
    for(const page of await doc.copyPages(appendix,appendix.getPageIndices()))doc.addPage(page);
  }
  if(mode==='watermark'){
    const text=prompt('Watermark text (up to 60 Latin characters)','DRAFT')?.trim();
    if(!text)return;
    if(text.length>60||!/^[ -~]+$/.test(text))throw Error('Use up to 60 basic English letters, numbers or punctuation marks.');
    const font=await doc.embedFont(StandardFonts.HelveticaBold);
    for(const page of doc.getPages()){
      const {width,height}=page.getSize();
      const size=Math.min(72,Math.min(width,height)*.8/font.widthOfTextAtSize(text,1));
      const half=font.widthOfTextAtSize(text,size)/2;
      page.drawText(text,{font,size,x:width/2-half*.866,y:height/2-half*.5,rotate:degrees(30),opacity:.16,color:rgb(.2,.3,.45)});
    }
  }
  const result=new Blob([await doc.save({useObjectStreams:true})],{type:'application/pdf'});
  if(mode==='compress'&&result.size>=blob.size)throw Error('Already optimized. Lossless compression did not reduce the size.');
  return result;
}
