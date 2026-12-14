import {inspectSource, openVerifiedPdf, operateWorker, readFile} from '../split-pdf/processing.js';
import {DESKTOP_LIMIT, JOB_TIMEOUT} from '../split-pdf/limits.js';
const version=new URL(import.meta.url).search;
const {PreviewPages}=await import('../split-pdf/view.js'+version);
const $=id=>document.getElementById(id);
const paper=$('paper'), rail=$('rail');
const sheets=new PreviewPages(paper,true), thumbs=new PreviewPages(rail,false);
let source,file,output,url,operation,marks=[],original=[],editing=-1,current=0,scale=1;
let mode=new URLSearchParams(location.search).get('tool')==='bookmarks'?'bookmarks':'pagination';

function message(text='',error=false) {
  $('feedback').textContent=text;
  $('feedback').classList.toggle('error',error);
}
function tab(name) {
  mode=name;
  const numbers=name==='pagination';
  $('numbers').hidden=!numbers;
  $('outline').hidden=numbers;
  for(const id of ['pagination','bookmarks']) $(id).setAttribute('aria-pressed',String(id===mode));
  $('intro').textContent=numbers?'Add page numbers':'Add PDF bookmarks';
  $('hint').textContent=numbers?'Choose the range and position. Preview each page before saving.':'Link section titles to pages and organize them into a clickable outline.';
  if(!source) $('enabled').checked=numbers;
  history.replaceState(null,'','?tool='+mode);
}
for(const id of ['pagination','bookmarks']) $(id).onclick=()=>tab(id);
tab(mode);
$('review').onclick=()=>{
  paper.focus({preventScroll:true});
  document.querySelector('.viewer').scrollIntoView({block:'start'});
};
$('settings').onclick=()=>{
  $(mode).focus({preventScroll:true});
  $(mode).parentElement.scrollIntoView({block:'start'});
};

function select(i) {
  rail.children[current]?.removeAttribute('aria-current');
  current=i;
  const button=rail.children[i];
  if(!button)return;
  button.setAttribute('aria-current','page');
  if(button.offsetTop<rail.scrollTop||button.offsetTop+button.offsetHeight>rail.scrollTop+rail.clientHeight)
    rail.scrollTop=button.offsetTop-rail.clientHeight/2;
  $('count').textContent='Page '+(i+1)+' of '+source.pageCount;
  if(editing<0&&!$('name').value&&document.activeElement!==$('target')) $('target').value=i+1;
}
let jumpTop=null;
function go(index) {
  const page=paper.children[index];
  if(!page)return;
  paper.scrollTo(0,page.offsetTop-12);
  jumpTop=paper.scrollTop;
  select(index);
}
paper.onscroll=()=>{
  if(!paper.children.length||paper.scrollTop===jumpTop)return;
  jumpTop=null;
  const line=paper.scrollTop+Math.min(80,paper.clientHeight*.15);
  let i=current;
  while(i>0&&paper.children[i].offsetTop>line)i--;
  while(paper.children[i+1]?.offsetTop<=line)i++;
  if(paper.scrollTop>0&&paper.scrollTop+paper.clientHeight>=paper.scrollHeight-2)i=paper.children.length-1;
  if(i!==current)select(i);
};
function mount(doc,index) {
  sheets.reset();thumbs.reset();
  sheets.mount(doc);thumbs.mount(doc,null,go);
  source.geometry.forEach(([x,y,r,t,rotation],i)=>{
    paper.children[i].style.aspectRatio=rotation%180?(t-y)/(r-x):(r-x)/(t-y);
  });
  go(index);
}
function zoom(value) {
  scale=Math.max(.5,Math.min(3,value));
  paper.style.setProperty('--sp-width',scale*100+'%');
  sheets.refresh();
  $('minus').disabled=scale<=.5;
  $('plus').disabled=scale>=3;
  go(current);
}
$('minus').onclick=()=>zoom(scale/1.25);
$('plus').onclick=()=>zoom(scale*1.25);
$('fit').onclick=()=>zoom(1);
$('pages').onclick=()=>{
  rail.hidden=!rail.hidden;
  $('pages').setAttribute('aria-expanded',String(!rail.hidden));
  go(current);
};

async function readOutline(doc) {
  const entries=[];
  async function visit(nodes,level) {
    for(const item of nodes||[]) {
      if(level>1||!item.title?.trim()||item.title.length>200||entries.length>=500)throw Error();
      const dest=typeof item.dest==='string'?await doc.getDestination(item.dest):item.dest;
      if(!dest?.length)throw Error();
      const n=Number.isInteger(dest[0])?dest[0]:await doc.getPageIndex(dest[0]);
      if(!Number.isInteger(n)||n<0||n>=doc.numPages)throw Error();
      entries.push({title:item.title,page:n+1,level});
      await visit(item.items,level+1);
    }
  }
  await visit(await doc.getOutline(),0);
  return entries;
}
function releaseOutput() {
  output?.dispose();output=null;
  if(url)URL.revokeObjectURL(url);
  url=null;
  $('download').removeAttribute('href');
  $('download').hidden=true;
}
function busy(controller) {
  operation=controller;
  $('controls').disabled=$('choose').disabled=$('build').disabled=$('reset').disabled=!!controller;
  $('cancel').hidden=!controller;
}
function clear() {
  sheets.reset();thumbs.reset();releaseOutput();
  source?.dispose();
  source=file=null;
  marks=[];original=[];current=0;
  $('editor').hidden=$('reset').hidden=true;
  $('pick').hidden=false;
  $('filename').textContent='Number pages and link sections in a single PDF.';
  $('enabled').checked=mode==='pagination';
  message();
}
$('reset').onclick=()=>{
  if(!confirm('Remove this PDF and discard edits in this tab?'))return;
  clear();$('choose').focus();
};
$('choose').onclick=()=>$('file').click();
$('file').onchange=()=>{
  const input=$('file').files[0];
  $('file').value='';
  if(input)void load(input);
};
for(const type of ['dragover','dragleave','drop']) $('pick').addEventListener(type,e=>{
  e.preventDefault();
  $('pick').classList.toggle('drag',type==='dragover');
  if(type!=='drop'||operation)return;
  if(e.dataTransfer.files.length!==1)return message('Choose one PDF at a time.',true);
  void load(e.dataTransfer.files[0]);
});
async function load(input) {
  if(operation||source)return;
  const job=new AbortController();
  busy(job);message('Checking your PDF…');
  try {
    const inspected=await inspectSource(input,DESKTOP_LIMIT,job);
    source=inspected;file=input;
    let locked=false;
    try { original=await readOutline(inspected.document); }
    catch { original=[];locked=true; }
    marks=structuredClone(original);
    $('locked').hidden=!locked;
    $('markForm').hidden=locked;
    $('filename').textContent=file.name+' · '+source.pageCount+' pages';
    $('pick').hidden=true;
    $('editor').hidden=$('reset').hidden=false;
    $('from').value=$('start').value=1;
    $('to').value=$('from').max=$('to').max=$('target').max=source.pageCount;
    $('enabled').checked=mode==='pagination';
    $('size').value=12;
    $('margin').value=10;
    for(const id of ['font','format','position']) $(id).selectedIndex=0;
    rail.hidden=matchMedia('(max-width:600px)').matches;
    $('pages').setAttribute('aria-expanded',String(!rail.hidden));
    mount(inspected.document,0);zoom(1);list();endEdit();update();
  } catch(error) {
    clear();
    message((error.message||'Unable to open this PDF.').replace(/splitting/gi,'editing'),true);
  } finally {busy(null);$('build').disabled=!source||!canSave();}
}
function endEdit(){
  editing=-1;
  $('name').value='';
  $('target').value=current+1;
  $('level').value='0';
  $('add').textContent='Add bookmark';
  $('cancelEdit').hidden=true;
}
function list(){
  $('marks').replaceChildren();
  marks.forEach((mark,i)=>{
    const row=document.createElement('div');
    row.className='row';
    const edit=document.createElement('button'),remove=document.createElement('button');
    edit.textContent=(mark.level?'↳ ':'')+mark.title+' · p. '+mark.page;
    edit.onclick=()=>{
      editing=i;
      go(mark.page-1);
      $('name').value=mark.title;
      $('level').value=mark.level;
      $('target').value=mark.page;
      $('add').textContent='Save bookmark';
      $('cancelEdit').hidden=false;
      $('name').focus();update();
    };
    remove.textContent='Remove';
    remove.setAttribute('aria-label','Remove '+mark.title);
    remove.onclick=()=>{
      if(!mark.level&&marks[i+1]?.level){
        if(!confirm('Remove this section and promote its subsections?'))return;
        for(let j=i+1;marks[j]?.level;j++)marks[j].level=0;
      } else if(!confirm('Remove this bookmark?'))return;
      marks.splice(i,1);endEdit();list();update();
    };
    row.append(edit,remove);$('marks').append(row);
  });
}
$('cancelEdit').onclick=()=>{endEdit();update()};
$('add').onclick=()=>{
  const title=$('name').value.trim(),page=+$('target').value,level=+$('level').value;
  if(!title||!$('target').value||!$('target').checkValidity())return message('Enter a title and a PDF page from 1 to '+source.pageCount+'.',true);
  if(level&&(!marks.length||editing===0))return message('Add a section before its subsections.',true);
  if(editing<0&&marks.length>=500)return message('Up to 500 bookmarks are supported.',true);
  const record={title,page,level};
  if(editing<0)marks.push(record);else marks[editing]=record;
  go(page-1);endEdit();list();update();
};
$('name').onkeydown=e=>{if(e.key==='Enter')$('add').click()};
function changed(){return JSON.stringify(marks)!==JSON.stringify(original)}
function validRange(){
  return ['from','to','start','size','margin'].every(id=>$(id).value&&$(id).checkValidity())&&+$('from').value<=+$('to').value;
}
function canSave(){
  return !operation&&editing<0&&!$('name').value.trim()&&
    ($('enabled').checked?validRange():changed());
}
function stamps(){
  if(!$('enabled').checked||!validRange())return [];
  const from=+$('from').value,to=+$('to').value,start=+$('start').value;
  const [edge,align]=$('position').value.split(' ');
  return source.geometry.slice(from-1,to).map((geometry,i)=>{
    const n=start+i,style=$('format').value;
    const text=style==='n'?String(n):'Page '+n+(style==='total'?' of '+(start+to-from):'');
    return {index:from-1+i,geometry,text,size:+$('size').value,margin:+$('margin').value*72/25.4,align,top:edge==='Top'};
  });
}
function update(){
  if(!source)return;
  if(output){mount(source.document,current);releaseOutput()}
  $('build').hidden=false;
  $('build').disabled=!canSave();
  $('options').hidden=!$('enabled').checked;
  $('warning').hidden=!original.length||!changed();
  const labels=stamps();
  $('summary').textContent=labels.length+' numbered pages · '+($('markForm').hidden?'Original outline kept':marks.length+' bookmarks');
  message();
  if($('enabled').checked&&!validRange())message('Check the page range, first number, size and margin.',true);
  else if(editing>=0||$('name').value.trim())message('Save the bookmark or clear the title before preparing the PDF.');
  paper.querySelectorAll('.stamp').forEach(node=>node.remove());
  for(const {index,geometry,text,size,margin,align,top} of labels){
    const [x,y,r,t,rotation,unit]=geometry;
    const width=(rotation%180?t-y:r-x)*unit;
    const label=document.createElement('span');
    label.className='stamp';label.textContent=text;
    const gap=(100*margin/width)+'cqw';
    Object.assign(label.style,{fontSize:(100*size/width)+'cqw',fontFamily:({Helvetica:'Arial','Times-Roman':'Times New Roman',Courier:'Courier New'})[$('font').value],
      textAlign:align,left:gap,right:gap,[top?'top':'bottom']:gap});
    paper.children[index].append(label);
  }
}
$('controls').oninput=update;
$('from').onchange=()=>{if(validRange())go(+$('from').value-1)};
$('cancel').onclick=()=>operation?.abort();
$('build').onclick=async()=>{
  if(!canSave())return;
  const job=new AbortController();
  busy(job);message('Preparing and checking a new copy…');
  const timer=setTimeout(()=>job.abort(),JOB_TIMEOUT);
  let checked;
  try {
    const bytes=await readFile(file,job.signal);
    const data=await operateWorker({bytes,stamps:stamps(),fontName:$('font').value,marks:changed()?marks:null},
      job.signal,[bytes.buffer],new URL('./write.js'+version,import.meta.url));
    const blob=new Blob([data],{type:'application/pdf'});
    checked=await openVerifiedPdf(blob,job.signal,source.pageCount);
    if(changed()&&JSON.stringify(await readOutline(checked.document))!==JSON.stringify(marks))throw Error('Bookmark verification failed.');
    job.signal.throwIfAborted();
    mount(checked.document,current);
    output=checked;checked=null;
    url=URL.createObjectURL(blob);
    $('download').href=url;
    $('download').download=file.name.replace(/\.pdf$/i,'')+'-prepared.pdf';
    $('download').hidden=false;$('build').hidden=true;
    message('Prepared copy ready. Review the PDF below before downloading.');
    $('download').focus();
  } catch(error){
    checked?.dispose();
    message(job.signal.aborted?'Processing stopped. Your edits are still available.':error.message,true);
  } finally {
    clearTimeout(timer);busy(null);
  }
};
$('choose').disabled=false;
