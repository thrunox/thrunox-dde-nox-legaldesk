import {PDFDocument, PDFName, PDFHexString, degrees, rgb} from '../split-pdf/vendor/pdf-lib-1.17.1.js';

// The PDF outline is a tree of doubly linked sibling lists.
function writeOutline(pdf, marks) {
  const {catalog,context} = pdf;
  if (!marks.length) {
    catalog.delete(PDFName.of('Outlines'));
    if (catalog.get(PDFName.of('PageMode'))?.toString()==='/UseOutlines') catalog.delete(PDFName.of('PageMode'));
    return;
  }
  const root = context.nextRef();
  const groups = [];
  for (const mark of marks) {
    const node = {...mark, ref:context.nextRef(), children:[]};
    if (mark.level) groups.at(-1).children.push(node);
    else groups.push(node);
  }
  function siblings(nodes, parent) {
    nodes.forEach(({title,page,ref,children},i) => {
      const item = {Title:PDFHexString.fromText(title), Parent:parent,
        Dest:[pdf.getPage(page-1).ref,'Fit']};
      if (i) item.Prev=nodes[i-1].ref;
      if (i+1<nodes.length) item.Next=nodes[i+1].ref;
      if (children.length) {
        item.First=children[0].ref;
        item.Last=children.at(-1).ref;
        item.Count=children.length;
        siblings(children,ref);
      }
      context.assign(ref,context.obj(item));
    });
  }
  siblings(groups,root);
  context.assign(root,context.obj({Type:'Outlines',First:groups[0].ref,Last:groups.at(-1).ref,Count:marks.length}));
  catalog.set(PDFName.of('Outlines'),root);
  catalog.set(PDFName.of('PageMode'),PDFName.of('UseOutlines'));
}

const ink=rgb(.078,.157,.247), gold=rgb(.82,.62,.27);
async function assemble({indexCount,entries},marks) {
  const pdf=await PDFDocument.create();
  const normal=await pdf.embedFont('Helvetica'),bold=await pdf.embedFont('Helvetica-Bold');
  const sheets=Array.from({length:indexCount},(_,i)=>{
    const sheet=pdf.addPage([595,842]);
    sheet.drawText('INDEX OF DOCUMENTS',{x:46,y:772,size:20,font:bold,color:ink});
    sheet.drawText('PDF PAGES',{x:476,y:732,size:10,font:bold,color:ink});
    sheet.drawText('SECTION',{x:46,y:732,size:10,font:bold,color:ink});
    sheet.drawLine({start:{x:46,y:722},end:{x:549,y:722},thickness:2,color:gold});
    sheet.drawText('Index '+(i+1)+' / '+indexCount,{x:46,y:70,size:10,font:normal,color:ink});
    return sheet;
  });
  // Use real PDF text when supported. Browser shaping keeps other scripts readable.
  async function heading(sheet,text,x,y,width,maxSize){
    try{
      const size=Math.min(maxSize,width/bold.widthOfTextAtSize(text,1));
      if(size>=9){
        sheet.drawText(text,{x,y,size,font:bold,color:ink});
        return;
      }
    }catch{ /* Outside WinAnsi. */ }
    const canvas=new OffscreenCanvas(width*3,120);
    const ctx=canvas.getContext('2d');
    ctx.scale(3,3);ctx.fillStyle='#14283f';ctx.font='bold 13px sans-serif';
    const chars=Array.from(text);
    const lines=ctx.measureText(text).width>width?[chars.slice(0,Math.ceil(chars.length/2)).join(''),chars.slice(Math.ceil(chars.length/2)).join('')]:[text];
    lines.forEach((line,i)=>ctx.fillText(line,0,lines.length===1?24:15+18*i,width));
    const image=await pdf.embedPng(await (await canvas.convertToBlob()).arrayBuffer());
    sheet.drawImage(image,{x,y:y-16,width,height:40});
  }
  const pages=new Map();
  for(const file of new Set(entries.map(e=>e.file))){
    const doc=await PDFDocument.load(await file.arrayBuffer(),{updateMetadata:false,throwOnInvalidObject:true});
    const selected=entries.filter(e=>e.file===file);
    const indices=selected.flatMap(e=>Array.from({length:e.end-e.start+1},(_,i)=>e.start-1+i));
    const copied=await pdf.copyPages(doc,indices);
    let start=0;
    for(const e of selected){
      const count=e.end-e.start+1;
      pages.set(e,copied.slice(start,start+count));
      start+=count;
    }
  }
  for(const e of entries){
    if(e.divider){
      const sheet=pdf.addPage([595,842]);
      sheet.drawRectangle({x:50,y:530,width:72,height:5,color:gold});
      sheet.drawText(e.label,{x:50,y:475,size:30,font:bold,color:ink});
      await heading(sheet,e.title,50,421,495,22);
    }
    for(const page of pages.get(e))pdf.addPage(page);
  }
  if(indexCount)for(const e of entries){
    const sheet=sheets[e.indexPage],y=e.y;
    await heading(sheet,e.heading,46,y,390,13);
    const range=e.first===e.last?String(e.first):e.first+' - '+e.last;
    sheet.drawText(range,{x:549-normal.widthOfTextAtSize(range,12),y,size:12,font:normal,color:ink});
    sheet.drawLine({start:{x:46,y:y-20},end:{x:549,y:y-20},thickness:.6,color:rgb(.8,.84,.87)});
    const link=pdf.context.obj({Type:'Annot',Subtype:'Link',Rect:[44,y-19,551,y+23],
      Border:[0,0,0],Dest:[pdf.getPage(e.first-1).ref,'Fit']});
    sheet.node.addAnnot(pdf.context.register(link));
  }
  writeOutline(pdf,marks??entries.map(e=>({title:e.heading,page:e.first,level:0})));
  return pdf;
}

self.onmessage=async ({data:{bytes,stamps=[],marks,fontName,bundle}})=>{
  try {
    const pdf=bundle?await assemble(bundle,marks):await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
    if (!bundle && marks) writeOutline(pdf,marks);
    if (stamps.length) {
      const font=await pdf.embedFont(fontName);
      for (const {index,text,size,margin,align,top,geometry} of stamps) {
        const [x0,y0,x1,y1,angle,unit]=geometry;
        const w=x1-x0,h=y1-y0,rot=(angle%360+360)%360;
        const width=rot%180?h:w, height=rot%180?w:h;
        const pt=size/unit, gap=margin/unit;
        const length=font.widthOfTextAtSize(text,pt);
        if (length+2*gap>width || pt+2*gap>height) {
          self.postMessage({error:'Number does not fit page '+(index+1)+'. Reduce the size or margin.'});
          return;
        }
        // u,v are measured from the displayed lower left, inside the visible crop.
        const u=align==='left'?gap:align==='right'?width-gap-length:(width-length)/2;
        const v=top?height-gap-pt*.8:gap+pt*.2;
        const [x,y]=({0:[x0+u,y0+v],90:[x1-v,y0+u],180:[x1-u,y1-v],270:[x0+v,y1-u]})[rot];
        pdf.getPage(index).drawText(text,{x,y,size:pt,font,rotate:degrees(rot)});
      }
    }
    const result=await pdf.save({useObjectStreams:false,updateFieldAppearances:false});
    self.postMessage({result},[result.buffer]);
  } catch {
    self.postMessage({error:'Could not prepare this document. Try a simpler unsigned PDF.'});
  }
};
