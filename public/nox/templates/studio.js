import {catalog,categories,featured} from './catalog.js';
import {createDraft,fields,check,layout,paper,exportPdf,exportWord} from './document.js';
import {sendPdf} from '../handoff.js';

const $=id=>document.getElementById(id);
function node(tag,text,cls){
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function button(label,fn,cls){
  const b=node('button',label,cls);
  b.type='button';b.onclick=fn;
  return b;
}
function row(...children){
  const div=node('div',undefined,'row');div.append(...children);return div;
}
let notice;
function tell(text){
  clearTimeout(notice);
  $('message').textContent=text;$('message').hidden=false;
  notice=setTimeout(()=>$('message').hidden=true,5000);
}
function dialog(title,...content){
  $('dialogTitle').textContent=title;
  $('dialogBody').replaceChildren(...content);
  if(!$('modal').open)$('modal').showModal();
  $('modal').scrollTop=0;
}
$('close').onclick=()=>$('modal').close();
function ids(key){
  try{
    const values=JSON.parse(localStorage.getItem('nox-gallery-'+key));
    return Array.isArray(values)?values.filter(id=>catalog.some(t=>t.id===id)):[];
  }catch{return []}
}
function storeIds(key,items){
  try{localStorage.setItem('nox-gallery-'+key,JSON.stringify(items))}
  catch{tell('Browser storage is unavailable. Changes will last only in this tab.')}
}
let liked=ids('saved'),recent=ids('recent'),tab='Featured',limit=12;
let draft,template,step,dirty=false,pdfUrl='',revision=0,timer,undo=[],redo=[];
let customTemplates=[];
const labels=['Featured','All','Saved','Recent','My templates'];
for(const category of categories)$('category').add(new Option(category,category));
for(const label of labels)$('tabs').append(button(label,()=>{
  tab=label;limit=12;
  $('query').value='';$('category').value='';gallery();
}));
function find(id){return catalog.find(t=>t.id===id)}
function thumb(t){
  const box=node('div',undefined,'thumb');
  box.dataset.type=t.type;box.setAttribute('aria-hidden','true');
  const page=paper(layout(createDraft(t))[0],0,.6);
  page.className='mini';
  box.append(page,node('span',t.type));
  return box;
}
function card(t){
  const article=node('article');
  const open=button('',()=>inspect(t),'cardOpen');
  open.append(thumb(t),node('small',t.group),node('h3',t.title),node('p',t.summary));
  const fav=button(liked.includes(t.id)?'★':'☆',()=>{
    liked=liked.includes(t.id)?liked.filter(id=>id!==t.id):[t.id,...liked];
    storeIds('saved',liked);
    if(tab==='Saved'){gallery();return}
    fav.textContent=liked.includes(t.id)?'★':'☆';
    fav.setAttribute('aria-pressed',String(liked.includes(t.id)));
  },'star');
  fav.setAttribute('aria-label','Favourite '+t.title);
  fav.setAttribute('aria-pressed',String(liked.includes(t.id)));
  const info=node('span',t.fields.length+' fields · English');
  const actions=[button('Preview',()=>inspect(t)),button('Use template',()=>begin(t),'primary')];
  if(t.custom)actions.push(button('Edit template',()=>uploadTemplate(t)),button('Delete',async()=>{
    try{
      const saved=await records('getAll'),linked=saved.filter(d=>d.template===t.id);
      if(linked.length)return tell('This template has '+linked.length+' saved draft'+(linked.length===1?'':'s')+'. Delete those drafts before removing the template.');
      if(!confirm('Delete this custom template from this browser?'))return;
      await storeRecord('delete',t.id,'templates');
      customTemplates=customTemplates.filter(x=>x.id!==t.id);
      catalog.splice(catalog.findIndex(x=>x.id===t.id),1);
      liked=liked.filter(id=>id!==t.id);recent=recent.filter(id=>id!==t.id);
      storeIds('saved',liked);storeIds('recent',recent);gallery();
    }catch{tell('Could not delete this template.')}
  }));
  article.append(open,fav,info,row(...actions));
  return article;
}
function gallery(){
  const q=$('query').value.toLowerCase().trim().split(/\s+/);
  const cat=$('category').value;
  const selected=tab==='Featured'?featured.map(find):tab==='Saved'?liked.map(find):tab==='Recent'?recent.map(find):tab==='My templates'?customTemplates:catalog;
  const matches=selected.filter(t=>(!cat||cat===t.group)&&q.every(term=>
    [t.title,t.group,t.type,t.summary,...t.blocks].join(' ').toLowerCase().includes(term)));
  for(const b of $('tabs').children)b.setAttribute('aria-pressed',String(b.textContent===tab));
  $('heading').textContent=cat||({Featured:'Featured templates',All:'All templates',Recent:'Recently opened',Saved:'Saved templates','My templates':'My templates'})[tab];
  $('count').textContent=matches.length+' template'+(matches.length===1?'':'s');
  $('cards').replaceChildren(...matches.slice(0,limit).map(card));
  if(!matches.length){
    const box=node('div',undefined,'empty');
    box.append(node('p',tab==='Saved'&&!liked.length?'Tap a star to save a template here.':tab==='Recent'&&!recent.length?'Templates you use will appear here.':'No matching templates.'),button('Browse all',()=>$('tabs').children[1].click()));
    $('cards').append(box);
  }
  $('more').hidden=matches.length<=limit&&tab!=='Featured';
  $('more').textContent=tab==='Featured'?'Browse all '+catalog.length+' templates':'Show more';
}
function filter(){
  if(tab==='Featured')tab='All';
  limit=12;gallery();
}
$('query').oninput=filter;$('category').onchange=filter;
$('more').onclick=()=>{if(tab==='Featured'){tab='All';$('heading').scrollIntoView()}else limit+=12;gallery()};
const warning='Review this example for your state, institution and purpose. It may need additional clauses, witnesses, attestation, registration or other steps.';
function inspect(t){
  const d=createDraft(t);
  const sample=node('div',undefined,'sample');
  sample.append(...layout(d).map((lines,i)=>paper(lines,i)));
  dialog(t.title,node('p',t.summary),node('p','Bracketed text marks details you can fill in. '+warning,'note'),sample,
    button('Use this template',()=>begin(t),'primary wide'));
}

// Drafts are stored on this browser only after the user explicitly saves.
function records(method,value){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open('nox-template-drafts',2);
    open.onupgradeneeded=()=>{
      const db=open.result;
      for(const name of ['drafts','templates','clauses','brand'])
        if(!db.objectStoreNames.contains(name))db.createObjectStore(name,{keyPath:'id'});
    };
    open.onerror=open.onblocked=()=>reject(Error('Storage unavailable'));
    open.onsuccess=()=>{
      const db=open.result;
      const store=typeof value==='object'&&value?.store?value.store:'drafts';
      const payload=store==='drafts'?value:value?.value;
      const tx=db.transaction(store,method==='getAll'?'readonly':'readwrite');
      const request=tx.objectStore(store)[method](...(payload===undefined?[]:[payload]));
      tx.oncomplete=()=>{db.close();resolve(request.result)};
      tx.onabort=()=>{db.close();reject(tx.error)};
    };
  });
}
function storeRecord(method,value,store){return records(method,{store,value})}
async function refreshTemplates(){
  try{
    customTemplates=await storeRecord('getAll',undefined,'templates');
    for(const t of customTemplates){
      if(!catalog.some(x=>x.id===t.id))catalog.push(t);
      if(![...$('category').options].some(o=>o.value===t.group))$('category').add(new Option(t.group,t.group));
    }
    liked=ids('saved');recent=ids('recent');
  }catch{customTemplates=[]}
  gallery();
}
const privacy='Saved drafts contain your entries and are visible to anyone using this browser profile. They are not synced. Download a copy before clearing browser data.';
function canLeave(){return !dirty||confirm('Discard unsaved changes to this document?')}
async function listDrafts(){
  try{
    const docs=await records('getAll');
    const list=node('div');
    if(!docs.length)list.append(node('p','No drafts saved here yet. Choose a template and select Save draft.'));
    for(const d of docs.sort((a,b)=>b.updated-a.updated)){
      const entry=node('div',undefined,'draft');
      entry.append(node('strong',d.title||'Untitled'),node('small',new Date(d.updated).toLocaleString()),
        row(button('Open',()=>{if(canLeave())begin(find(d.template),d)},'primary'),
          button('Duplicate',()=>{if(canLeave())begin(find(d.template),{...d,id:null})}),
          button('Reuse layout',()=>{
            if(canLeave())begin(find(d.template),{...d,id:null,values:{}});
          }),
          button('Delete',async()=>{
            if(!confirm('Delete this saved draft from this browser?'))return;
            try{
              await records('delete',d.id);
              if(draft?.id===d.id){draft.id=null;dirty=true}
              listDrafts();
            }catch{alert('Could not delete this draft.')}
          })));
      list.append(entry);
    }
    dialog('My drafts',node('p',privacy,'note'),node('p','Reuse layout clears guided answers. Text you typed directly into the document stays in place.','muted'),list);
  }catch{alert('Browser storage is unavailable. You can still download your document.')}
}
$('myDrafts').onclick=listDrafts;
$('save').onclick=async()=>{
  if(!draft.id&&!confirm(privacy+' Save this draft?'))return;
  const current=draft,rev=revision;
  $('save').disabled=true;
  try{
    const id=draft.id||crypto.randomUUID();
    await records('put',{...draft,id,updated:Date.now()});
    if(current===draft){
      draft.id=id;
      if(revision===rev)dirty=false;
      tell('Draft saved in this browser.');
    }
  }catch{tell('Draft could not be saved. Check your browser storage.')}
  finally{$('save').disabled=false}
};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
$('bulkOpen').onclick=async()=>{
  const current=draft;
  try{
    const {openBatch}=await import('./batch.js');
    const profile=(await storeRecord('getAll',undefined,'brand')).find(x=>x.id==='profile')||{};
    if(current===draft)openBatch(current,download,profile);
  }catch{tell('Bulk PDF could not load. Refresh the page and try again.')}
};
function release(){
  clearTimeout(timer);revision++;
  if(pdfUrl)URL.revokeObjectURL(pdfUrl);
  pdfUrl='';
}
function begin(t,saved){
  if(!t)return;
  release();$('modal').close();
  template=t;draft=saved||createDraft(t);dirty=Boolean(saved&&!saved.id);
  undo=[];redo=[];
  recent=[t.id,...recent.filter(id=>id!==t.id)].slice(0,12);
  storeIds('recent',recent);
  $('gallery').hidden=true;$('studio').hidden=false;
  $('current').textContent=t.title;
  show('Fill details');
}
$('back').onclick=()=>{
  if(!canLeave())return;
  release();draft=null;dirty=false;undo=[];redo=[];
  $('paper').replaceChildren();$('panel').replaceChildren();$('dialogBody').replaceChildren();
  $('studio').hidden=true;$('gallery').hidden=false;gallery();window.scrollTo(0,0);
};
function paint(){
  if(!draft)return;
  try{
    const pages=layout(draft);
    $('paper').replaceChildren(...pages.map((lines,i)=>paper(lines,i)));
    $('previewTitle').textContent='A4 preview · '+pages.length+' page'+(pages.length===1?'':'s');
  }catch(e){$('paper').replaceChildren(node('p',e.message))}
}
function changed(){
  dirty=true;release();
  timer=setTimeout(paint,180);
}
function input(label,value,onchange,{multi=false,max=4000}={}){
  const wrap=node('label',label),control=node(multi?'textarea':'input');
  control.value=value;control.maxLength=max;control.autocomplete='off';
  if(multi)control.rows=Math.min(8,Math.max(2,Math.ceil(value.length/42)));
  control.oninput=()=>{onchange(control.value);changed()};
  wrap.append(control);return wrap;
}
const steps=['Fill details','Edit','Review'];
for(const label of steps)$('steps').append(button(label,()=>show(label)));
function show(label){
  release();step=label;
  $('studio').dataset.view=label;
  for(const b of $('steps').children)b.setAttribute('aria-pressed',String(b.textContent===label));
  const panel=$('panel');panel.replaceChildren();
  if(label==='Fill details')details(panel);
  if(label==='Edit')edit(panel);
  paint();
  if(label==='Review')review(panel);
  window.scrollTo(0,0);
}
function details(panel){
  const keys=fields(draft);
  panel.append(node('h2','Fill in your details'),node('p','Each entry updates every matching field. Use Edit to change or remove sections.','muted'));
  for(const key of keys){
    const value=Object.hasOwn(draft.values,key)?draft.values[key]:'';
    const multi=/address|description|schedule|details|terms|conditions|items|entries|grounds|notes|duties|reference list|events|itemised|facts|scope|process|responsibilities/i.test(key);
    const field=input(key,value,v=>{draft.values={...draft.values,[key]:v}}, {multi,max:multi?2500:500});
    field.lastChild.required=true;
    panel.append(field);
  }
  if(!keys.length)panel.append(node('p','This document has no remaining fields. Edit the text or review it.'));
  panel.append(row(button('Edit wording',()=>show('Edit')),button('Review document',()=>show('Review'),'primary')));
}
function edit(panel){
  function refresh(i){
    panel.replaceChildren();edit(panel);paint();
    if(i!==undefined)panel.querySelectorAll('.block textarea')[i]?.focus();
  }
  function change(fn,i){
    undo.push(structuredClone(draft.sections));if(undo.length>25)undo.shift();
    redo=[];fn();changed();refresh(i);
  }
  const history=row();
  for(const [label,from,to] of [['Undo',undo,redo],['Redo',redo,undo]]){
    const b=button(label,()=>{
      to.push(structuredClone(draft.sections));draft.sections=from.pop();
      changed();refresh();
    });
    b.disabled=!from.length;history.append(b);
  }
  panel.append(node('h2','Edit document'),node('p','Keep [Field names] to reuse form values. Add new fields in brackets. Undo and redo apply to sections.','muted'),
    row(button('My clauses',()=>clausesDialog()),button('Company branding',()=>brandDialog())));
  const style=node('select'),size=node('select');
  style.setAttribute('aria-label','Typeface');size.setAttribute('aria-label','Text size');
  for(const name of ['Classic','Modern'])style.add(new Option(name,name,false,name===draft.style));
  for(const n of [10,11,12,13,14])size.add(new Option(n+' pt',n,false,n===draft.size));
  style.onchange=()=>{draft.style=style.value;changed()};
  size.onchange=()=>{draft.size=Number(size.value);changed()};
  panel.append(row(style,size),input('Letterhead (optional)',draft.heading,v=>draft.heading=v,{max:150}),
    input('Document title',draft.title,v=>draft.title=v,{max:140}),history);
  draft.sections.forEach((section,i)=>{
    const div=node('div',undefined,'block');
    const text=input('Section '+(i+1),section.text,v=>{section.text=v;redo=[];history.lastChild.disabled=true},{multi:true});
    text.lastChild.onfocus=()=>{
      undo.push(structuredClone(draft.sections));if(undo.length>25)undo.shift();
      history.firstChild.disabled=false;
    };
    const controls=row();
    function action(label,fn,index,disabled=false){
      const b=button(label,()=>change(fn,index));
      b.disabled=disabled;controls.append(b);return b;
    }
    action('Bold',()=>section.bold=!section.bold).setAttribute('aria-pressed',String(section.bold));
    const align=node('select');align.setAttribute('aria-label','Alignment of section '+(i+1));
    for(const a of ['left','center','right'])align.add(new Option(a,a,false,a===section.align));
    align.onchange=()=>change(()=>section.align=align.value);
    controls.append(align);
    for(const delta of [-1,1]){
      const j=i+delta;
      action(delta<0?'↑':'↓',()=>draft.sections.splice(j,0,draft.sections.splice(i,1)[0]),undefined,j<0||j>=draft.sections.length)
        .setAttribute('aria-label','Move section '+(i+1)+(delta<0?' up':' down'));
    }
    action('Remove',()=>draft.sections.splice(i,1));
    action('Save as clause',()=>saveClause(section.text));
    div.append(text,controls);panel.append(div);
  });
  function add(text){
    if(draft.sections.length>=50)return tell('Use up to 50 sections.');
    change(()=>draft.sections.push({text,align:'left',bold:false}),draft.sections.length);
  }
  panel.append(button('+ Add section',()=>add(''),'wide'));
  panel.append(button('Insert from my clauses',()=>clausesDialog(true),'wide'));
  for(const clause of template.options){
    if(!draft.sections.some(s=>s.text===clause))panel.append(button('+ '+clause,()=>add(clause),'clause'));
  }
  panel.append(input('Additional notes (optional)',draft.notes,v=>draft.notes=v,{multi:true}),
    input('Signature names or roles',draft.signature,v=>draft.signature=v,{multi:true,max:500}),
    row(button('Fill details',()=>show('Fill details')),button('Review document',()=>show('Review'),'primary')));
}
function textField(label,value,multi=false,max=4000){
  const wrap=node('label',label),control=node(multi?'textarea':'input');
  control.value=value;control.maxLength=max;control.autocomplete='off';
  if(multi)control.rows=8;
  wrap.append(control);return {wrap,control};
}
function uploadTemplate(existing=null){
  const title=textField('Template name',existing?.title||''),group=textField('Category',existing?.group||'Business'),summary=textField('Short description',existing?.summary||''),body=textField('Document text. Use [Field name] for details users fill in.',existing?.blocks?.join('\n')||'',true,20000);
  const file=node('input');file.type='file';file.accept='.docx,.doc,.txt,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const pick=node('label','Import a DOCX, DOC or TXT file (2 MB maximum)');pick.append(file);
  file.onchange=async()=>{
    const chosen=file.files?.[0];if(!chosen)return;
    try{
      if(chosen.size>2*1024*1024)throw Error('Choose a file smaller than 2 MB.');
      const bytes=new Uint8Array(await chosen.arrayBuffer());
      let text;
      if(/\.docx?$/i.test(chosen.name)){
        const {readWord}=await import('../convert/word.js');text=readWord(bytes);
      }else text=new TextDecoder().decode(bytes);
      body.control.value=text.slice(0,20000);
      if(!title.control.value)title.control.value=chosen.name.replace(/\.[^.]+$/,'');
    }catch(e){tell('Could not read that file. '+e.message)}
  };
  const save=button('Save template',async()=>{
    const name=title.control.value.trim(),blocks=body.control.value.split(/\n+/).map(s=>s.trim()).filter(Boolean).slice(0,50);
    if(!name||!blocks.length)return tell('Add a template name and at least one text section.');
    const t={id:existing?.id||'custom-'+crypto.randomUUID(),title:name,group:group.control.value.trim()||'My templates',summary:summary.control.value.trim()||'Custom template stored on this device.',type:'Custom',blocks,fields:[...new Set([...blocks.join('\n').matchAll(/\[([^\[\]\n]+)\]/g)].map(m=>m[1]))],signing:'',options:[],custom:true};
    try{await storeRecord('put',t,'templates');customTemplates=customTemplates.filter(x=>x.id!==t.id);customTemplates.push(t);const pos=catalog.findIndex(x=>x.id===t.id);if(pos<0)catalog.push(t);else catalog[pos]=t;if(![...$('category').options].some(o=>o.value===t.group))$('category').add(new Option(t.group,t.group));$('modal').close();tab='My templates';$('query').value='';$('category').value='';gallery();tell('Template saved on this device.')}
    catch{tell('Could not save the template. Browser storage may be full.')}
  },'primary wide');
  dialog('Create a template',node('p','Create one from scratch or upload a Word/text document. Bracketed labels such as [Client name] become fillable fields. Saved template text stays in this browser.','muted'),title.wrap,group.wrap,summary.wrap,pick,body.wrap,save);
}
async function saveClause(text){
  if(!text.trim())return tell('Add text to this section before saving it as a clause.');
  const name=prompt('Name this reusable clause:');if(!name?.trim())return;
  try{await storeRecord('put',{id:'clause-'+crypto.randomUUID(),title:name.trim(),text:text.trim()},'clauses');tell('Clause saved on this device.')}
  catch{tell('Could not save the clause. Browser storage may be full.')}
}
async function clausesDialog(insert=false){
  try{
    const clauses=await storeRecord('getAll',undefined,'clauses'),list=node('div');
    if(!clauses.length)list.append(node('p','No saved clauses yet. Use “Save as clause” beside a section to add one.'));
    for(const c of clauses){
      const item=node('div',undefined,'draft');item.append(node('strong',c.title),node('p',c.text));
      const actions=[button(insert?'Insert clause':'Use in this document',()=>{
        if(!draft)return;
        if(draft.sections.length>=50)return tell('Use up to 50 sections.');
        draft.sections.push({text:c.text,bold:false,align:'left'});dirty=true;$('modal').close();show('Edit');
      },'primary')];
      actions.push(button('Delete',async()=>{if(confirm('Delete this saved clause?')){await storeRecord('delete',c.id,'clauses');clausesDialog(insert)}}));
      item.append(row(...actions));list.append(item);
    }
    dialog('My clauses',node('p','Reusable text is stored in this browser and can be inserted into any template.','muted'),list);
  }catch{tell('Could not open the clause library.')}
}
async function brandDialog(){
  let brand={id:'profile',name:'',contact:'',logo:''};
  try{brand={...brand,...((await storeRecord('getAll',undefined,'brand')).find(x=>x.id==='profile')||{})}}catch{}
  const name=textField('Company or organization name',brand.name),contact=textField('Address, phone, email or website',brand.contact,true,500);
  const file=node('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';
  const pick=node('label','Logo (PNG, JPEG or WebP, up to 2 MB)');pick.append(file);
  let logo=brand.logo;
  file.onchange=async()=>{
    const chosen=file.files?.[0];if(!chosen)return;
    if(chosen.size>2*1024*1024||!/^image\/(png|jpeg|webp)$/.test(chosen.type))return tell('Choose a PNG, JPEG or WebP image under 2 MB.');
    try{
      const image=await createImageBitmap(chosen);const scale=Math.min(1,800/image.width,300/image.height),canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);image.close();logo=canvas.toDataURL('image/png');tell('Logo ready to save.');
    }catch{tell('Could not read this logo image.')}
  };
  const clear=button('Remove current logo',()=>{logo='';tell('Logo will be removed when you save.');});
  const save=button('Save brand profile',async()=>{
    try{await storeRecord('put',{id:'profile',name:name.control.value.trim(),contact:contact.control.value.trim(),logo},'brand');$('modal').close();tell('Brand profile saved on this device.')}
    catch{tell('Could not save the brand profile. Browser storage may be full.')}
  },'primary wide');
  dialog('Company branding',node('p','Your name, contact details and logo are saved in this browser and added to generated PDFs.','muted'),name.wrap,contact.wrap,pick,clear,save);
}
$('createTemplate').onclick=uploadTemplate;$('brandProfile').onclick=brandDialog;
$('zoom').onclick=()=>{
  const wrap=node('div',undefined,'enlarged');
  try{wrap.append(...layout(draft).map((lines,i)=>paper(lines,i)));dialog('Document preview',wrap)}
  catch(e){tell(e.message)}
};
function download(blob,name){
  const a=node('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
async function review(panel){
  const rev=revision;
  panel.append(node('h2','Review your document'));
  const error=check(draft);
  if(error){
    panel.append(node('p',error,'note'),row(button('Fill details',()=>show('Fill details'),'primary'),button('Edit wording',()=>show('Edit'))));
    return;
  }
  const status=node('p','Preparing PDF…');status.setAttribute('role','status');panel.append(status);
  try{
    const pages=layout(draft);
    const profile=(await storeRecord('getAll',undefined,'brand')).find(x=>x.id==='profile')||{};
    const blob=await exportPdf(pages,profile);
    if(revision!==rev)return;
    const name=draft.title.trim().replace(/[^\p{L}\p{N} _-]/gu,'').slice(0,90)||'Document';
    pdfUrl=URL.createObjectURL(blob);
    const link=node('a','Download PDF','primary wide');link.href=pdfUrl;link.download=name+'.pdf';
    status.textContent='Your PDF is ready. Check all pages before using it.';
    panel.append(link,button('Download editable Word file',()=>download(exportWord(draft,profile),name+'.docx'),'wide'),
      node('p','Word exports preserve the text. Layout and pagination can differ.','muted'),
      node('p',warning,'note'),node('h3','Continue to execution preview'),
      node('p','Opens a separate NOX tab with this PDF. Stamping is simulated. Sandbox signing may send a test invitation after confirmation.','muted'));
    const consent=node('label','', 'consent');
    const agreed=node('input');agreed.type='checkbox';
    consent.append(agreed,'I reviewed the PDF and want to open it in the preview workspace.');
    panel.append(consent);
    const choices=[];
    for(const [key,label] of [['stamp','E-Stamp preview'],['sign','E-Sign sandbox'],['both','E-Stamp + E-Sign preview']]){
      const b=button(label+' ↗',()=>sendPdf(blob,name+'.pdf',key),'wide');
      b.disabled=true;choices.push(b);panel.append(b);
    }
    agreed.onchange=()=>choices.forEach(b=>b.disabled=!agreed.checked);
  }catch(e){status.textContent='Unable to prepare the PDF. '+e.message}
}
refreshTemplates();
if(location.hash==='#drafts')listDrafts();

