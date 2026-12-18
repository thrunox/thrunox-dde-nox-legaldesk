import {startLocalPdf,checkMagicPdfHeader} from '../pdf-local.js';
import {render} from '../optimize/engine.js';

export async function open(file,signal){
  const bytes=new Uint8Array(await file.arrayBuffer());
  signal.throwIfAborted();
  if(!checkMagicPdfHeader(bytes))throw Error('Select a valid PDF.');
  const task=startLocalPdf(bytes);
  const close=()=>task.destroy().catch(()=>{});
  signal.addEventListener('abort',close,{once:true});
  try{
    const pdf=await task.promise;
    if(pdf.numPages>300||!pdf.numPages)throw Error('Select a PDF with 1 to 300 pages.');
    return pdf;
  }catch(e){
    close();
    if(e.name==='PasswordException')throw Error('Choose an unlocked copy of the PDF.');
    throw e;
  }
}
async function raster(page,signal){
  const box=page.getViewport({scale:1});
  if(![box.width,box.height].every(x=>Number.isFinite(x)&&x>0&&x<=14400))throw Error('Unsupported page dimensions.');
  return render(page,Math.min(3,1550/Math.max(box.width,box.height)),1600000,signal);
}
export async function scan(pdf,signal,report){
  const pages=[];
  let total=0;
  for(let n=1;n<=pdf.numPages;n++){
    signal.throwIfAborted();report(n);
    const page=await pdf.getPage(n);
    const view=page.getViewport({scale:1});
    const canvas=await raster(page,signal);
    const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
    const fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data))).join('.');
    canvas.width=canvas.height=0;
    const content=await page.getTextContent();
    const text=content.items.map(i=>i.str||'').join(' ').replace(/\s+/gu,' ').trim();
    total+=text.length;
    if(total>5000000||text.length>250000)throw Error('Too much text for this device. Compare smaller sections.');
    pages.push({n,text,fingerprint,geometry:[view.width,view.height,view.rotation].join('/')});
    page.cleanup();
  }
  return pages;
}
function same(a,b){
  return a.fingerprint===b.fingerprint&&a.geometry===b.geometry&&a.text===b.text;
}
// Trace a longest common subsequence, then pair unmatched runs in order.
function anchors(a,b,equal){
  const rows=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--){
    rows[i][j]=equal(a[i],b[j])?rows[i+1][j+1]+1:Math.max(rows[i+1][j],rows[i][j+1]);
  }
  let i=0,j=0;const matches=[];
  while(i<a.length&&j<b.length){
    if(equal(a[i],b[j]))matches.push([i++,j++]);
    else if(rows[i+1][j]>=rows[i][j+1])i++;
    else j++;
  }
  return matches;
}
export function pair(a,b,auto){
  const result=[];
  const matches=auto?anchors(a,b,same):[];
  let i=0,j=0;
  function add(left,right){
    const state=!left?'Added':!right?'Removed':same(left,right)?'Unchanged':'Changed';
    result.push({left,right,state,label:(left?.n||'–')+' → '+(right?.n||'–')+' · '+state});
  }
  for(const [x,y] of [...matches,[a.length,b.length]]){
    while(i<x||j<y)add(i<x?a[i++]:null,j<y?b[j++]:null);
    if(x<a.length)add(a[i++],b[j++]);
  }
  return result;
}
export function differences(left,right){
  const tokens=s=>s.match(/[\p{L}\p{M}\p{N}]+|[^\s]|\s+/gu)||[];
  const a=tokens(left),b=tokens(right);
  let begin=0,end=0;
  while(begin<a.length&&a[begin]===b[begin])begin++;
  while(end<Math.min(a.length,b.length)-begin&&a.at(-1-end)===b.at(-1-end))end++;
  const x=a.slice(begin,a.length-end),y=b.slice(begin,b.length-end);
  const out=[];
  function add(tag,words){if(words.length)out.push([tag,words.join('')])}
  add('span',a.slice(Math.max(0,begin-12),begin));
  // Bound memory on very long pages. Present the entire changed run if necessary.
  if(!x.length||!y.length||x.length*y.length>1000000||x.length>4000){
    add('del',x);add('ins',y);
  }else{
    let i=0,j=0;
    for(const [u,v] of [...anchors(x,y,(a,b)=>a===b),[x.length,y.length]]){
      add('del',x.slice(i,u));add('ins',y.slice(j,v));
      if(u<x.length)add('span',[x[u]]);
      i=u+1;j=v+1;
    }
  }
  add('span',a.slice(a.length-end,a.length-end+12));
  return out;
}
export async function preview(docs,item,signal,paint){
  const canvases=[];
  for(const [i,side] of [item.left,item.right].entries()){
    signal.throwIfAborted();
    if(!side){canvases.push(null);continue}
    const page=await docs[i].getPage(side.n);
    canvases.push(await raster(page,signal));page.cleanup();
  }
  signal.throwIfAborted();
  const [a,b]=canvases;
  let note='';
  if(paint&&a&&b&&item.state==='Changed'){
    if(a.width!==b.width||a.height!==b.height)note='Page sizes differ. Review the two images side by side.';
    else{
      const images=canvases.map(c=>c.getContext('2d').getImageData(0,0,c.width,c.height));
      const [l,r]=images.map(im=>im.data);
      let count=0;
      for(let i=0;i<l.length;i+=4){
        if(l[i]===r[i]&&l[i+1]===r[i+1]&&l[i+2]===r[i+2])continue;
        count++;
        l[i]=218;l[i+1]=45;l[i+2]=38;
        r[i]=0;r[i+1]=145;r[i+2]=106;
      }
      canvases.forEach((c,i)=>c.getContext('2d').putImageData(images[i],0,0));
      note=count?'Differing pixels appear red on the original and green on the revision.':'No visible pixel changes at preview resolution.';
    }
  }
  return {canvases,note};
}
