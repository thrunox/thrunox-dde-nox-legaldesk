import {h,button} from './dom.js';

const errors={
  reference:'Check both the document ID and IRN in the Via API tab.',
  config:'Check the workflow ID, token and admin PIN settings on Render.',
  pin:'Incorrect staging admin PIN.',limited:'Too many PIN attempts. Wait five minutes.',
  session:'Session expired. Unlock again. Check Via API before resending.',
  input:'Check the name, email and unsigned PDF (15 MB maximum).',
  rejected:'Leegality rejected the request. Check workflow settings and recipient details.',
  unavailable:'This PDF is not available yet. Refresh the status later.',
  provider:'Could not retrieve the latest result. Try refreshing the status later.'
};

export function sandbox(doc,download,back,signer){
  const root=h('div',{class:'stamp-content sandbox'});
  const note=h('p',{role:'status','aria-live':'polite'});
  const home=button(doc?'Back to review':'Back to local preview',back);
  const field=(label,control)=>h('label',{class:'field-row'},h('span',{},label),control);
  const submit=label=>h('button',{type:'submit',class:'btn primary'},label);
  let busy=false, resumed=null, blockedId=null;
  // Only allow the provider's HTTPS origin family in the signing frame.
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
        download(await response.blob(),'NOX-'+action+'.pdf');
        note.textContent='Download started.';return;
      }
      const result=await response.json();
      if(result.error==='session')unlock();
      if(result.error){
        note.textContent=errors[result.error]||'Request blocked. Check the staging configuration.';
        return;
      }
      if(!response.ok||!result.status)throw Error();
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
    const {name,email}=signer;
    const consent=h('input',{type:'checkbox',required:true});
    const form=h('form',{class:'stamp-form'},h('dl',{class:'summary'},h('dt',{},'Test signer'),h('dd',{},name),h('dt',{},'Email'),h('dd',{},email)),
      h('label',{class:'checkbox'},consent,'I control this inbox and authorize sending this sample PDF, name and email to Leegality. This may send email and use sandbox credits.'),
      submit('Send for Test Signing'));
    form.onsubmit=e=>{
      e.preventDefault();
      request('send',{name,email,consent:'yes',pdf:doc.blob});
    };
    render('Review test invitation',
      h('p',{class:'warning'},'The sandbox can block signing inside NOX. Try local preview first if you only need a sample PDF.'),
      button('Download PDF to review',()=>download(doc.blob,doc.fields.name)),form);
  }
  function openSigning(job,url){
    const frame=h('iframe',{title:'Leegality test signing',src:url,referrerpolicy:'no-referrer',
      sandbox:'allow-forms allow-scripts allow-same-origin allow-downloads'});
    const message=h('span',{role:'status'},'Request pending');
    const check=button('Check status',()=>verify());
    const close=button('Close',()=>dialog.close());
    const dialog=h('dialog',{class:'nox-signing','aria-label':'Sign document in NOX'},
      h('header',{},h('strong',{},'NOX LegalDesk · eSign'),close),
      frame,
      h('footer',{},message,check),
      button('Signing page blocked?',()=>{
        blockedId=job.id;
        dialog.close();
        track(job);
      },'text-button'));
    let timer,inFlight,remaining=10;
    function schedule(){
      if(!dialog.open)return;
      if(!remaining){message.textContent='Use Check status when finished.';return}
      timer=setTimeout(()=>{
        if(document.hidden){schedule();return}
        remaining--;
        void verify();
      },30000);
    }
    async function verify(){
      if(inFlight||!dialog.open)return;
      clearTimeout(timer);
      check.disabled=true;
      message.textContent='Checking status…';
      inFlight=new AbortController();
      const timeout=setTimeout(()=>inFlight.abort(),40000);
      try{
        const response=await call('status',{},inFlight.signal);
        const result=await response.json();
        if(!dialog.open)return;
        if(result.error==='session'){
          dialog.close();unlock();note.textContent=errors.session;return;
        }
        if(!response.ok||result.id!==job.id||!result.status)throw Error();
        if(result.status!=='PENDING'){
          dialog.close();track(result);return;
        }
        // Do not reload the frame during OTP entry or verification.
        message.textContent='Request pending';
      }catch{
        message.textContent='Status unavailable. Try again.';
      }finally{
        clearTimeout(timeout);inFlight=null;check.disabled=false;schedule();
      }
    }
    dialog.addEventListener('close',()=>{
      clearTimeout(timer);
      inFlight?.abort();
      dialog.remove();
    },{once:true});
    root.append(dialog);
    dialog.showModal();
    schedule();
  }
  function track(job){
    if(job.resumed)resumed=job;
    const complete=job.status==='COMPLETED',unknown=job.status==='UNKNOWN';
    const actions=h('div',{class:'actions'});
    const link=signingUrl(job);
    const blocked=job.status==='PENDING'&&blockedId!==null&&blockedId===job.id;
    if(link)actions.append(button(blocked?'Retry inside NOX':'Try signing inside NOX',()=>openSigning(job,link),blocked?'btn':'btn primary'));
    if(!unknown)actions.append(button('Refresh status',()=>request('status')));
    if(complete)actions.append(button('Download signed PDF',()=>request('signed'),'btn primary'),
      button('Download audit trail',()=>request('audit')));
    render('Test signing · '+job.status,
      h('p',{},[job.id&&'Document ID '+job.id,job.irn&&'Reference '+job.irn].filter(Boolean).join(' · ')),
      h('p',{},unknown?'Delivery is uncertain. Check Via API in Leegality before attempting another invitation.':
        complete?'Leegality reports completion. Download your test files below.':
        blocked?'Signing page blocked. Keep this request. Sending another invitation won’t fix the connection.':
        link?'The sandbox may refuse to load inside NOX. If that happens, choose “Signing page blocked?” in the panel.':
        job.status==='PENDING'?'Signing is not available yet. Refresh status to check again.':'This request is closed.'),
      ...(blocked?[h('div',{class:'warning'},
        h('strong',{},'Ask Leegality support about embedded signing'),
        h('p',{},'The sandbox signing page refused to load in a frame on '+location.origin+'. Which Web SDK version and domain settings support signing on this site without opening another page?'),
        h('small',{},'Share only this message. Keep signing links and PINs private.'))]:[]),
      h('small',{},'Keep the document ID and reference to resume this request later.'),actions);
  }
  unlock();
  return root;
}
