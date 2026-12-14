import {loadLocalPdf, checkMagicPdfHeader, hasPdfSignatureMarker, LIMITS} from '../pdf-local.js';
import {agreementBlocks, demoBanner, paymentNote, number} from './model.js';

const W=595, H=842, M=54, SCALE=1.7;
const navy='#14212b', muted='#475668', gold='#896022';
const samples = new Map();

function type(context, kind) {
  const fonts = {
    title:['bold 25px Georgia, serif',32,15,navy],
    heading:['bold 15px Georgia, serif',21,5,navy],
    text:['12px Georgia, serif',18,10,navy],
    note:['bold 10px Arial, sans-serif',16,9,gold],
    warning:['bold 15px Arial, sans-serif',21,13,'#9b281d'],
  };
  const [font,height,after,color]=fonts[kind];
  context.font=font;
  context.fillStyle=color;
  return {height,after};
}

function linesFor(context, text, width) {
  const lines=[];
  for (const paragraph of text.split('\n')) {
    let line='';
    for (const word of paragraph.trim().split(/\s+/)) {
      if (line && context.measureText(line+' '+word).width > width) {lines.push(line);line='';}
      if (context.measureText(word).width > width) {
        for(const char of word) {
          if (context.measureText(line+char).width > width) {lines.push(line);line='';}
          line+=char;
        }
      } else line+=(line ? ' ' : '')+word;
    }
    lines.push(line);
  }
  return lines;
}

export function layout(blocks, {artifact = false} = {}) {
  const pages=[];
  let context, y;
  function nextPage() {
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(W*SCALE);
    canvas.height=Math.round(H*SCALE);
    pages.push(canvas);
    context=canvas.getContext('2d',{alpha:false});
    context.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    context.textBaseline='top';
    context.fillStyle='#fff';
    context.fillRect(0,0,W,H);
    context.fillStyle=navy;
    context.font='bold 11px Arial, sans-serif';
    context.fillText('THRUNOX SYSTEMS LLP',M,33);
    context.fillStyle=gold;
    context.fillRect(M,50,W-2*M,1);
    y=67;
  }
  nextPage();
  for (const [kind,content] of blocks) {
    if (kind==='signature') {
      for (let index=0;index<content.length;index+=2) {
        const width=(W-2*M-16)/2;
        type(context,'text');
        const parties=content.slice(index,index+2)
          .map(party=>party.filter(Boolean).flatMap(item=>linesFor(context,item,width)));
        const blockHeight=36+Math.max(...parties.map(lines=>lines.length))*13;
        if (y+blockHeight>H-65) nextPage();
        for (const [col, rows] of parties.entries()) {
          const x=M+col*(width+16);
          context.fillStyle=muted;
          context.fillRect(x,y+21,width,1);
          type(context,'text');
          rows.forEach((line,i)=>context.fillText(line,x,y+27+i*13));
        }
        y+=blockHeight;
      }
      continue;
    }
    const {height,after}=type(context,kind);
    const lines=linesFor(context,content,W-2*M);
    if (kind==='heading' && y+height*lines.length+26>H-60) {nextPage();type(context,kind);}
    for(const line of lines) {
      if (y+height>H-60) {nextPage();type(context,kind);}
      context.fillText(line,M,y);
      y+=height;
    }
    y+=after;
  }
  pages.forEach((canvas,index)=>{
    const ctx=canvas.getContext('2d');
    ctx.font='10px Arial, sans-serif';ctx.fillStyle=muted;
    ctx.fillText(artifact ? demoBanner : 'NOX LEGALDESK · ILLUSTRATIVE AGREEMENT',M,H-35);
    ctx.textAlign='right';
    ctx.fillText(`${index+1} / ${pages.length}`,W-M,H-35);
    ctx.textAlign='left';
  });
  return pages;
}

export const agreementPages = draft => layout(agreementBlocks(draft));

export function summaryPages(artifact) {
  const {quote,ref,date,payment}=artifact;
  const {details,revision}=quote;
  return layout([
    ['warning',demoBanner],
    ['title','SAMPLE — NOT ISSUED'],
    ['note',paymentNote],
    ['heading','Internal demonstration record'],
    ['text',`Reference: ${ref}\nGenerated: ${date}\nDocument: ${revision.fields.name}\nDocument revision: ${revision.ref}\nAgreement type: ${details.type}\nJurisdiction: ${details.jurisdiction}`],
    ['text',`Execution date: ${details.date||'Unspecified'}\nPurpose: ${details.purpose||'Unspecified'}\nArticle reference (unverified): ${details.article||'Unspecified'}\nConsideration: ${number(Number(details.amount))}\nSample stamps: ${details.quantity} × ${number(Number(details.value))}`],
    ['heading','Parties and payment simulation'],
    ['text',`First party: ${details.first} (${details.firstType})\nSecond party: ${details.second} (${details.secondType})\nPurchaser: ${details.purchaser==='first' ? details.first : details.second}\nDuty payer: ${details.payer==='shared' ? 'Shared' : details.payer==='first' ? details.first : details.second}\nStatus: ${payment}`],
    ['text',`Sample stamp value: ${number(quote.duty/100)}\nDemonstration service fee: ${number(quote.fee/100)}\nIllustrative tax: ${number(quote.tax/100)}\nSimulated total: ${number(quote.total/100)}`],
    ['note','This internal record describes a fictional workflow. It confers no legal stamp status.'],
  ],{artifact:true});
}

async function jpeg(canvas) {
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.94));
  if (!blob) throw new Error('Could not render the PDF page.');
  return new Uint8Array(await blob.arrayBuffer());
}

// Write a PDF containing the same A4 pages displayed by the preview canvas.
export async function exportPdf(pages) {
  const encoder=new TextEncoder();
  const chunks=[];
  const offsets=[0];
  let length=0;
  const add = value=>{
    const data=typeof value==='string' ? encoder.encode(value) : value;
    chunks.push(data);
    length+=data.length;
  };
  const object = (id,value,stream) => {
    offsets[id]=length;
    add(id+' 0 obj\n'+value);
    if (stream) {add('\nstream\n');add(stream);add('\nendstream');}
    add('\nendobj\n');
  };
  add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  object(1,'<< /Type /Catalog /Pages 2 0 R >>');
  object(2,`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')}] >>`);
  for (let index=0;index<pages.length;index++) {
    const id=3+index*3;
    const canvas=pages[index];
    const image=await jpeg(canvas);
    const instructions=encoder.encode(`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`);
    object(id,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${id+1} 0 R >> >> /Contents ${id+2} 0 R >>`);
    object(id+1,`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>`,image);
    object(id+2,`<< /Length ${instructions.length} >>`,instructions);
  }
  const xref=length;
  add(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  offsets.slice(1).forEach(offset=>add(String(offset).padStart(10,'0')+' 00000 n \n'));
  add(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks,{type:'application/pdf'});
}

export async function inspectPdf(file) {
  if (file.size>LIMITS.maxFileBytes) throw new Error(`Choose a PDF under ${LIMITS.maxFileBytes/1_000_000} MB.`);
  if (!/\.pdf$/i.test(file.name) || (file.type && file.type!=='application/pdf')) throw new Error('Choose a PDF file.');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if (!checkMagicPdfHeader(bytes)) throw new Error('The selected file is not a valid PDF.');
  const signed=hasPdfSignatureMarker(bytes);
  let doc;
  try {
    doc=await loadLocalPdf(bytes);
    if ((await doc.getMetadata()).info?.EncryptFilterName) throw new Error('Choose an unencrypted PDF.');
    if (doc.numPages>LIMITS.maxPages) throw new Error(`Choose a PDF with up to ${LIMITS.maxPages} pages.`);
    return {file,doc,signed};
  } catch(error) {
    await doc?.loadingTask.destroy().catch(()=>{});
    throw new Error(error.name==='PasswordException' ? 'Choose an unencrypted PDF.' : doc ? error.message : 'Could not read this PDF.');
  }
}

export async function renderPdfPage(doc,index) {
  const page=await doc.getPage(index+1);
  const original=page.getViewport({scale:1});
  const viewport=page.getViewport({scale:Math.min(2,1200/Math.max(original.width,original.height))});
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(viewport.width);
  canvas.height=Math.ceil(viewport.height);
  await page.render({canvas,viewport,annotationMode:0}).promise;
  page.cleanup();
  return canvas;
}

export async function sampleAgreementFile(draft) {
  if (!samples.has('service')) samples.set('service', exportPdf(agreementPages(draft)));
  return new File([await samples.get('service')],'Fictional Service Agreement.pdf',{type:'application/pdf'});
}
