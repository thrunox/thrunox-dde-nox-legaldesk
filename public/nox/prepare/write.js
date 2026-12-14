import {PDFDocument, PDFName, PDFHexString, degrees} from '../split-pdf/vendor/pdf-lib-1.17.1.js';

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

self.onmessage=async ({data:{bytes,stamps,marks,fontName}})=>{
  try {
    const pdf=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
    if (marks) writeOutline(pdf,marks);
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
