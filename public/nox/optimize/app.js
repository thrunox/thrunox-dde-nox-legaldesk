import {inspectSource,openVerifiedPdf} from '../split-pdf/processing.js';
import {DESKTOP_LIMIT,formatBytes} from '../split-pdf/limits.js';
import {receivePdf,sendPdf} from '../handoff.js';
import {returnCopy} from '../copies.js';
import {artwork,overlay,pagesFor,render,build} from './engine.js';

const $=id=>document.getElementById(id);
let mark=new URLSearchParams(location.search).get('tool')==='watermark';
let source,file,result,verified,job,logo,renderJob,timer,number=1,original=false;
const compare=document.createElement('button');
compare.textContent='Show original';compare.hidden=true;
$('zoom').before(compare);
compare.onclick=()=>{original=!original;preview()};
$('jump').onclick=()=>$('viewer').scrollIntoView({block:'start'});
$('adjust').onclick=()=>$('settings').scrollIntoView({block:'start'});
function status(message,error=false){
  $('status').textContent=message;
  $('status').classList.toggle('error',error);
}
function busy(controller){
  job=controller;
  for(const id of ['settings','file','drop','replace','compress','watermark','run'])$(id).disabled=!!job;
  $('cancel').hidden=!job||!source;
  $('run').hidden=!!job;
  $('jump').hidden=!!job;
}
function clear(){
  renderJob?.abort();clearTimeout(timer);
  verified?.dispose();verified=null;result=null;original=false;
  if($('download').hasAttribute('href'))URL.revokeObjectURL($('download').href);
  $('download').removeAttribute('href');
  $('result').hidden=compare.hidden=true;
  status('');
}
function mode(value){
  mark=value;clear();
  const title=mark?'Watermark':'Compress PDF';
  document.title=title+' · NOX LegalDesk';
  $('heading').textContent=title;
  $('intro').textContent=mark?'Add text or a logo to selected pages. Preview the placement before saving.':'Choose a quality level and compare your file sizes before saving.';
  $('mark').hidden=!mark;$('compression').hidden=mark;
  $('run').textContent=mark?'Apply watermark':'Compress PDF';
  $('other').textContent=mark?'Compress this copy ↗':'Watermark this copy ↗';
  $('compress').setAttribute('aria-pressed',String(!mark));
  $('watermark').setAttribute('aria-pressed',String(mark));
  if(source)preview();
}
for(const name of ['compress','watermark'])$(name).onclick=()=>{
  if(mark===(name==='watermark'))return;
  if(result&&!confirm('Switch tools and start from the original PDF? Use the action below Download to edit the finished copy.'))return;
  history.replaceState(null,'','?tool='+name);
  mode(name==='watermark');
};
function options(){
  if(!mark)return {level:document.querySelector('[name=level]:checked').value};
  const image=$('kind').value==='logo';
  if(image&&!logo)throw Error('Choose an image for the watermark.');
  return {word:$('word').value.trim(),logo:image?logo:null,color:$('color').value,
    size:+$('size').value,position:$('position').value,opacity:+$('opacity').value/100,
    pages:pagesFor($('range').value,source.pageCount)};
}
async function preview(){
  if(!source)return;
  clearTimeout(timer);renderJob?.abort();
  const controller=renderJob=new AbortController(),signal=controller.signal;
  const pdf=verified&&!original?verified:source;
  $('prev').disabled=number<=1;$('next').disabled=number>=source.pageCount;
  $('page').textContent=number+' / '+source.pageCount;
  $('preview').textContent=verified?(original?'Original':'Result'):'Preview';
  compare.textContent=original?'Show result':'Show original';
  $('note').textContent='Loading page…';
  $('canvas').hidden=true;
  try{
    const page=await pdf.document.getPage(number);
    signal.throwIfAborted();
    const c=await render(page,2,2400000,signal);
    signal.throwIfAborted();
    let note='';
    if(mark&&!verified){
      try{
        const config=options(),art=artwork(config);
        if(config.pages.has(number))overlay(c,art,config);
        else note='This page is outside your selected range.';
      }catch(e){note=e.message}
    }
    const canvas=$('canvas');canvas.width=c.width;canvas.height=c.height;
    canvas.getContext('2d').drawImage(c,0,0);canvas.hidden=false;
    $('note').textContent=note;
  }catch{if(!signal.aborted)$('note').textContent='This page could not be previewed.'}
}
$('prev').onclick=()=>{if(number>1){number--;preview()}};
$('next').onclick=()=>{if(number<source.pageCount){number++;preview()}};
$('zoom').onclick=()=>{
  const on=$('stage').classList.toggle('large');
  $('zoom').textContent=on?'Fit':'Enlarge';
};
function update(){
  clear();
  $('sizeValue').textContent=$('size').value+'%';
  $('opacityValue').textContent=$('opacity').value+'%';
  $('words').hidden=$('kind').value==='logo';$('picture').hidden=!$('words').hidden;
  if(source)timer=setTimeout(preview,120);
}
$('settings').oninput=update;
for(const chip of document.querySelectorAll('.chips button'))chip.onclick=()=>{$('word').value=chip.textContent;update()};
$('logo').onchange=async()=>{
  const chosen=$('logo').files[0];if(!chosen)return;
  logo?.close();logo=null;clear();
  const op=new AbortController();busy(op);
  try{
    if(chosen.size>2097152||!/^image\/(png|jpeg|webp)$/.test(chosen.type))throw Error('Use a PNG, JPEG or WebP up to 2 MB.');
    const bitmap=await createImageBitmap(chosen);
    if(op.signal.aborted||bitmap.width*bitmap.height>32000000){bitmap.close();throw Error('Choose a logo under 32 megapixels.')}
    logo=bitmap;
  }catch(e){$('logo').value='';status(op.signal.aborted?'Cancelled.':e.message,true)}
  finally{busy(null);preview()}
};
async function select(fileInput){
  if(!fileInput||job)return;
  if(result&&!confirm('Replace the current PDF and clear its result?'))return;
  const op=new AbortController();busy(op);
  $('notice').textContent='Checking PDF…';
  try{
    const inspected=await inspectSource(fileInput,DESKTOP_LIMIT,op);
    clear();source?.dispose();source=inspected;file=fileInput;number=1;
    $('range').value='';$('drop').hidden=true;
    $('work').hidden=$('summary').hidden=false;
    $('filename').textContent=file.name;
    $('stats').textContent=formatBytes(file.size)+' · '+source.pageCount+(source.pageCount===1?' page':' pages');
    $('notice').textContent='';preview();
  }catch(e){
    $('notice').textContent=e.message.replace('Splitting it','Editing it').replace('blocks splitting','blocks edits');
    $('notice').scrollIntoView({block:'nearest'});
  }finally{busy(null)}
}
$('drop').onclick=$('replace').onclick=()=>$('file').click();
$('file').onchange=()=>{const f=$('file').files[0];$('file').value='';void select(f)};
for(const type of ['dragover','dragleave','drop'])$('drop').addEventListener(type,e=>{
  e.preventDefault();$('drop').classList.toggle('over',type==='dragover');
  if(type==='drop'){
    if(e.dataTransfer.files.length===1)void select(e.dataTransfer.files[0]);
    else $('notice').textContent='Choose one PDF at a time.';
  }
});
$('cancel').onclick=()=>job?.abort();
$('run').onclick=async()=>{
  if(job||!source)return;
  clear();preview();
  const op=new AbortController();busy(op);
  let checked;
  try{
    const config=options();
    if(config.level==='small'&&!confirm('Create an image-only PDF? This removes text search, accessibility structure, bookmarks and links.'))return;
    status('Preparing your PDF…');
    const blob=await build(file,source.document,config,op.signal,status);
    op.signal.throwIfAborted();
    if(!blob)return status('No smaller copy at this setting. Keep the original or choose another level.');
    checked=await openVerifiedPdf(blob,op.signal,source.pageCount);
    op.signal.throwIfAborted();
    const link=$('download');
    link.download=file.name.replace(/\.pdf$/i,'')+(mark?'-watermarked':'-compressed')+'.pdf';
    link.href=URL.createObjectURL(blob);
    verified=checked;checked=null;result=blob;
    $('result').hidden=compare.hidden=false;
    $('other').disabled=$('sign').disabled=blob.size>40000000;
    status((mark?config.pages.size+(config.pages.size===1?' page marked':' pages marked'):((file.size-blob.size)*100/file.size).toFixed(1)+'% smaller')+
      ' · '+formatBytes(file.size)+' → '+formatBytes(blob.size)+(blob.size>40000000?' · Download only for files above 40 MB.':''));
    if(mark)number=config.pages.values().next().value;
    preview();link.focus({preventScroll:true});
    $('result').scrollIntoView({block:'nearest'});
  }catch(e){status(op.signal.aborted?'Cancelled. Your original is unchanged.':e.message,true)}
  finally{checked?.dispose();busy(null)}
};
$('save').onclick=()=>returnCopy(result,$('download').download);
$('other').onclick=()=>sendPdf(result,$('download').download,'',mark?'compress':'watermark');
$('sign').onclick=()=>sendPdf(result,$('download').download);
window.addEventListener('pagehide',e=>{
  if(!e.persisted){job?.abort();clear();source?.dispose();logo?.close()}
});
update();mode(mark);
receivePdf(f=>{if(!source)void select(f)},message=>$('notice').textContent=message);
