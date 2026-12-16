// Leegality Web SDK, GitLab tag v8. Keep the vendor file unchanged.
import './leegalityv8.js';
import {h,button} from './dom.js';

const errors={
  stamp:'Enter a valid stamp series and confirm the reservation.',
  stampRejected:'Leegality declined the request. Check the series ID, unused inventory and signer in the sandbox.',
  placement:'Invalid signature coordinates. Review the signature boxes.',
  reference:'Check both the document ID and IRN in the Via API tab.',
  config:'Check the workflow ID, token and admin PIN settings on Render.',
  pin:'Incorrect staging admin PIN.',limited:'Too many PIN attempts. Wait five minutes.',
  session:'Session expired. Unlock again. Check Via API before resending.',
  input:'Check the name, email and unsigned PDF (15 MB maximum).',
  rejected:'Leegality rejected the request. Check the signing method, positions and recipient details.',
  unavailable:'This PDF is not available yet. Refresh the status later.',
  provider:'Could not retrieve the latest result. Try refreshing the status later.'
};

// Returning to review keeps the request. A newly finalized upload, even of
// identical bytes, gets its own request and still requires explicit consent.
const attempts=new WeakMap();
function attemptFor(doc,signer){
  if(!attempts.has(doc))attempts.set(doc,new Map());
  const entries=attempts.get(doc);
  const key=JSON.stringify([signer.name,signer.email,signer.positions,signer.stampSeries]);
  if(!entries.has(key))entries.set(key,crypto.randomUUID());
  return entries.get(key);
}
export function sandbox(doc,download,back,signer,signAnother){
  const attempt=doc?attemptFor(doc,signer):null;
  let currentId=null;
  const root=h('div',{class:'stamp-content sandbox'});
  const note=h('p',{role:'status','aria-live':'polite'});
  const home=button(doc?'Back to review':'Back to local preview',back);
  const field=(label,control)=>h('label',{class:'field-row'},h('span',{},label),control);
  const submit=label=>h('button',{type:'submit',class:'btn primary'},label);
  let busy=false, resumed=null;
  // Only allow the provider's HTTPS origin family in the signing popup.
  function signingUrl(job){
    if(job.status!=='PENDING'||typeof job.signUrl!=='string')return null;
    try{
      const url=new URL(job.signUrl);
      if(url.protocol==='https:'&&!url.port&&!url.username&&!url.password&&
          /(^|\.)leegality\.com$/.test(url.hostname))return url.href;
    }catch{}
    return null;
  }
  function render(title,...nodes){
    note.textContent='';
    root.replaceChildren(h('h2',{tabindex:'-1'},title),
      ...(doc&&!resumed?[h('strong',{},doc.fields.name+' · '+(doc.blob.size/1e6).toFixed(2)+' MB')]:[]),
      ...nodes,note,home);
    root.querySelector('h2').focus();
  }
  async function call(action,values={},signal=AbortSignal.timeout(45000)){
    const body=new FormData();
    body.set('action',action);body.set('digest',doc?.fingerprint||'resume');
    if(attempt)body.set('attempt',attempt);
    if(currentId&&['status','signed','audit'].includes(action))body.set('expectedId',currentId);
    if(resumed && ['status','signed','audit'].includes(action)){
      body.set('resumeId',resumed.id);body.set('irn',resumed.irn);
    }
    for(const [key,value] of Object.entries(values))body.set(key,value);
    return fetch('/api/nox-sign.php',{method:'POST',body,headers:{'X-NOX-Sandbox':'1'},
      redirect:'error',signal});
  }
  async function request(action,values={}){
    if(busy)return;
    busy=true;
    const controls=[...root.querySelectorAll('button,input')];
    controls.forEach(c=>c.disabled=true);
    note.textContent=action==='send'?'Sending once. Keep this tab open…':'Checking…';
    try{
      const response=await call(action,values);
      if(response.ok&&response.headers.get('content-type')?.startsWith('application/pdf')){
        if(!['signed','audit'].includes(action)||!currentId||response.headers.get('X-NOX-Document')!==currentId){
          note.textContent='Document mismatch. Download stopped. Refresh the status.';return;
        }
        const pdf=await response.blob();
        if(!root.isConnected)return;
        const name=doc?doc.fields.name.replace(/\.pdf$/i,''):'NOX';
        download(pdf,name+'-'+action+'-'+currentId+'.pdf');
        note.textContent='Download started.';
        if(action==='signed'&&signer?.positions){
          try{
            const {checkPositions}=await import('./coordinates.js'+new URL(import.meta.url).search);
            note.textContent=await checkPositions(pdf,signer.positions,signer.stampSeries?doc.blob:null);
          }catch{note.textContent='Downloaded. Check signature positions manually in the PDF.'}
        }
        return;
      }
      const result=await response.json();
      if(!root.isConnected)return;
      if(result.error==='session')unlock();
      if(result.error){
        note.textContent=errors[result.error]||'Request blocked. Check the staging configuration.';
        return;
      }
      if(!response.ok||!result.status)throw Error();
      if(currentId&&action==='status'&&result.id!==currentId){
        note.textContent='Status belongs to another document. Please refresh.';return;
      }
      if(result.status==='READY'&&signer?.stampSeries&&!result.stampSeriesSupported){
        note.textContent='Stamping is unavailable on this server. No request was sent.';return;
      }
      if(result.status==='READY')doc?recipient():resume();
      else if(action==='unlock'&&result.status==='PENDING'&&result.id&&!signingUrl(result)){
        // An existing session stores the reference only. Fetch its current signing URL.
        track(result);
        queueMicrotask(()=>request('status'));
      }else track(result);
    }catch{
      if(action==='send')track({status:'UNKNOWN'});
      else note.textContent='Connection failed. Check your network and try again.';
    }finally{
      busy=false;
      controls.forEach(c=>c.disabled=false);
    }
  }
  function unlock(){
    const pin=h('input',{type:'password',required:true,autocomplete:'off',maxlength:128});
    const form=h('form',{class:'stamp-form'},field('Staging admin PIN',pin),submit('Unlock test signing'));
    form.onsubmit=e=>{e.preventDefault();const value=pin.value;pin.value='';request('unlock',{pin:value})};
    render('Leegality sandbox',h('p',{},'Unlock to continue · No PDF upload yet.'),
      doc?.blob.size>15000000?h('p',{},'Choose a PDF of 15 MB or less.'):form);
  }
  function resume(){
    const id=h('input',{required:true,autocomplete:'off',maxlength:100});
    const irn=h('input',{required:true,autocomplete:'off',maxlength:40,placeholder:'NOX-…'});
    const form=h('form',{class:'stamp-form'},field('Document ID',id),field('Internal reference (IRN)',irn),
      submit('Find existing request'));
    form.onsubmit=e=>{
      e.preventDefault();
      request('resume',{resumeId:id.value.trim(),irn:irn.value.trim()});
    };
    render('Find your test document',h('p',{},'Copy both values from Leegality → Workflows → Via API. This checks the existing request without sending another invitation.'),form);
  }
  function recipient(){
    const {name,email,positions,stampSeries}=signer;
    const reserve=h('input',{type:'checkbox',required:true});
    const consent=h('input',{type:'checkbox',required:true});
    const form=h('form',{class:'stamp-form'},h('dl',{class:'summary'},
      stampSeries?[h('dt',{},'Stamp series'),h('dd',{style:'overflow-wrap:anywhere'},stampSeries),
        h('dt',{},'Availability'),h('dd',{},'Checked when you send')]:undefined,
      h('dt',{},'Test signer'),h('dd',{},name),h('dt',{},'Email'),h('dd',{},email)),
      stampSeries?h('p',{class:'stamp-help'},'The stamp uses the party names and wording saved in Leegality. Changing the signer leaves these details unchanged.'):undefined,
      h('label',{class:'checkbox'},consent,'I control this inbox and authorize sending this sample PDF, name and email to Leegality. This may send email and use sandbox credits.'),
      stampSeries?h('label',{class:'checkbox'},reserve,'I checked the state, value, purpose and parties. Reserve one sandbox stamp for this agreement.'):undefined,
      submit(stampSeries?'Send for test stamping and signing':'Send for Test Signing'));
    form.onsubmit=e=>{
      e.preventDefault();
      request('send',{name,email,consent:'yes',pdf:doc.blob,
        ...(stampSeries?{stampSeries,stampConsent:reserve.checked?'reserve':''}:{}),
        ...(positions?{appearances:JSON.stringify(positions)}:{})});
    };
    render(stampSeries?'Review stamp and signer':'Review test invitation',
      stampSeries?h('p',{class:'warning'},'Series '+stampSeries+' · Check the state and denomination before sending. The review PDF excludes the stamp. Confirm it appears in the signing window before signing.'):undefined,
      h('strong',{},positions?'Virtual Sign · '+positions.length+' signature boxes · Page(s) '+[...new Set(positions.map(b=>b.page))].join(', '):'Saved workflow · NOX positions excluded'),
      h('p',{},'This creates a new request for the PDF shown above. Sign in a Leegality popup. Keep NOX open for your signed PDF and audit trail.'),
      button('Download PDF to review',()=>download(doc.blob,doc.fields.name)),form);
  }
  function openSigning(job,url){
    const message=h('p',{role:'status'},'Finish signing in the Leegality window. NOX will check the result automatically.');
    const focus=button('Return to signing',()=>sdk.popup?.focus(),'btn primary');
    const close=button('Close and check status',()=>finish());
    const dialog=h('dialog',{class:'nox-signing','aria-label':'Test signing'},
      h('h3',{},'Signing in progress'),message,h('div',{class:'actions'},focus,close));
    let sdk, monitor, settled=false, started=false;
    function cleanup(){
      clearInterval(monitor);
      window.removeEventListener('pagehide',dispose);
      sdk?.cancel();
      dialog.close();
      dialog.remove();
    }
    function dispose(){
      settled=true;
      cleanup();
    }
    function finish(){
      if(settled)return;
      dispose();
      if(!root.isConnected)return;
      if(!started){
        note.textContent='Signing window unavailable. Allow popups for NOX and select Sign now again. Your request is saved.';
        return;
      }
      // A callback or window close only triggers a server check, never a signed state.
      void request('status');
    }
    try{
      sdk=new window.Leegality({callback:finish});
      // Keep the initial about:blank page compatible with the NOX content policy.
      sdk.getLoadingHtml=()=>'<title>NOX LegalDesk</title><p>Opening Leegality test signing…</p>';
      if(!sdk.init()){finish();return}
      // v8 accepts messages from any window. Restrict the listener before navigation.
      window.removeEventListener('message',sdk.messageListener);
      const origin=new URL(url).origin;
      sdk.messageListener=event=>{
        if(settled||event.source!==sdk.popup||event.origin!==origin)return;
        const data=event.data;
        if(!data||typeof data!=='object')return;
        if((data.documentId===job.id&&'message' in data)||('invitationId' in data&&'error' in data)){
          sdk.handleResponse({received:true});
        }
      };
      window.addEventListener('message',sdk.messageListener);
      started=sdk.esign(url);
      if(!started){finish();return}
      root.append(dialog);
      dialog.showModal();
      dialog.addEventListener('cancel',e=>{e.preventDefault();finish()});
      window.addEventListener('pagehide',dispose);
      monitor=setInterval(()=>{
        if(!root.isConnected)dispose();
        else sdk.checkPopupClosed();
      },1000);
    }catch{finish()}
  }
  function track(job){
    currentId=job.id||null;
    if(job.resumed)resumed=job;
    const complete=job.status==='COMPLETED',unknown=job.status==='UNKNOWN';
    const actions=h('div',{class:'actions'});
    const link=signingUrl(job);
    if(link)actions.append(button('Sign now',()=>openSigning(job,link),'btn primary'));
    if(!unknown)actions.append(button('Refresh status',()=>request('status')));
    if(complete)actions.append(button('Download signed PDF',()=>request('signed'),'btn primary'),
      button('Download audit trail',()=>request('audit')));
    if(signAnother)actions.append(button('Sign another PDF',signAnother));
    render((job.stampSeries?'Stamp + signing':'Test signing')+' · '+job.status,
      job.stampSeries?h('strong',{},'Requested stamp series '+job.stampSeries):undefined,
      h('p',{},[job.id&&'Document ID '+job.id,job.irn&&'Reference '+job.irn].filter(Boolean).join(' · ')),
      h('p',{},unknown?'Delivery is uncertain. Check Via API in Leegality before attempting another invitation.':
        complete?'Leegality reports completion. Download your test files below.':
        job.recipientUnverified?'Signer email missing or different. Signing is blocked. Refresh status and check the invitee before continuing.':
        link?'Sign now opens a Leegality popup. Already signed? Refresh status in a few seconds.':
        job.status==='PENDING'?'Signing is not available yet. Refresh status to check again.':'This request is closed.'),
      h('small',{},'Keep the document ID and reference to resume this request later.'),actions);
  }
  unlock();
  return root;
}
