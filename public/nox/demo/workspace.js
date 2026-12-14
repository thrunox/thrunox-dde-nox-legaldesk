import {agreementBlocks, freezeRevision, issues, library, optionalClauses, sections, template} from './model.js';
import {applySuggestion, prompts, reply} from './assistant.js';
import {agreementPages, exportPdf, inspectPdf, renderPdfPage, sampleAgreementFile} from './document.js';
const version=new URL(import.meta.url).search;
const {stamping}=await import('./stamp.js'+version);
const {signing}=await import('./signing.js'+version);
import {LIMITS} from '../pdf-local.js';
import {button, h} from './dom.js';

const el = id=>document.getElementById(id);
const views=['entry','templates','editor','workflow'];
const urls=new Set();
const mobile=matchMedia('(max-width: 1023px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const heading=id=>el(id).querySelector('h1');
const names={create:'Service Agreement',upload:'Document Execution Workspace'};
let mode, draft, upload, revision, ordinal=0, epoch=0, processing;
let page=0, zoom=1, canvases=[], draw=0, frame, waiting;
let chatEpoch=0;

function download(blob,name) {
  const url=URL.createObjectURL(blob);
  urls.add(url);
  const link=h('a',{href:url,download:name});
  document.body.append(link);link.click();link.remove();
  window.setTimeout(()=>{URL.revokeObjectURL(url);urls.delete(url);},15_000);
  el('doc-status').textContent='Download started.';
}
const workflowUI={root:el('workflow-card'),steps:el('workflow-steps'),headline:el('workflow-title'),
  documentLine:el('workflow-document'),download};
const sign=signing(workflowUI);
const combined=signing(workflowUI);
const stamp=stamping(workflowUI);
function execute(kind){
  show('workflow');
  if(kind==='sign')sign.open(revision);
  else stamp.open(revision,kind==='both'?artifact=>combined.open(revision,artifact):undefined);
}

function show(view,focus=true) {
  views.forEach(id=>{el(id).hidden=id!==view;});
  if (focus) heading(view).focus();
  window.scrollTo({top:0});
}
function pane(name,focus=false) {
  el('editor-grid').dataset.pane=name;
  document.querySelectorAll('[data-pane]:is(button)').forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.pane===name)));
  if (focus && mobile.matches) document.querySelector('button[data-pane="'+name+'"]')?.focus();
  if (name==='preview') void displayPage();
}
for(const tab of document.querySelectorAll('button[data-pane]')) tab.addEventListener('click',()=>pane(tab.dataset.pane));

function status(message, error=false) {
  const node=el('validation');
  node.hidden=!message;
  node.textContent=message;
  node.classList.toggle('validation',error);
}
function invalidate() {
  epoch++;
  const hadOrder=Boolean(revision);
  revision=undefined;
  stamp.reset();sign.reset();combined.reset();
  el('doc-status').textContent=hadOrder
    ? 'Document updated. Review the new revision before continuing.'
    : mode==='upload' ? 'Review your PDF, then choose an execution option.' : 'Draft in this tab';
  status('');
}
function clearUpload() {
  const previous=upload;
  upload=undefined;
  previous?.doc.loadingTask.destroy().catch(()=>{});
  el('uploaded-file').hidden=true;
  el('editor').classList.remove('ld-loaded');
  for (const id of ['upload-name','upload-meta','ld-pages','ld-signature','ld-encryption','ld-hash']) el(id).textContent='—';
  el('browse-file').textContent='Browse files';
  el('pick-file').value='';
  el('upload-status').textContent='';
  page=0;
}
function resetChat() {
  chatEpoch++;
  clearTimeout(waiting);
  waiting=undefined;
  el('chat').replaceChildren();
  el('chat-input').value='';
  message('assistant','I can guide you through the agreement, explain clauses, or review missing details. Use sample documents only.');
}
function resetWork() {
  invalidate();
  clearUpload();
  cancelAnimationFrame(frame);
  draw++;
  ordinal=0; draft=undefined;mode=undefined;processing=undefined;page=0;zoom=1;canvases=[];
  el('page-view').replaceChildren();el('full-page').replaceChildren();
  el('form-sections').replaceChildren();el('agreement-text').replaceChildren();
  urls.forEach(url=>URL.revokeObjectURL(url));urls.clear();
  resetChat();
}
function start(kind) {
  resetWork();
  if (kind==='create') {show('templates');return;}
  if (kind==='upload') openEditor(kind);
  else show('entry');
}
function openEditor(kind) {
  mode=kind;
  el('editor').classList.toggle('ld-upload',kind==='upload');
  el('ld-summary').hidden=kind!=='upload';
  el('ld-paper-size').hidden=kind==='upload';
  if (el('assistant-body').hidden !== (kind==='upload' && !mobile.matches)) el('assistant-toggle').click();
  el('ld-steps').hidden=kind!=='upload';
  el('ld-execution').hidden=false;
  el('review').hidden=kind==='upload';
  el('editor-title').textContent=names[kind];
  el('doc-status').textContent=kind==='upload'?'Review your PDF, then choose an execution option.':'Draft in this tab';
  el('create-controls').hidden=kind!=='create';
  el('upload-controls').hidden=kind!=='upload';
  el('download-draft').textContent=kind==='upload'?'Download original':'Download draft';
  el('transcript').hidden=kind==='upload';
  page=0;
  if(kind==='create') {
    draft=template.initial();
    renderForm();
    update();
  }
  pane('details');
  show('editor');
  refreshActions();
  void displayPage();
}

const templateIcons={
  document:'M7 3h7l4 4v14H7zM14 3v5h4M10 12h5m-5 4h5',
  lock:'M6 10h12v10H6zM8 10V7a4 4 0 1 1 8 0v3m-4 4v2',
  home:'M3 10l9-7 9 7v10h-6v-6H9v6H3z',
  person:'M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 21v-2a7 7 0 0 1 14 0v2',
  box:'M3 6l9-3 9 3v12l-9 3-9-3zM3 6l9 4 9-4m-9 4v11',
  people:'M9 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM2 21v-2a7 7 0 0 1 14 0v2M17 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v2',
};
function icon(name) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const path=document.createElementNS(svg.namespaceURI,'path');
  for(const [key,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linejoin':'round','aria-hidden':'true'})) svg.setAttribute(key,value);
  path.setAttribute('d',templateIcons[name]);svg.append(path);
  return h('span',{class:'template-icon'},svg);
}
function templatePreview(item) {
  el('template-preview-title').textContent=item.title;
  const content=el('template-preview');
  content.replaceChildren(h('p',{},item.summary),h('p',{},item.use));
  if(item.available) content.append(h('ol',{},sections.map(group=>h('li',{},group.title))));
  else content.append(h('p',{},'Template preview only. Document creation for this template is upcoming.'));
  el('template-preview-create').hidden=!item.available;
  el('template-dialog').showModal();
}
el('template-grid').replaceChildren(...library.map(item=>{
  const create=button('Create document',()=>openEditor('create'),'btn primary');
  create.disabled=!item.available;
  return h('article',{class:'template-card'},
    h('div',{class:'template-top'},icon(item.icon),h('span',{class:'tag'},item.available?'Available':'Upcoming')),
    h('span',{class:'template-category'},item.category),h('h2',{},item.title),h('p',{},item.summary),h('p',{},item.use),
    h('div',{class:'actions'},button('Preview template',()=>templatePreview(item)),create));
}));
el('template-preview-create').addEventListener('click',()=>{el('template-dialog').close();openEditor('create');});
el('library-back').addEventListener('click',()=>start());
document.querySelectorAll('[data-start]').forEach(control=>control.addEventListener('click',()=>start(control.dataset.start)));

function field(item) {
  const id='field-'+item.id;
  const attrs={id,name:item.id,required:item.required};
  let control;
  if (item.type==='select') {
    control=h('select',attrs,h('option',{value:''},'Choose…'),item.options.map(option=>h('option',{value:option},option)));
  } else if (item.type==='textarea') {
    control=h('textarea',{...attrs,rows:3,maxlength:1200});
  } else {
    control=h('input',{...attrs,type:item.type,maxlength:item.type==='text'?160:undefined,min:item.type==='number'?0:undefined,
      max:item.id==='amount'?100000000:item.id==='advance'?100:undefined,step:item.type==='number'?'0.01':undefined});
  }
  control.value=draft.values[item.id] ?? '';
  control.addEventListener('input',()=>{
    draft.values[item.id]=control.value;
    invalidate();
    update();
  });
  return h('div',{class:'field-row'},h('label',{for:id},item.label,item.required?h('small',{},'Required'):undefined),control);
}

function clauses() {
  return Object.entries(optionalClauses).map(([id,clause])=>{
    const present=Object.hasOwn(draft.clauses,id);
    const toggle=h('input',{type:'checkbox',id:'clause-toggle-'+id,checked:present});
    const label=h('label',{class:'checkbox',for:toggle.id},toggle,clause.label);
    const area=h('textarea',{id:'field-'+id,rows:3,maxlength:1200});
    area.value=draft.clauses[id] ?? '';
    const editor=h('label',{class:'field-row',for:area.id,hidden:!present},h('span',{},clause.label+' text'),area);
    toggle.addEventListener('change',()=>{
      if (toggle.checked) {draft.clauses[id]=area.value || clause.text;area.value=draft.clauses[id];}
      else delete draft.clauses[id];
      editor.hidden=!toggle.checked;
      invalidate();update();
      if(toggle.checked) area.focus();
    });
    area.addEventListener('input',()=>{draft.clauses[id]=area.value;invalidate();update();});
    return h('div',{},label,editor);
  });
}

function renderForm(openId='basic') {
  el('form-sections').replaceChildren(...sections.map(group=>{
    const elements=group.fields.map(field);
    if (group.id==='legal') elements.push(h('h3',{},'Optional clauses'),...clauses());
    const details=h('details',{id:'section-'+group.id,class:'form-section',open:group.id===openId},
      h('summary',{},group.title),h('div',{class:'field-wrap'},elements));
    details.addEventListener('toggle',()=>{
      if(details.open) for(const other of el('form-sections').querySelectorAll('details[open]')) if(other!==details) other.open=false;
    });
    return details;
  }));
}
function navigateSection(id, fieldId) {
  pane('details');
  const details=el('section-'+id);
  if (!details) return;
  details.open=true;
  (el('field-'+fieldId) || details.querySelector('summary')).focus();
  details.scrollIntoView({block:'nearest'});
}
el('load-sample').addEventListener('click',()=>{
  if (draft && JSON.stringify(draft)!==JSON.stringify(template.initial()) && !window.confirm('Replace the current draft with the fictional sample?')) return;
  draft=template.initial(true);
  page=0;invalidate();renderForm();update();
});
function update() {
  el('required-progress').textContent=issues(draft).length ? issues(draft).length+' fields to review' : 'Required details complete';
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
    if (!draft || mode!=='create') return;
    canvases=agreementPages(draft);
    el('agreement-text').replaceChildren(...agreementBlocks(draft).map(([kind,value])=>h(kind==='heading'?'h3':'p',{},kind==='signature'
      ? value.map(party=>party.filter(Boolean).join(' · ')).join('\n') : value)));
    void displayPage();
  });
  refreshActions();
}
function refreshActions() {
  const ready=mode==='create' || Boolean(upload);
  el('review').disabled=Boolean(processing) || !ready || (mode==='create' && issues(draft).length>0);
  const blocked=el('review').disabled||Boolean(upload?.signed);
  for(const id of ['ld-stamp','ld-sign','ld-both'])el(id).disabled=blocked;
  el('ld-hint').textContent=processing?'Checking the document…':upload?.signed?'Signature markers found. Use an unsigned sample PDF.':
    blocked?(mode==='upload'?'Choose a PDF or use the sample above.':'Complete the required agreement details first.'):
    'Local preview only. No invitations will be sent or credits used.';
  el('download-draft').hidden=mode==='upload' && !upload;
  el('download-draft').disabled=processing || !ready;
  for(const id of ['browse-file','sample-file','remove-file','load-sample']) el(id).disabled=processing;
}
function filename() {
  if (mode==='upload') return upload.file.name;
  const title=draft.values.title.trim().replace(/\.pdf$/i,'').replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').slice(0,100);
  return (title || 'Service Agreement')+'.pdf';
}
async function chooseFile(file, sample=false) {
  if ((!file && !sample) || processing) return;
  clearUpload();
  invalidate();
  void displayPage();
  el('upload-status').textContent='Checking PDF…';
  el('upload-status').classList.remove('error');
  const version=epoch;
  const operation=Symbol();
  processing=operation;refreshActions();
  try {
    const checked=await inspectPdf(sample ? await sampleAgreementFile(template.initial(true)) : file);
    if (epoch!==version) {await checked.doc.loadingTask.destroy();return;}
    clearUpload();
    upload=checked;
    el('editor').classList.add('ld-loaded');
    el('ld-signature').textContent=upload.signed ? 'Detected' : 'None detected';
    el('ld-encryption').textContent='Unencrypted';
    el('ld-pages').textContent=String(upload.doc.numPages);
    el('ld-hash').textContent='Calculating…';
    void checked.file.arrayBuffer().then(data=>crypto.subtle.digest('SHA-256',data)).then(hash=>{
      if(upload===checked) el('ld-hash').textContent=Array.from(new Uint8Array(hash), b=>b.toString(16).padStart(2,'0')).join('');
    }).catch(()=>{if(upload===checked) el('ld-hash').textContent='Unavailable';});
    invalidate();
    el('uploaded-file').hidden=false;
    el('browse-file').textContent='Replace PDF';
    el('upload-name').textContent=upload.file.name;
    el('upload-meta').textContent=`${Math.max(1,Math.round(upload.file.size/1024))} KB`;
    el('upload-status').textContent=upload.signed ? 'Existing signature markers detected. Signed PDFs require review.' : 'PDF validated for preview.';
    pane('preview',true);
  } catch(error) {
    if(epoch===version) {el('upload-status').textContent=error.message;el('upload-status').classList.add('error');}
  } finally {
    if (processing===operation) {processing=undefined;refreshActions();}
  }
}
el('upload-limits').textContent=`One PDF · up to ${LIMITS.maxFileBytes/1_000_000} MB and ${LIMITS.maxPages} pages`;
el('browse-file').addEventListener('click',()=>el('pick-file').click());
el('pick-file').addEventListener('change',()=>{const file=el('pick-file').files[0];el('pick-file').value='';void chooseFile(file);});
el('sample-file').addEventListener('click',()=>chooseFile(undefined,true));
el('remove-file').addEventListener('click',()=>{clearUpload();invalidate();refreshActions();void displayPage();el('browse-file').focus();});
for (const event of ['dragover','dragleave','drop']) el('dropzone').addEventListener(event,e=>{
  e.preventDefault();
  el('dropzone').classList.toggle('active',event==='dragover');
  if(event==='drop' && e.dataTransfer.files.length===1) void chooseFile(e.dataTransfer.files[0]);
  else if(event==='drop' && e.dataTransfer.files.length>1 && !processing) {
    clearUpload(); invalidate(); refreshActions(); void displayPage();
    el('upload-status').textContent='Choose one PDF at a time.';
    el('upload-status').classList.add('error');
  }
});

async function displayPage() {
  const version=++draw;
  const count=mode==='create'?canvases.length:upload?.doc.numPages || 0;
  page=Math.max(0,Math.min(page,count-1));
  el('page-indicator').textContent=el('full-page-indicator').textContent=count?'Page '+(page+1)+' of '+count:'No PDF loaded';
  for(const id of ['prev-page','full-prev']) el(id).disabled=page===0;
  for(const id of ['next-page','full-next']) el(id).disabled=page>=count-1;
  el('fullscreen').disabled=!count;
  el('preview-empty').hidden=Boolean(count);
  el('page-view').dataset.zoom=zoom;
  el('zoom-in').disabled=!count || zoom===4;el('zoom-out').disabled=!count || zoom===1;el('fit').disabled=!count;
  if(!count) {el('page-view').replaceChildren();return;}
  try {
    const canvas=mode==='create'?canvases[page]:await renderPdfPage(upload.doc,page);
    if(version!==draw) return;
    el('page-view').replaceChildren(canvas);
    if (el('fullscreen-dialog').open) {
      const copy=document.createElement('canvas');copy.width=canvas.width;copy.height=canvas.height;
      copy.getContext('2d').drawImage(canvas,0,0);el('full-page').replaceChildren(copy);
    }
  } catch {
    if(version===draw) status('This PDF page could not be displayed. Try a different file.',true);
  }
}
for (const id of ['prev-page','full-prev','next-page','full-next']) el(id).addEventListener('click',()=>{page+=id.includes('prev')?-1:1;void displayPage();});
for (const id of ['zoom-in','zoom-out','fit']) el(id).addEventListener('click',()=>{
  zoom=id==='fit'?1:Math.min(4,Math.max(1,zoom+(id==='zoom-in'?1:-1)));
  el('page-view').dataset.zoom=zoom;
  el('zoom-in').disabled=zoom===4;el('zoom-out').disabled=zoom===1;
});
el('fullscreen').addEventListener('click',()=>{el('fullscreen-dialog').showModal();void displayPage();});
el('fullscreen-dialog').addEventListener('close',()=>el('full-page').replaceChildren());

async function prepare(review,kind) {
  if (processing || (mode==='upload' && (!upload || (review && upload.signed)))) return;
  if (review && revision) {execute(kind);return;}
  const problems=review && mode==='create' ? issues(draft) : [];
  if(problems.length) {
    status('Complete or correct '+problems[0].label+' before finalizing.',true);
    navigateSection(problems[0].section,problems[0].id);return;
  }
  const version=epoch;
  const name=filename();
  const fields=mode==='create' ? {
    name,type:'Service Agreement',jurisdiction:draft.values.jurisdiction,first:draft.values.providerName.trim(),
    second:draft.values.clientName.trim(),amount:draft.values.amount,currency:draft.values.currency,signed:'no',
  } : {name,signed:upload.signed?'yes':''};
  const operation=Symbol();
  processing=operation;refreshActions();
  status(review?'Finalizing your PDF revision…':'Preparing the PDF download…');
  try {
    const blob=mode==='upload'?upload.file:await exportPdf(agreementPages(draft));
    if(epoch!==version) return;
    if(review) {
      const frozen=await freezeRevision(blob,fields,ordinal+1);
      if(epoch!==version) return;
      revision=frozen;ordinal++;
      el('doc-status').textContent='Finalized revision '+revision.ref;
      execute(kind);
    } else download(blob,name);
    status('');
  } catch {
    if(epoch===version) status('Could not prepare the PDF. Please try again.',true);
  } finally {
    if (processing===operation) {processing=undefined;refreshActions();}
  }
}
el('download-draft').addEventListener('click',()=>prepare(false));
for(const kind of ['stamp','sign','both']){
  el('ld-'+kind).onclick=()=>prepare(true,kind);
}
el('review').onclick=()=>el('ld-stamp').focus();
el('back-editor').addEventListener('click',()=>show('editor'));

function message(role,text,actions=[]) {
  const node=h('div',{class:'chat-message '+role},h('b',{},role==='user'?'You':'NOX Assistant'),h('p',{},text));
  for(const action of actions) {
    if(action.type==='navigate') {
      node.append(button(action.label,()=>{
        if(action.target==='review') el('review').click();
        else if(action.target==='preview') pane('preview',true);
        else navigateSection(action.target);
      }));
      continue;
    }
    const result=h('p',{role:'status'});
    const apply=button(action.label,()=>{
      if(applySuggestion(draft,action)) {
        invalidate();renderForm(action.type==='clause'?'legal':'commercial');update();
        result.textContent='Applied to your draft.';
      } else result.textContent='The draft has changed. Ask for a fresh suggestion.';
      apply.disabled=true;reject.disabled=true;
    },'btn primary');
    const reject=button('Dismiss suggestion',()=>{
      result.textContent='Suggestion dismissed.';apply.disabled=true;reject.disabled=true;
    });
    node.append(h('div',{class:'suggestion'},h('p',{},action.proposed),h('div',{class:'actions'},apply,reject),result));
  }
  el('chat').append(node);
  el('chat').scrollTop=el('chat').scrollHeight;
  return node;
}
function ask(value) {
  const question=value.trim();
  if(!question || waiting) return;
  message('user',question);
  const indicator=message('assistant','Reviewing the current draft…');
  indicator.classList.add('typing');
  const currentChat=chatEpoch;
  waiting=setTimeout(()=>{
    waiting=undefined;
    if(chatEpoch!==currentChat) return;
    indicator.remove();
    const response=reply(question,{draft,source:mode});
    message('assistant',response.text,response.actions);
  },reduced.matches?0:180);
}
el('prompts').replaceChildren(...prompts.map(text=>button(text,()=>ask(text))));
el('chat-form').addEventListener('submit',event=>{event.preventDefault();ask(el('chat-input').value);el('chat-form').reset();});
el('reset-chat').addEventListener('click',resetChat);
el('assistant-toggle').addEventListener('click',()=>{
  const open=el('assistant-body').hidden;
  el('assistant-body').hidden=!open;
  el('assistant-toggle').textContent=open?'Collapse':'Expand';
  el('assistant-toggle').setAttribute('aria-expanded',String(open));
});
document.querySelectorAll('[data-close]').forEach(control=>control.addEventListener('click',()=>el(control.dataset.close).close()));
el('reset').addEventListener('click',()=>el('reset-dialog').showModal());
el('confirm-reset').addEventListener('click',()=>{el('reset-dialog').close();history.replaceState(null,'',location.pathname);start();});
const flow=new URLSearchParams(location.search).get('flow');
if(['stamp','sign','both'].includes(flow)){
  const choice=el('ld-'+flow);
  choice.classList.add('recommended');
  names.upload=({sign:'Preview eSign',stamp:'Preview eStamp',both:'Preview eStamp + eSign'})[flow];
}
const requested=new URLSearchParams(location.search).get('mode');
start(['create','upload'].includes(requested)?requested:undefined);
