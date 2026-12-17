import {loadLocalPdf, checkMagicPdfHeader} from '../pdf-local.js';
import {zipSync} from '../split-pdf/vendor/fflate-0.8.3.js';
import {PDFDocument,StandardFonts} from '../split-pdf/vendor/pdf-lib-1.17.1.js';
import {makeWord,readWord} from './word.js';

function requireValue(test,message){
  if(!test)throw new Error(message);
}
function canvas(width,height){
  const c=document.createElement('canvas');
  c.width=Math.ceil(width);
  c.height=Math.ceil(height);
  const ctx=c.getContext('2d',{alpha:false});
  ctx.fillStyle='white';
  ctx.fillRect(0,0,c.width,c.height);
  return ctx;
}
async function encode(c,format){
  try{
    const blob=await new Promise(resolve=>c.toBlob(resolve,format==='png'?'image/png':'image/jpeg',0.94));
    requireValue(blob,'Could not render this page. Try a smaller file.');
    return new Uint8Array(await blob.arrayBuffer());
  }finally{c.width=c.height=0}
}
function pdfBlob(data){return new Blob([data],{type:'application/pdf'})}
const oversized='Output too large. Try fewer pages or a smaller document.';

export async function imagesToPdf(files,progress){
  const pdf=await PDFDocument.create();
  let total=0;
  for(const [i,file] of files.entries()){
    progress('Adding image '+(i+1)+' of '+files.length+'…');
    const bitmap=await createImageBitmap(file);
    try{
      const {width,height}=bitmap;
      const scale=Math.min(1,4096/Math.max(width,height),Math.sqrt(8000000/(width*height)));
      const ctx=canvas(width*scale,height*scale);
      ctx.drawImage(bitmap,0,0,ctx.canvas.width,ctx.canvas.height);
      const bytes=await encode(ctx.canvas,'jpg');
      total+=bytes.length;
      requireValue(total<=60000000,oversized);
      const img=await pdf.embedJpg(bytes);
      const points=Math.min(0.75,842/Math.max(width,height));
      const page=pdf.addPage([width*points,height*points]);
      page.drawImage(img,{x:0,y:0,...page.getSize()});
    }finally{bitmap.close()}
  }
  return pdfBlob(await pdf.save());
}

export async function wordToPdf(bytes){
  const text=readWord(bytes);
  requireValue(text.trim(),'No document text found. Image-only Word files need a different export.');
  requireValue(text.length<=200000,oversized);
  const pdf=await PDFDocument.create();
  const font=await pdf.embedFont(StandardFonts.TimesRoman);
  const supported=new Set(font.getCharacterSet());
  const ctx=canvas(1000,52);
  ctx.font='26px "Times New Roman",serif';
  ctx.fillStyle='#122032';
  const width=s=>Array.from(s).every(c=>supported.has(c.codePointAt(0)))
    ? font.widthOfTextAtSize(s,13) : ctx.measureText(s).width/2;
  let page,y,ink=0;
  function nextPage(){
    requireValue(pdf.getPageCount()<100,oversized);
    page=pdf.addPage([595,842]);
    y=780;
  }
  async function line(s){
    if(y<52)nextPage();
    if(s){
      if(Array.from(s).every(c=>supported.has(c.codePointAt(0)))){
        page.drawText(s,{font,size:13,x:48,y});
      }else{
        // Let the browser shape scripts outside the PDF standard font.
        ctx.clearRect(0,0,1000,52);
        ctx.fillStyle='white';ctx.fillRect(0,0,1000,52);
        ctx.fillStyle='black';ctx.fillText(s,0,35);
        const image=await pdf.embedPng(ctx.canvas.toDataURL());
        page.drawImage(image,{x:48,y:y-8.5,width:500,height:26});
        ink+=1;
        requireValue(ink<=600,oversized);
      }
    }
    y-=19;
  }
  const segments=new Intl.Segmenter(undefined,{granularity:'grapheme'});
  for(const section of text.split('\f')){
    nextPage();
    for(const paragraph of section.split(/\r?\n/)){
      let row='';
      for(const token of paragraph.match(/\S+\s*/gu)||[]){
        if(row && width(row+token.trimEnd())>495){await line(row.trimEnd());row=''}
        if(token.length>120 || width(token)>495){
          for(const {segment} of segments.segment(token)){
            if(row && width(row+segment)>495){await line(row);row=''}
            row+=segment;
          }
        }else row+=token;
      }
      await line(row.trimEnd());
    }
  }
  return pdfBlob(await pdf.save());
}

export async function fromPdf(bytes,format,progress){
  requireValue(checkMagicPdfHeader(bytes),'Choose a valid PDF file.');
  const pdf=await loadLocalPdf(bytes);
  try{
    requireValue(pdf.numPages<=100,'Split PDFs longer than 100 pages before converting.');
    const pages=[],images={};
    let total=0;
    for(let n=1;n<=pdf.numPages;n++){
      progress('Reading page '+n+' of '+pdf.numPages+'…');
      const page=await pdf.getPage(n);
      try{
        if(format==='text'){
          const {items}=await page.getTextContent();
          const text=items.map(item=>(item.str||'')+(item.hasEOL?'\n':'')).join('');
          requireValue(text.trim(),'Page '+n+' has no selectable text. Choose Page images to keep every page.');
          total+=text.length;
          requireValue(total<=1000000,oversized);
          pages.push(text);
          continue;
        }
        const {width,height}=page.getViewport({scale:1});
        const scale=Math.min(2,4096/Math.max(width,height),Math.sqrt(8000000/(width*height)));
        requireValue(Number.isFinite(scale)&&scale>0&&Math.min(width,height)*scale>=1,'Invalid PDF page dimensions.');
        const viewport=page.getViewport({scale});
        const ctx=canvas(viewport.width,viewport.height);
        await page.render({canvasContext:ctx,viewport,background:'white'}).promise;
        const data=await encode(ctx.canvas,format);
        total+=data.length;
        requireValue(total<=60000000,oversized);
        if(format==='layout')pages.push({width,height,data});
        else images['page-'+String(n).padStart(3,'0')+'.'+format]=data;
      }finally{page.cleanup()}
    }
    if(pages.length)return [makeWord(pages),'docx'];
    if(pdf.numPages===1)return [new Blob(Object.values(images),{type:format==='png'?'image/png':'image/jpeg'}),format];
    return [new Blob([zipSync(images,{level:0})],{type:'application/zip'}),'zip'];
  }finally{await pdf.loadingTask.destroy()}
}
