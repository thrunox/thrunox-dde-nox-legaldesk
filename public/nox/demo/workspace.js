import {agreementBlocks, freezeRevision, issues, library, optionalClauses, sections, template} from './model.js';
import {applySuggestion, prompts, reply} from './assistant.js';
import {LIMITS} from '../pdf-limits.js';
import {button,h} from './dom.js';
import {localDraft} from './draft.js';
import {receivePdf} from '../handoff.js';

const version=new URL(import.meta.url).search;
const {paths}=await import('./journey.js'+version);
const el=id=>document.getElementById(id);
let reader, pdfReady, executionReady, stamp, sign, combined, stampedSigning;

// The upload screen and guide do not need PDF.js or the signing SDK to start.
function pdfTools(){
  return pdfReady??=Promise.all([import('./document.js'),import('./reader.js'+version)])
    .then(([pdf,{createReader}])=>{
      reader=createReader(el);
      return pdf;
    }).catch(()=>{
      pdfReady=null;
      throw new Error('Could not load the PDF viewer. Check your connection and try again.');
    });
}
function executionTools(){
  return executionReady??=Promise.all([pdfTools(),import('./stamp.js'+version),import('./signing.js'+version)])
    .then(([,stamps,signatures])=>{
      Object.assign(workflowUI,{reader,stampSummaryButton:stamps.stampSummaryButton});
      sign=signatures.signing(workflowUI);
      combined=signatures.signing(workflowUI);
      stampedSigning=signatures.signing(workflowUI);
      stamp=stamps.stamping(workflowUI);
    }).catch(error=>{executionReady=null;throw error});
}
const views=['entry','templates','editor','workflow'];
const urls=new Set();
const mobile=matchMedia('(max-width: 1023px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const heading=id=>el(id).querySelector('h1');
const names={create:'Service Agreement',upload:'Stamp & sign a PDF'};
let mode, draft, upload, revision, ordinal=0, epoch=0, processing;
let canvases=[],frame,waiting,dirty=false;
const docName=el('document-name');
window.addEventListener('beforeunload',event=>{
  if(dirty){event.preventDefault();event.returnValue=true;}
});
docName.oninput=()=>{invalidate();refreshActions()};
let chatEpoch=0;

function download(blob,name) {
  const url=URL.createObjectURL(blob);
  urls.add(url);
  const link=h('a',{href:url,download:name});
  document.body.append(link);link.click();link.remove();
  window.setTimeout(()=>{URL.revokeObjectURL(url);urls.delete(url);},15_000);
  el('doc-status').textContent='Download started.';
}
function journey(stage){
  const labels=['Stamp details','Stamp review','Recipients','Placement','Review','Signing','Result'];
  const steps=el('workflow-steps');
  steps.setAttribute('aria-label','eStamp and eSign progress');
  steps.replaceChildren(...labels.map((label,i)=>h('li',{
    'aria-current':i===stage?'step':undefined,class:i<stage?'complete':''
  },h('span',{},String(i+1)),label)));
}
function signAnother(){
  if(!confirm('Start with an empty workspace? Save any downloads and request references you need first.'))return;
  start('upload');
  selectFlow('sign');
  el('workflow-card').replaceChildren();
  el('browse-file').focus();
}
function stampAndSign(stampChoice,back){
  stampedSigning.open(revision,undefined,{...stampChoice,back});
}
function openSignOnly(){
  sign.open(revision,undefined,{back:()=>show('editor'),localPreview:()=>sign.open(revision)});
}
const workflowUI={stampAndSign,signAnother,journey,root:el('workflow-card'),steps:el('workflow-steps'),headline:el('workflow-title'),
  documentLine:el('workflow-document'),download};
let linkedStamp;
function execute(kind){
  if(!Object.hasOwn(paths,kind))return;
  dirty=true;
  show('workflow');
  if(paths[kind].signer&&!paths[kind].stamp)openSignOnly();
  else if(kind==='both' && linkedStamp?.quote.revision===revision)combined.open(revision,linkedStamp);
  else stamp.open(revision,kind==='both'?artifact=>{
    linkedStamp=artifact;
    combined.open(revision,artifact);
  }:undefined);
}

function show(view,focus=true) {
  reader?.restore();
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
  dirty=true;
  const hadOrder=Boolean(revision);
  revision=undefined;
  linkedStamp=undefined;stamp?.reset();sign?.reset();combined?.reset();stampedSigning?.reset();
  el('doc-status').textContent=hadOrder
    ? 'Document updated. Review the new revision before continuing.'
    : mode==='upload' ? 'Review your PDF, then choose eStamp, eSign or both.' : 'Draft in this tab';
  status('');
}
function clearUpload() {
  reader?.clear();
  const previous=upload;
  upload=undefined;
  previous?.doc.loadingTask.destroy().catch(()=>{});
  el('quick-meta').textContent='PDF only';
  el('uploaded-file').hidden=el('rename').hidden=true;docName.value='';
  el('editor').classList.remove('ld-loaded');
  for (const id of ['upload-name','upload-meta','ld-pages','ld-signature','ld-encryption','ld-hash']) el(id).textContent='—';
  el('browse-file').textContent='Browse files';
  el('pick-file').value='';
  el('upload-status').textContent='';
  dirty=false;
}
function resetChat() {
  chatEpoch++;
  clearTimeout(waiting);
  waiting=undefined;
  el('chat').replaceChildren();
  message('assistant','I can guide you through the agreement, explain clauses, or review missing details. Use sample documents only.');
}
function resetWork() {
  invalidate();
  clearUpload();
  cancelAnimationFrame(frame);

  ordinal=0; draft=undefined;mode=undefined;processing=undefined;canvases=[];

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
  if(kind==='upload')el('editor-grid').insertBefore(el('ld-execution'),el('editor-grid').querySelector('.assistant'));
  else el('editor').append(el('ld-execution'));
  el('ld-paper-size').hidden=kind==='upload';
  el('editor-grid').querySelector('.assistant').hidden=kind==='upload';
  document.querySelector('button[data-pane="assistant"]').hidden=kind==='upload';
  if(kind==='create'&&el('assistant-body').hidden)el('assistant-toggle').click();
  el('ld-steps').hidden=kind!=='upload';
  el('ld-execution').hidden=false;
  el('review').hidden=kind==='upload';
  el('editor-title').textContent=names[kind];
  el('doc-status').textContent=kind==='upload'?'Review your PDF, then choose eStamp, eSign or both.':'Draft in this tab';
  el('create-controls').hidden=kind!=='create';
  el('upload-controls').hidden=kind!=='upload';
  el('download-draft').textContent=kind==='upload'?'Download original':'Download draft';
  el('transcript').hidden=kind==='upload';
  el('use-template').hidden=kind!=='upload';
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
  invalidate();renderForm();update();
});
function update() {
  el('required-progress').textContent=issues(draft).length ? issues(draft).length+' fields to review' : 'Required details complete';
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(async()=>{
    const current=epoch;
    let pdf;
    try{pdf=await pdfTools()}catch(error){if(current===epoch)status(error.message,true);return}
    if(current!==epoch)return;
    if (!draft || mode!=='create') return;
    canvases=pdf.agreementPages(draft);
    el('agreement-text').replaceChildren(...agreementBlocks(draft).map(([kind,value])=>h(kind==='heading'?'h3':'p',{},kind==='signature'
      ? value.map(party=>party.filter(Boolean).join(' · ')).join('\n') : value)));
    void displayPage();
  });
  refreshActions();
}
function refreshActions() {
  const invalidName=upload&&!cleanName(docName.value);
  docName.disabled=Boolean(processing);
  docName.setCustomValidity(invalidName?'Enter a document name.':'');
  const ready=mode==='create' || Boolean(upload);
  el('review').disabled=Boolean(processing) || !ready || (mode==='create' && issues(draft).length>0);
  const blocked=el('review').disabled||Boolean(upload?.signed)||Boolean(invalidName);
  el('save-local').hidden=!ready;
  el('save-local').disabled=Boolean(processing)||Boolean(invalidName);
  el('mobile-continue').hidden=mode!=='upload'||!upload;
  el('mobile-continue').disabled=blocked;
  el('mobile-continue').textContent=selected?el('continue-flow').textContent:'Choose execution ↓';
  el('continue-flow').disabled=blocked||!selected;
  el('continue-flow').hidden=mode==='upload'&&!upload;
  for(const id of ['ld-stamp','ld-sign','ld-both'])el(id).disabled=blocked;
  el('ld-hint').textContent=processing?'Checking the document…':upload?.signed?'Signature markers found. Use an unsigned sample PDF.':
    invalidName?'Enter a document name before continuing.':blocked?(mode==='upload'?'Choose a PDF or try the sample to unlock these options.':'Complete the required agreement details first.'):
    !selected?'Choose an option above.':selected==='sign'?(upload?.file.size>15000000?'Local preview available. Leegality accepts up to 15 MB.':'One email signer and Virtual Sign. A local simulation is also available.'):selected==='both'?'Compare an existing sandbox series, then add one email signer. A local preview is also available.':'Check Leegality stock or preview sample details. No stamp is issued.';
  el('download-draft').hidden=mode==='upload' && !upload;
  el('download-draft').disabled=Boolean(processing)||!ready||Boolean(invalidName);
  for(const id of ['browse-file','sample-file','remove-file','load-sample']) el(id).disabled=processing;
}
function cleanName(value){
  return value.trim().replace(/\.pdf$/i,'').replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').trim();
}
function filename() {
  if (mode==='upload') return cleanName(docName.value)+'.pdf';
  const title=draft.values.title.trim().replace(/\.pdf$/i,'').replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').slice(0,100);
  return (title || 'Service Agreement')+'.pdf';
}
async function chooseFile(file, sample=false) {
  if ((!file && !sample) || processing) return;
  if(revision&&!confirm('Replace the PDF and discard the current execution details?'))return;
  el('upload-status').textContent='Checking PDF…';
  el('upload-status').classList.remove('error');
  const version=epoch;
  const operation=Symbol();
  processing=operation;refreshActions();
  try {
    const {inspectPdf,sampleAgreementFile}=await pdfTools();
    if(epoch!==version)return;
    const checked=await inspectPdf(file ?? await sampleAgreementFile(template.initial(true)));
    if (epoch!==version) {await checked.doc.loadingTask.destroy();return;}
    clearUpload();
    upload=checked;
    if(sample)upload.sampleValues=template.initial(true).values;
    docName.value=cleanName(upload.file.name).slice(0,120);
    el('rename').hidden=false;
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
    el('quick-meta').textContent=upload.doc.numPages+' pages · '+el('upload-meta').textContent;
    el('upload-status').textContent=upload.signed ? 'Existing signature markers detected. Signed PDFs require review.' : 'PDF validated for preview.';
    pane('preview',true);
    return true;
  } catch(error) {
    if(epoch===version) {
      if(upload){invalidate();clearUpload();pane('details');void displayPage()}
      el('upload-status').textContent=error.message;el('upload-status').classList.add('error');}
  } finally {
    if (processing===operation) {processing=undefined;refreshActions();}
  }
}
el('upload-limits').textContent=`One PDF · up to ${LIMITS.maxFileBytes/1_000_000} MB and ${LIMITS.maxPages} pages`;
el('browse-file').addEventListener('click',()=>el('pick-file').click());
el('pick-file').addEventListener('change',()=>{const file=el('pick-file').files[0];el('pick-file').value='';void chooseFile(file);});
el('resume-sign').onclick=async()=>{
  if(processing||el('resume-sign').disabled)return;
  const current=epoch;
  el('resume-sign').disabled=true;
  el('resume-sign').textContent='Opening sandbox…';
  let sandbox;
  try{({sandbox}=await import('./sandbox.js'+version))}
  catch{if(current===epoch)status('Could not open sandbox signing. Check your connection and try again.',true);return}
  finally{el('resume-sign').disabled=false;el('resume-sign').textContent='Resume sandbox signing'}
  if(current!==epoch||processing||mode!=='upload')return;
  show('workflow');
  workflowUI.headline.textContent='Resume sandbox signing';
  workflowUI.documentLine.textContent='Existing Leegality request · No new upload';
  workflowUI.steps.replaceChildren();
  workflowUI.root.replaceChildren(sandbox(null,download,()=>show('editor'),null,signAnother));
  workflowUI.headline.focus();
};
el('sample-file').addEventListener('click',()=>chooseFile(undefined,true));
el('remove-file').addEventListener('click',()=>{if(revision&&!confirm('Remove this document and discard execution details?'))return;invalidate();clearUpload();pane('details');refreshActions();void displayPage();el('browse-file').focus();});
for (const event of ['dragover','dragleave','drop']) el('dropzone').addEventListener(event,e=>{
  e.preventDefault();
  el('dropzone').classList.toggle('active',event==='dragover');
  if(event==='drop' && e.dataTransfer.files.length===1) void chooseFile(e.dataTransfer.files[0]);
  else if(event==='drop' && e.dataTransfer.files.length>1 && !processing) {

    el('upload-status').textContent='Choose one PDF at a time.';
    el('upload-status').classList.add('error');
  }
});

function displayPage(){
  reader?.mount(mode==='upload'?upload?.doc:null,mode==='create'?canvases:null);
}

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
  const values=mode==='create'?draft.values:upload?.sampleValues;
  const fields=values ? {
    name,type:'Service Agreement',jurisdiction:values.jurisdiction,first:values.providerName.trim(),
    firstType:values.providerType,firstAddress:values.providerAddress,
    secondType:values.clientType,secondAddress:values.clientAddress,date:values.date,
    second:values.clientName.trim(),amount:values.amount,currency:values.currency,signed:'no',
  } : {name,signed:upload.signed?'yes':''};
  const operation=Symbol();
  processing=operation;refreshActions();
  status(review?'Finalizing your PDF revision…':'Preparing the PDF download…');
  try {
    const pdf=await pdfTools();
    if(epoch!==version)return;
    if(review){
      status('Opening the execution tools…');
      await executionTools();
      if(epoch!==version)return;
    }
    const blob=mode==='upload'?upload.file:await pdf.exportPdf(pdf.agreementPages(draft));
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
  el('ld-'+kind).onclick=()=>selectFlow(kind);
}
function selectFlow(kind){
  if(!Object.hasOwn(paths,kind))kind=undefined;
  if(mode&&selected!==kind)dirty=true;
  selected=kind;
  for(const id of ['stamp','sign','both'])el('ld-'+id).setAttribute('aria-pressed',String(kind===id));
  el('continue-flow').textContent=kind?'Continue to '+paths[kind].title+' →':'Continue →';
  if(mode)refreshActions();
}
el('continue-flow').onclick=()=>{if(selected)void prepare(true,selected)};
el('review').onclick=()=>{el('ld-execution').scrollIntoView({block:'center'});el('ld-stamp').focus()};
el('back-editor').addEventListener('click',()=>show('editor'));

function message(role,text,actions=[]) {
  const node=h('div',{class:'chat-message '+role},h('b',{},role==='user'?'You':'Agreement help'),h('p',{},text));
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
let selected;
selectFlow(['stamp','sign','both'].includes(flow)?flow:null);
const requested=new URLSearchParams(location.search).get('mode');
start(['create','upload'].includes(requested)?requested:undefined);
el('boot').hidden=true;

if(requested==='upload'&&flow==='resume')el('resume-sign').click();
if(requested==='upload')receivePdf(async file=>{
  if(upload||processing||mode!=='upload')return;
  if(await chooseFile(file)&&selected){
    el('upload-status').textContent=file.name+' • Check the pages, then continue. Stamping is simulated. Sandbox invitations require confirmation.';
    el('continue-flow').focus({preventScroll:true});
    el('ld-execution').scrollIntoView({block:'nearest'});
  }
},message=>{el('upload-status').textContent=message});

el('mobile-continue').onclick=()=>{
  if(selected)el('continue-flow').click();
  else {el('ld-execution').scrollIntoView({block:'center'});el('ld-stamp').focus()}
};
const saveSnapshot=localDraft(el,async saved=>{
  if(processing||dirty&&!confirm('Discard unsaved changes and open the device draft?'))return;
  start(saved.mode==='create'?undefined:'upload');
  if(saved.mode==='create'){
    openEditor('create');draft=saved.draft;renderForm();update();
  }else{
    if(!saved.file||!await chooseFile(saved.file,saved.sample===true))return;
    docName.value=saved.name;
  }
  selectFlow(saved.selected);dirty=false;
  el('doc-status').textContent='Device draft restored. Review before continuing.';
});
el('save-local').onclick=async()=>{
  const before=epoch,route=selected;
  if(await saveSnapshot({mode,draft,file:upload?.file,sample:Boolean(upload?.sampleValues),name:docName.value,selected})&&epoch===before&&route===selected){
    dirty=Boolean(revision);
    el('doc-status').textContent='Document saved on this device. Execution steps stay in this tab.';
  }
};
