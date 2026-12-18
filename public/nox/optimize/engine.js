import {PDFDocument,PDFRawStream,PDFName,degrees} from '../split-pdf/vendor/pdf-lib-1.17.1.js';
import {zlibSync} from '../split-pdf/vendor/fflate-0.8.3.js';

export function pagesFor(value,count){
  if(!value.trim())return new Set(Array.from({length:count},(_,i)=>i+1));
  const pages=new Set();
  for(const part of value.split(',')){
    const match=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    const first=Number(match?.[1]),last=Number(match?.[2]||first);
    if(!match||first<1||last<first||last>count)throw Error('Use page numbers from 1 to '+count+' in ascending ranges, such as 1, 3-5.');
    for(let n=first;n<=last;n++)pages.add(n);
  }
  return pages;
}
function surface(w,h){
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));
  return c;
}
async function encode(canvas,type,quality){
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,type,quality));
  if(!blob||blob.type!==type)throw Error('Could not encode the image. Try a smaller file.');
  return new Uint8Array(await blob.arrayBuffer());
}
export function artwork({logo,word,color}){
  if(logo){
    const scale=Math.min(1,1600/logo.width,1600/logo.height);
    const c=surface(logo.width*scale,logo.height*scale);
    c.getContext('2d').drawImage(logo,0,0,c.width,c.height);
    return c;
  }
  if(!word)throw Error('Enter watermark text.');
  const c=surface(1800,220),ctx=c.getContext('2d');
  ctx.font='bold 150px Arial, sans-serif';
  const w=ctx.measureText(word).width;
  if(!w)throw Error('Enter visible text.');
  const scale=Math.min(1,1740/w);
  c.width=Math.ceil(w*scale+48);c.height=Math.ceil(210*scale+12);
  ctx.font='bold '+150*scale+'px Arial, sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
  ctx.fillText(word,c.width/2,c.height/2,c.width-16);
  return c;
}
// Work in visible page coordinates so rotated and cropped PDFs match the preview.
function positions(width,height,art,{size,position}){
  const grid=position==='repeat'?3:1;
  const angle=grid===3||position==='diagonal'?32:0;
  const cos=Math.cos(angle*Math.PI/180),sin=Math.sin(angle*Math.PI/180);
  const scale=size/100/grid*Math.min(width/(cos*art.width+sin*art.height),height/(cos*art.height+sin*art.width));
  const w=art.width*scale,h=art.height*scale,items=[];
  for(let i=0;i<grid;i++)for(let j=0;j<grid;j++){
    const x=(i+.5)*width/grid;
    let y=(j+.5)*height/grid;
    if(position==='top')y=height*.05+h/2;
    if(position==='bottom')y=height*.95-h/2;
    items.push({x,y,w,h,angle,left:x-w*cos/2+h*sin/2,bottom:y+w*sin/2+h*cos/2});
  }
  return items;
}
export function overlay(c,art,options){
  const ctx=c.getContext('2d');
  for(const item of positions(c.width,c.height,art,options)){
    ctx.save();ctx.globalAlpha=options.opacity;
    ctx.translate(item.x,item.y);ctx.rotate(-item.angle*Math.PI/180);
    ctx.drawImage(art,-item.w/2,-item.h/2,item.w,item.h);ctx.restore();
  }
}
export async function render(page,scale,limit,signal){
  const base=page.getViewport({scale:1});
  const viewport=page.getViewport({scale:Math.min(scale,Math.sqrt(limit/(base.width*base.height)),4096/Math.max(base.width,base.height))});
  const c=surface(viewport.width,viewport.height);
  signal.throwIfAborted();
  const task=page.render({canvasContext:c.getContext('2d'),viewport,background:'white'});
  const stop=()=>task.cancel();
  signal.addEventListener('abort',stop,{once:true});
  try{await task.promise;return c}finally{signal.removeEventListener('abort',stop)}
}
async function stamp(pdf,source,options,signal,report){
  const art=artwork(options);
  const image=await pdf.embedPng(await encode(art,'image/png'));
  for(const n of options.pages){
    signal.throwIfAborted();report('Marking page '+n+' of '+source.numPages);
    const page=await source.getPage(n),view=page.getViewport({scale:1});
    const out=pdf.getPage(n-1);
    for(const item of positions(view.width,view.height,art,options)){
      const [x,y]=view.convertToPdfPoint(item.left,item.bottom);
      out.drawImage(image,{x,y,width:item.w/page.userUnit,height:item.h/page.userUnit,
        rotate:degrees(view.rotation+item.angle),opacity:options.opacity});
    }
    if(n%8===0)await new Promise(resolve=>setTimeout(resolve,0));
  }
}
async function optimize(pdf,balanced,signal,report){
  const objects=pdf.context.enumerateIndirectObjects();
  for(const [i,[ref,obj]] of objects.entries()){
    signal.throwIfAborted();
    if(i%150===0){
      report('Optimizing PDF objects · '+Math.round(i*100/objects.length)+'%');
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    if(!(obj instanceof PDFRawStream)||obj.contents.length<1024)continue;
    const dict=obj.dict,key=PDFName.of;
    const has=k=>dict.has(key(k)),get=k=>dict.lookup(key(k))?.toString();
    if(has('DecodeParms')||has('F')||has('Length1')||get('Type')==='/XRef')continue;
    if(!has('Filter')&&obj.contents.length<=8000000){
      const data=zlibSync(obj.contents,{level:6});
      if(data.length+64<obj.contents.length){
        const copy=dict.clone();copy.set(key('Filter'),key('FlateDecode'));
        pdf.context.assign(ref,PDFRawStream.of(copy,data));
      }
      continue;
    }
    if(!balanced||get('Subtype')!=='/Image'||get('Filter')!=='/DCTDecode'||get('ColorSpace')!=='/DeviceRGB'||
      ['Decode','SMask','Mask','ImageMask','Alternates'].some(has)||obj.contents.length<60000)continue;
    let bitmap;
    try{
      bitmap=await createImageBitmap(new Blob([obj.contents],{type:'image/jpeg'}),{imageOrientation:'none'});
      if(bitmap.width!==Number(get('Width'))||bitmap.height!==Number(get('Height')))continue;
      const scale=Math.min(1,2000/Math.max(bitmap.width,bitmap.height));
      const c=surface(bitmap.width*scale,bitmap.height*scale);
      c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);
      const data=await encode(c,'image/jpeg',.79);
      if(data.length>=obj.contents.length*.96)continue;
      const copy=dict.clone();
      copy.set(key('Width'),pdf.context.obj(c.width));copy.set(key('Height'),pdf.context.obj(c.height));
      pdf.context.assign(ref,PDFRawStream.of(copy,data));
    }catch{/* Retain the original stream if this browser cannot decode its JPEG. */}
    finally{bitmap?.close()}
  }
}
export async function build(file,source,options,signal,report){
  const scan=options.level==='small';
  const pdf=scan?await PDFDocument.create():await PDFDocument.load(await file.arrayBuffer(),{updateMetadata:false});
  if(options.pages)await stamp(pdf,source,options,signal,report);
  else if(scan){
    let bytes=0;
    for(let n=1;n<=source.numPages;n++){
      signal.throwIfAborted();report('Compressing page '+n+' of '+source.numPages);
      const page=await source.getPage(n),{width,height}=page.getViewport({scale:1});
      const c=await render(page,1.5,2400000,signal);
      const data=await encode(c,'image/jpeg',.62);
      c.width=c.height=0;
      bytes+=data.length;
      if(bytes>=file.size)return null;
      const img=await pdf.embedJpg(data);
      pdf.addPage([width,height]).drawImage(img,{x:0,y:0,width,height});
    }
  }else await optimize(pdf,options.level==='balanced',signal,report);
  signal.throwIfAborted();report('Preparing download…');
  const result=new Blob([await pdf.save({useObjectStreams:true})],{type:'application/pdf'});
  if(!options.pages&&result.size>=file.size)return null;
  if(result.size>44000000)throw Error('Result exceeds 44 MB. Choose a smaller file or logo.');
  return result;
}
