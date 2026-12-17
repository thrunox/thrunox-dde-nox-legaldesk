import {imagesToPdf,wordToPdf,fromPdf} from './engine.js';

const tools={
  'image-to-pdf':['Image to PDF','.jpg,.jpeg,.png,.webp','Choose up to 20 images. Arrange the pages below before making your PDF.'],
  'pdf-to-image':['PDF to Image','.pdf','Save one image per page. Multiple pages download together in a ZIP.',{png:'PNG',jpg:'JPEG'}],
  'doc-to-pdf':['DOC to PDF','.doc,.docx','Export the main text of a Word document as a reflowed PDF. Images, styling, headers, footnotes and table layouts are omitted. Review numbering and page breaks.'],
  'pdf-to-doc':['PDF to DOC','.pdf','Download a Word file (.docx). Editable text omits graphics and formatting. For scans or exact visual layout, choose Page images. No OCR.',{text:'Editable text',layout:'Page images (non-editable)'}]
};
const $=s=>document.querySelector(s);
const key=new URLSearchParams(location.search).get('tool');
const mode=Object.hasOwn(tools,key)?key:'image-to-pdf';
const [title,accept,help,formats]=tools[mode];
const input=$('#source'),run=$('#convert'),reset=$('#clear'),link=$('.download'),select=$('select');
const multiple=mode==='image-to-pdf';
const progress=s=>$('#status').textContent=s;
const error=s=>$('#error').textContent=s;
let files=[];
for(const [id,[name]] of Object.entries(tools)){
  const a=document.createElement('a');
  a.href='?tool='+id;a.textContent=name;
  if(id===mode)a.setAttribute('aria-current','page');
  $('nav').append(a);
}
$('h1').textContent=title;
document.title=title+' · NOX LegalDesk';
$('#help').textContent=help;
input.accept=accept;
input.multiple=multiple;
input.disabled=false;
$('#limits').textContent=accept.replaceAll(',',' · ')+' · '+(multiple?'20 MB each, 50 MB total':formats?'40 MB, 100 pages':'10 MB');
if(formats){
  $('#options').hidden=false;
  for(const [value,label] of Object.entries(formats))select.add(new Option(label,value));
}
function refresh(){
  if(link.href)URL.revokeObjectURL(link.href);
  link.removeAttribute('href');link.hidden=true;
  progress('');error('');
  reset.disabled=run.disabled=!files.length;
  const list=$('ol');
  list.replaceChildren();
  files.forEach((file,i)=>{
    const li=document.createElement('li'),name=document.createElement('span');
    name.textContent=(i+1)+'. '+file.name;
    li.append(name);
    function button(text,label,fn){
      const btn=document.createElement('button');
      btn.textContent=text;btn.setAttribute('aria-label',label+' '+file.name);
      btn.onclick=()=>{fn();refresh()};
      li.append(btn);
    }
    if(i)button('↑','Move up',()=>files.splice(i-1,0,files.splice(i,1)[0]));
    if(i+1<files.length)button('↓','Move down',()=>files.splice(i+1,0,files.splice(i,1)[0]));
    button('×','Remove',()=>files.splice(i,1));
    list.append(li);
  });
}
select.onchange=refresh;
reset.onclick=()=>{files=[];refresh();input.focus()};
input.onchange=()=>{
  if(!input.files.length)return;
  const next=multiple?[...files,...input.files]:[...input.files];
  input.value='';
  if(!multiple)files=[];
  refresh();
  if(next.some(f=>!accept.split(',').some(ext=>f.name.toLowerCase().endsWith(ext))))return error('Choose a supported file type.');
  if(next.length>20||next.some(f=>!f.size||f.size>(multiple?20:formats?40:10)*1e6)||next.reduce((n,f)=>n+f.size,0)>50e6)
    return error('Choose non-empty files within the limits shown above.');
  files=next;refresh();
};
run.onclick=async()=>{
  refresh();
  for(const el of document.querySelectorAll('button,input,select'))el.disabled=true;
  progress('Converting on this device…');
  try{
    const first=files[0];
    let output,ext='pdf';
    if(multiple)output=await imagesToPdf(files,progress);
    else{
      const bytes=new Uint8Array(await first.arrayBuffer());
      if(mode==='doc-to-pdf')output=await wordToPdf(bytes);
      else [output,ext]=await fromPdf(bytes,select.value,progress);
    }
    const stem=first.name.replace(/\.[^.]*$/,'').slice(0,90)||'Document';
    link.href=URL.createObjectURL(output);
    link.download=stem+'-converted.'+ext;
    link.textContent='Download '+ext.toUpperCase();
    link.hidden=false;
    progress('Ready · '+Math.ceil(output.size/1024).toLocaleString()+' KB');
    link.focus();
  }catch(e){
    progress('');
    error(e.name==='PasswordException'?'Unlock the PDF before converting.':
      /^(Page |No document|Output too|Split PDFs|Unsupported or encrypted|Word document too|Choose a valid)/.test(e.message)?e.message:
      'Could not convert this file. Check that it opens, is unencrypted and matches its extension.');
  }finally{
    for(const el of document.querySelectorAll('button,input,select'))el.disabled=false;
  }
};
