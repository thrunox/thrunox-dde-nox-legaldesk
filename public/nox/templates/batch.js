import {plan,consume} from '../plans.js';
import {zipSync} from '../split-pdf/vendor/fflate-0.8.3.js';
import {check,exportPdf,fields,layout,paper} from './document.js?v=phase1a';
import {validateHeaders,workbook,csvHeader,importRows} from './spreadsheet.js?v=plans1';

const $=id=>document.getElementById(id);
const modal=$('batch'),input=$('batchInput'),select=$('batchRow'),link=$('batchLink');
const confirmBox=$('batchConsent'),make=$('makeBatch');
let model,keys,entries=[],generation=0;
function status(text,error=false){
  $('batchStatus').textContent=text;
  $('batchStatus').classList.toggle('error',error);
}
function clearLink(){
  if(link.hasAttribute('href'))URL.revokeObjectURL(link.href);
  link.hidden=true;
  link.removeAttribute('href');
}
function busy(active){
  make.hidden=active||!link.hidden;
  $('batchStop').hidden=!active;
  $('replaceSheet').disabled=select.disabled=confirmBox.disabled=active;
  $('prevRow').disabled=active||select.selectedIndex<=0;
  $('nextRow').disabled=active||select.selectedIndex>=entries.length-1;
  make.disabled=active||!confirmBox.checked;
}
function reset(){
  generation++;
  clearLink();
  entries=[];
  select.replaceChildren();
  input.value='';
  input.disabled=false;
  $('batchPages').replaceChildren();
  $('batchValues').replaceChildren();
  $('batchDetails').open=false;
  setZoom(false);
  $('batchReview').hidden=true;
  $('batchSetup').hidden=false;
  confirmBox.checked=false;
  status('');
  busy(false);
}
function rowDoc(entry){
  // Never merge answers from the single-document editor or another row.
  return {...model,values:entry.values};
}
function setZoom(on){
  $('batchZoom').setAttribute('aria-pressed',String(on));
  $('batchZoom').textContent=on?'Fit page width':'Enlarge preview';
  $('batchPages').classList.toggle('zoomed',on);
}
$('batchZoom').onclick=()=>setZoom(!$('batchPages').classList.contains('zoomed'));
function preview(){
  const entry=entries[select.selectedIndex];
  if(!entry)return;
  const pages=layout(rowDoc(entry));
  const view=$('batchPages');
  view.replaceChildren(...pages.map((lines,i)=>paper(lines,i)));
  view.scrollTo(0,0);
  const values=$('batchValues');
  values.replaceChildren();
  for(const key of keys){
    const term=document.createElement('dt'),answer=document.createElement('dd');
    term.textContent=key;
    answer.textContent=entry.values[key];
    values.append(term,answer);
  }
  busy(false);
}
function move(delta){
  select.selectedIndex+=delta;
  preview();
}
$('prevRow').onclick=()=>move(-1);
$('nextRow').onclick=()=>move(1);
select.onchange=preview;
$('replaceSheet').onclick=()=>{reset();input.focus()};
$('batchClose').onclick=()=>modal.close();
modal.onclose=()=>{
  reset();model=keys=null;
  $('xlsx').onclick=$('csv').onclick=null;
  $('batchTemplate').textContent='';
};
confirmBox.onchange=()=>{
  clearLink();busy(false);
  status(entries.length+' documents ready for review.');
};
input.onchange=async()=>{
  const file=input.files[0];
  if(!file)return;
  reset();
  const run=generation;
  input.disabled=true;
  status('Checking spreadsheet…');
  try{
    const imported=await importRows(file,keys);
    if(run!==generation)return;
    for(const [i,entry] of imported.entries()){
      const d=rowDoc(entry);
      const problem=check(d);
      if(problem)throw Error('Row '+entry.number+': '+problem);
      try{layout(d)}catch(e){throw Error('Row '+entry.number+': '+e.message)}
      if(i%5===4){
        await new Promise(resolve=>setTimeout(resolve,0));
        if(run!==generation)return;
      }
    }
    entries=imported;
    entries.forEach(({number},i)=>select.add(new Option('Row '+number+' · '+(i+1)+' of '+entries.length,i)));
    make.textContent='Create '+entries.length+(entries.length===1?' PDF':' PDFs');
    if(plan)make.textContent+=' · '+entries.length+' credits';
    preview();
    status(file.name+' · '+entries.length+(entries.length===1?' document':' documents'));
    $('batchSetup').hidden=true;
    $('batchReview').hidden=false;
    modal.scrollTop=0;
    select.focus({preventScroll:true});
  }catch(e){
    if(run!==generation)return;
    reset();
    status(e.message||'Unable to read the spreadsheet. Try a UTF-8 CSV file.',true);
  }finally{
    if(run===generation)input.disabled=false;
  }
};
$('batchStop').onclick=()=>{
  generation++;
  busy(false);
  status('Generation cancelled. No archive was created.');
};
make.onclick=async()=>{
  if(!entries.length||!confirmBox.checked||make.disabled)return;
  const run=++generation;
  const files=Object.create(null);
  let bytes=0;
  clearLink();busy(true);
  try{
    for(const [i,entry] of entries.entries()){
      status('Creating document '+(i+1)+' of '+entries.length+'…');
      await new Promise(resolve=>setTimeout(resolve,0));
      if(run!==generation)return;
      const pdf=await exportPdf(layout(rowDoc(entry)));
      if(run!==generation)return;
      bytes+=pdf.size;
      if(bytes>40000000)throw Error('Output exceeds 40 MB. Split the sheet into smaller batches.');
      const filename=(model.source?.replace(/\.docx$/i,'')||model.template)+'-row-'+String(entry.number).padStart(3,'0')+'.pdf';
      files[filename]=new Uint8Array(await pdf.arrayBuffer());
      if(run!==generation)return;
    }
    const archive=new Blob([zipSync(files,{level:0})],{type:'application/zip'});
    batchStop.hidden=true;
    batchClose.disabled=true;
    modal.oncancel=e=>e.preventDefault();
    try{
      if(!await consume('batch',entries.length)){
        status('Check your wallet and try again.',true);
        return;
      }
    }finally{
      batchClose.disabled=false;
      modal.oncancel=null;
    }
    link.href=URL.createObjectURL(archive);
    link.download=model.template+'-documents.zip';
    link.textContent='Download ZIP · '+Math.ceil(archive.size/1024).toLocaleString()+' KB';
    link.hidden=false;
    status('Ready. Each PDF is named by spreadsheet row.');
    link.focus();
  }catch(e){
    if(run===generation)status('No ZIP was created. '+e.message,true);
  }finally{if(run===generation)busy(false)}
};

export function openBatch(draft,download,brand=draft.brand||{}){
  reset();
  model=structuredClone(draft);
  model.brand=brand;model.values={};
  keys=fields(model);
  $('batchTemplate').textContent=(model.source||model.title||'Untitled')+' · '+keys.length+' fields'+(brand.name?' · Branded as '+brand.name:'');
  modal.showModal();
  modal.scrollTop=0;
  try{
    validateHeaders(keys);
    const problem=check({...model,values:Object.fromEntries(keys.map(k=>[k,'Example']))});
    if(problem)throw Error(problem);
  }catch(e){
    $('batchSetup').hidden=true;
    status(e.message,true);
    return;
  }
  $('xlsx').onclick=()=>download(workbook(keys),model.template+'-fields.xlsx');
  $('csv').onclick=()=>download(csvHeader(keys),model.template+'-fields.csv');
}
