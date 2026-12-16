// Convert fractional NOX boxes on the displayed page to Leegality 2.1
// appearances. Use the PDF itself, independent of viewport, zoom and DPR.
const library=()=>import('../split-pdf/vendor/pdf-lib-1.17.1.js');
export async function coordinates(blob,boxes){
  const {PDFDocument,PDFName}=await library();
  const pdf=await PDFDocument.load(await blob.arrayBuffer(),{updateMetadata:false});
  if(!boxes.length||boxes.length>300)throw Error('Choose between 1 and 300 signature boxes.');
  return boxes.map(({page,x,y,w,h})=>{
    const sheet=pdf.getPage(page-1);
    const media=sheet.getMediaBox(),crop=sheet.getCropBox();
    const unit=sheet.node.lookup(PDFName.of('UserUnit'))?.asNumber()??1;
    if(sheet.getRotation().angle%360||unit!==1||media.x||media.y||
        ['x','y','width','height'].some(k=>crop[k]!==media[k])){
      throw Error('Page '+page+' has rotation, cropping or a custom coordinate system. Use a standard PDF for this placement test.');
    }
    const width=media.width,height=media.height;
    const x1=Math.round(width*x),y1=Math.round(height*(1-y-h));
    const x2=Math.round(width*(x+w)),y2=Math.round(height*(1-y));
    if(![x1,y1,x2,y2].every(Number.isInteger)||x1<0||y1<0||x2>Math.round(width)||
        y2>Math.round(height)||x2<=x1||y2<=y1)throw Error('Check the signature box on page '+page+'.');
    return {page:String(page),x1,y1,x2,y2};
  });
}

// Read widget rectangles only. This does not authenticate a signature or rewrite the file.
export async function checkPositions(blob,expected,agreement=null){
  const {PDFDocument,PDFName}=await library();
  const pdf=await PDFDocument.load(await blob.arrayBuffer(),{updateMetadata:false});
  if(agreement){
    const original=await PDFDocument.load(await agreement.arrayBuffer(),{updateMetadata:false});
    const offset=pdf.getPageCount()-original.getPageCount();
    if(offset<1)return 'No extra stamp page detected. Check the downloaded PDF before using it.';
    expected=expected.map(box=>({...box,page:String(Number(box.page)+offset)}));
  }
  const actual=[];
  for(const [i,page] of pdf.getPages().entries()){
    const annotations=page.node.Annots();
    for(let j=0;j<(annotations?.size()??0);j++){
      const widget=annotations.lookup(j);
      if(String(widget.lookup(PDFName.of('Subtype')))!=='/Widget')continue;
      const parent=widget.lookup(PDFName.of('Parent'));
      if(String(widget.lookup(PDFName.of('FT'))??parent?.lookup(PDFName.of('FT')))!=='/Sig')continue;
      const rect=widget.lookup(PDFName.of('Rect'));
      const [x1,y1,x2,y2]=[0,1,2,3].map(k=>rect.lookup(k).asNumber());
      if(x2>x1&&y2>y1)actual.push({page:String(i+1),x1,y1,x2,y2});
    }
  }
  if(!actual.length)return 'No signature boxes detected. Check placement in the PDF.';
  for(const box of expected){
    const index=actual.findIndex(a=>a.page===box.page&&['x1','y1','x2','y2'].every(k=>Math.abs(box[k]-a[k])<=1));
    if(index<0)return 'Placement differs on page '+box.page+'. Review the PDF.';
    actual.splice(index,1);
  }
  return actual.length?'Extra signature boxes detected. Review the PDF.':'Signature box positions match the NOX layout.';
}
