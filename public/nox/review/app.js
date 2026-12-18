import {receivePdf} from '../handoff.js';
const $=id=>document.getElementById(id);
const files=[null,null];
let hashing=false,job,worker,viewJob,engine,docs=[],pairs=[],visible=[],index=0,digests=[],record='',importId=0;
const size=f=>f.size.toLocaleString()+' bytes';
const second=()=>!hashing||$('method').value==='file';
const paste=()=>hashing&&$('method').value==='paste';
function message(text='',error=false){
  $('status').textContent=text;$('status').classList.toggle('error',error);
}
function resetResult(){
  viewJob?.abort();job?.abort();worker?.terminate();
  viewJob=job=worker=null;docs=[];pairs=[];visible=[];index=0;digests=[];record='';
  for(const side of ['left','right']){
    const canvas=$(side).querySelector('canvas');canvas.width=canvas.height=0;
  }
  for(const id of ['words','details','jump','metrics','feedback','pageStatus','outcome','explain'])$(id).replaceChildren();
  $('answer').hidden=$('progress').hidden=$('cancel').hidden=true;
  $('run').hidden=false;$('filter').checked=false;
  $('sheets').classList.remove('large');$('zoom').textContent='Enlarge';
  message();
}
function refresh(){
  $('hashOptions').hidden=!hashing;$('compareOptions').hidden=hashing;
  $('second').hidden=!second();$('paste').hidden=!paste();
  $('run').textContent=!hashing?'Compare PDFs':$('method').value==='only'?'Generate SHA-256':paste()?'Verify checksum':'Compare files';
  $('run').disabled=!files[0]||(second()&&!files[1])||(paste()&&!$('expected').value.trim());
  $('firstTitle').textContent=hashing?'File to check':'Original PDF';
  $('secondTitle').textContent=hashing?'Reference file':'Revised PDF';
  $('swap').disabled=!files[0]||!files[1];
  for(const [i,id] of ['first','second'].entries()){
    $(id).classList.toggle('loaded',!!files[i]);
    $(id+'Name').textContent=files[i]?.name||'Choose file';
    $(id+'Size').textContent=files[i]?size(files[i])+' · Change':'or drop it here';
    $('input'+(i+1)).accept=hashing?'':'.pdf,application/pdf';
  }
}
function mode(hash){
  resetResult();hashing=hash;importId++;
  if(!hashing)files.forEach((f,i)=>{if(f&&(!/\.pdf$/i.test(f.name)||f.size>40000000))files[i]=null});
  $('title').textContent=hashing?'Verify File Hash':'Compare PDF';
  document.title=$('title').textContent+' · NOX LegalDesk';
  $('intro').textContent=hashing?'Check a file against a SHA-256 checksum or another copy. Any file type up to 128 MB.':'Review wording and visual changes. Two unlocked PDFs, up to 40 MB and 300 pages each.';
  $('compare').setAttribute('aria-pressed',String(!hashing));$('hash').setAttribute('aria-pressed',String(hashing));
  history.replaceState(null,'','?tool='+(hashing?'hash':'compare')+location.hash);
  refresh();
}
$('compare').onclick=()=>mode(false);$('hash').onclick=()=>mode(true);
function choose(i,file){
  if(!file)return;
  resetResult();files[i]=null;
  if(file.size>(hashing?128000000:40000000))message('This file exceeds the size limit.',true);
  else if(!hashing&&(!file.size||(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf')))message('Choose a PDF for comparison.',true);
  else files[i]=file;
  refresh();
}
for(const [i,id] of ['first','second'].entries()){
  const input=$('input'+(i+1)),box=$(id);
  box.onclick=()=>input.click();
  input.onchange=()=>{choose(i,input.files[0]);input.value=''};
  for(const type of ['dragover','dragleave','drop'])box.addEventListener(type,e=>{
    e.preventDefault();box.classList.toggle('over',type==='dragover');
    if(type!=='drop')return;
    const incoming=e.dataTransfer.files;
    if(incoming.length===2&&second()){choose(0,incoming[0]);if(files[0])choose(1,incoming[1])}
    else if(incoming.length===1)choose(i,incoming[0]);
    else message('Choose one file for each slot.',true);
  });
}
$('swap').onclick=()=>{resetResult();files.reverse();refresh()};
$('reset').onclick=()=>{files.fill(null);$('expected').value='';importId++;resetResult();refresh()};
$('cancel').onclick=()=>{resetResult();message('Cancelled. You can change the files and try again.')};
$('method').onchange=$('pair').onchange=$('expected').oninput=()=>{importId++;resetResult();refresh()};
function checksum(value){
  const match=value.trim().match(/^(?:SHA-?256\s*[:=]\s*)?([a-f0-9]{64})$/i);
  if(!match)throw Error('Enter exactly 64 hexadecimal characters (0–9 and A–F).');
  return match[1].toLowerCase();
}
$('import').onclick=()=>$('checksum').click();
$('checksum').onchange=async()=>{
  const f=$('checksum').files[0];if(!f)return;
  $('checksum').value='';const id=++importId;
  resetResult();$('expected').value='';refresh();
  try{
    if(f.size>16384)throw Error('Choose a single checksum file under 16 KB.');
    const value=(await f.text()).trim();if(id!==importId)return;
    const m=value.match(/^([a-f0-9]{64})(?:[ \t]+\*?([^\r\n]+))?$/i);
    $('expected').value=checksum(m?m[1]:value);
    if(m?.[2])message('Checksum loaded for '+m[2]+'. Confirm this is the intended file.');
    refresh();
  }catch(e){if(id===importId)message(e.message,true)}
};
function digest(file,signal){
  return new Promise((resolve,reject)=>{
    const w=worker=new Worker(new URL('./digest.js',import.meta.url));
    const stop=()=>{w.terminate();reject(signal.reason)};
    signal.addEventListener('abort',stop,{once:true});
    function done(error,value){
      signal.removeEventListener('abort',stop);w.terminate();
      if(error)reject(Error(error));else resolve(value);
    }
    w.onerror=()=>done('Could not calculate SHA-256 on this device.');
    w.onmessage=({data})=>done(data.error,data.hash);w.postMessage(file);
  });
}
function element(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
function finish(title,explanation,style=''){
  $('outcome').textContent=title;$('outcome').className=style;
  $('explain').textContent=explanation;
  $('pages').hidden=hashing;$('sum').hidden=$('copy').hidden=!hashing;
  $('answer').hidden=false;$('outcome').focus({preventScroll:true});
  $('answer').scrollIntoView({block:'start'});
  record=['NOX LegalDesk',new Date().toISOString(),title,explanation,...digests.map((d,i)=>files[i].name+' · '+size(files[i])+'\nSHA-256 '+d)].join('\n');
}
function verify(expected){
  const target=digests[1]||expected;
  const match=target===digests[0];
  finish(!target?'SHA-256 generated':match?'SHA-256 match':'SHA-256 mismatch',
    !target?'No reference was supplied. Use a trusted checksum to verify this file.':
    match?'The calculated digest matches the reference. This does not verify who issued the file.':
    'The digests differ. Check the file version and the source of the reference before relying on it.',
    !target?'':match?'good':'bad');
  $('details').append(element('p','Calculated · '+files[0].name),element('code',digests[0]));
  if(target){
    $('details').append(element('p',expected?'Expected SHA-256':'Reference · '+files[1].name),element('code',target));
    if(expected)record+='\nExpected SHA-256 '+expected;
  }
}
function showText(item){
  const box=$('words');box.replaceChildren();
  const a=item.left?.text||'',b=item.right?.text||'';
  if(!a&&!b){box.textContent='No selectable text found. Check the page images above.';return}
  if(a===b){box.textContent='No changes in extracted wording.';return}
  const body=element('div','');
  for(const [tag,value] of engine.differences(a,b))body.append(element(tag,value));
  box.append(element('h2','Text changes'),element('p','Struck through = removed · Underlined = added. Spacing is normalized.'),body);
}
function display(){
  const view=$('view').value;
  $('sheets').classList.toggle('single',view!=='both');
  $('left').hidden=view==='right';$('right').hidden=view==='left';
}
async function show(){
  viewJob?.abort();const op=viewJob=new AbortController();
  const current=visible[index];
  $('jump').selectedIndex=index;
  if(!current.left&&$('view').value==='left'||!current.right&&$('view').value==='right'){$('view').value='both';display()}
  $('prev').disabled=index===0;$('next').disabled=index===visible.length-1;
  $('scroll').scrollTo(0,0);
  $('pageStatus').textContent='Rendering preview…';
  $('left').querySelector('canvas').hidden=$('right').querySelector('canvas').hidden=true;
  for(const side of ['left','right']){
    const page=current[side];
    $(side).querySelector('figcaption').textContent=(side==='left'?'Original':'Revised')+' · '+(page?'p. '+page.n:'No page');
  }
  showText(current);
  try{
    const result=await engine.preview(docs,current,op.signal,$('paint').checked);
    if(op.signal.aborted)return;
    result.canvases.forEach((c,i)=>{
      if(!c)return;
      const canvas=$(i?'right':'left').querySelector('canvas');
      canvas.width=c.width;canvas.height=c.height;canvas.getContext('2d').drawImage(c,0,0);
      canvas.hidden=false;
    });
    $('pageStatus').textContent=result.note;
  }catch{if(!op.signal.aborted)$('pageStatus').textContent='Preview unavailable. Open this page in the original file.'}
}
function list(){
  visible=$('filter').checked?pairs.filter(p=>p.state!=='Unchanged'):pairs;
  $('jump').replaceChildren(...visible.map((p,i)=>new Option(p.label,i)));
  index=0;show();
}
$('filter').onchange=list;
$('jump').onchange=()=>{index=$('jump').selectedIndex;show()};
$('prev').onclick=()=>{if(index>0){index--;show()}};
$('next').onclick=()=>{if(index<visible.length-1){index++;show()}};
$('view').onchange=display;$('paint').onchange=show;
$('zoom').onclick=()=>{$('zoom').textContent=$('sheets').classList.toggle('large')?'Fit':'Enlarge'};
async function compare(signal){
  engine=await import('./compare.js');
  const pages=[];
  for(let i=0;i<2;i++){
    signal.throwIfAborted();
    const label=i?'revision':'original';
    message('Opening '+label+'…');
    const doc=await engine.open(files[i],signal);
    signal.throwIfAborted();docs.push(doc);
    pages.push(await engine.scan(doc,signal,n=>{
      if(signal.aborted)return;
      message('Checking '+label+' · Page '+n+' of '+doc.numPages);
      $('progress').value=(i+n/doc.numPages)/2;
    }));
  }
  signal.throwIfAborted();
  pairs=engine.pair(...pages,$('pair').value==='auto');
  let changes=pairs.filter(p=>p.state!=='Unchanged').length;
  const identical=digests[0]===digests[1];
  finish(identical?'Files match exactly':changes?'Differences found':'No page differences detected',
    (identical?'Both files have the same SHA-256. ':'The SHA-256 checksums differ. ')+
    'Review normalized text and rendered pages at preview resolution. Hidden data, links and signatures are not verified. Scans are compared visually without OCR.',
    identical?'good':'');
  for(const state of ['Changed','Added','Removed','Unchanged']){
    const count=pairs.filter(p=>p.state===state).length;
    const badge=element('span','');badge.append(element('b',count),state);$('metrics').append(badge);
    record+='\n'+state+' '+count;
  }
  record+='\nPage pairing · '+$('pair').selectedOptions[0].textContent;
  $('filter').disabled=!changes;$('filter').checked=!!changes;
  $('view').value='both';display();list();
}
$('run').onclick=async()=>{
  importId++;resetResult();
  const op=job=new AbortController();
  $('run').hidden=true;
  $('cancel').hidden=$('progress').hidden=false;
  $('progress').removeAttribute('value');
  try{
    if(!globalThis.crypto?.subtle)throw Error('Open NOX over HTTPS to calculate SHA-256.');
    const expected=paste()?checksum($('expected').value):null;
    for(let i=0;i<(second()?2:1);i++){
      message('Calculating SHA-256 · '+files[i].name);
      const hash=await digest(files[i],op.signal);
      op.signal.throwIfAborted();digests.push(hash);
    }
    if(hashing)verify(expected);else await compare(op.signal);
    if(!op.signal.aborted)message();
  }catch(e){
    if(job===op){resetResult();message(e.message||'Unable to process this file.',true)}
  }finally{
    if(job===op){$('run').hidden=false;$('cancel').hidden=$('progress').hidden=true}
  }
};
function save(text,filename){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
$('report').onclick=()=>{
  const rows=[record];
  if(!hashing)for(const p of pairs){
    rows.push('\n'+p.label);
    if(p.state==='Unchanged')continue;
    const a=p.left?.text||'',b=p.right?.text||'';
    if(!p.left||!p.right)rows.push(a||b||'Image-only page. Review the PDF.');
    else if(a===b)rows.push('Visual or page geometry change. Review the PDF pages.');
    else rows.push('Original: '+(a||'—'),'Revised: '+(b||'—'));
  }
  save(rows.join('\n'),'NOX-'+(hashing?'SHA256':'comparison')+'.txt');
};
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(digests[0]);$('feedback').textContent='SHA-256 copied.'}
  catch{$('feedback').textContent='Select the calculated digest above to copy it.'}
};
$('sum').onclick=()=>save(digests[0]+'  '+files[0].name.replace(/[\r\n]/g,'_')+'\n',files[0].name+'.sha256');
mode(new URLSearchParams(location.search).get('tool')==='hash');
receivePdf(f=>{if(!files[0])choose(0,f)},text=>message(text,true));
window.addEventListener('pagehide',e=>{if(!e.persisted)resetResult()});
