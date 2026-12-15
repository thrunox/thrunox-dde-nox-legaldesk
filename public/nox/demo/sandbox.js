import {h,button} from './dom.js';
const {guide}=await import('./output-guide.js'+new URL(import.meta.url).search);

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

export function sandbox(doc,download,back){
  const root=h('div',{class:'stamp-content sandbox'});
  const note=h('p',{role:'status','aria-live':'polite'});
  const home=button('Back to local preview',back);
  const field=(label,control)=>h('label',{class:'field-row'},h('span',{},label),control);
  const submit=label=>h('button',{type:'submit',class:'btn primary'},label);
  let busy=false, resumed=null;
  function render(title,...nodes){
    note.textContent='';
    root.replaceChildren(h('h2',{tabindex:'-1'},title),
      ...(doc&&!resumed?[h('strong',{},doc.fields.name+' · '+(doc.blob.size/1e6).toFixed(2)+' MB')]:[]),
      ...nodes,note,home);
    root.querySelector('h2').focus();
  }
  async function request(action,values={}){
    if(busy)return;
    busy=true;
    const controls=[...root.querySelectorAll('button,input')];
    controls.forEach(c=>c.disabled=true);
    note.textContent=action==='send'?'Sending once. Keep this tab open…':'Checking…';
    const body=new FormData();
    body.set('action',action);body.set('digest',doc?.fingerprint||'resume');
    if(resumed && ['status','signed','audit'].includes(action)){
      body.set('resumeId',resumed.id);body.set('irn',resumed.irn);
    }
    for(const [key,value] of Object.entries(values))body.set(key,value);
    try{
      const response=await fetch('/api/nox-sign.php',{method:'POST',body,headers:{'X-NOX-Sandbox':'1'},
        redirect:'error',signal:AbortSignal.timeout(45000)});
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
      else track(result);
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
    render('Leegality sandbox',h('p',{},'One test signer · No eStamp. Unlocking checks this session without uploading the PDF.'),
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
    const name=h('input',{type:'text',required:true,maxlength:100,autocomplete:'off'});
    const email=h('input',{type:'email',required:true,autocomplete:'off'});
    const consent=h('input',{type:'checkbox',required:true});
    const form=h('form',{class:'stamp-form'},field('Test signer name',name),field('Your test email',email),
      h('label',{class:'checkbox'},consent,'I control this inbox and authorize sending this sample PDF, name and email to Leegality. This may send email and use sandbox credits.'),
      submit('Send for Test Signing'));
    form.onsubmit=e=>{
      e.preventDefault();
      if(!name.value.trim()){note.textContent='Enter a signer name.';return}
      request('send',{name:name.value.trim(),email:email.value.trim(),consent:'yes',pdf:doc.blob});
    };
    render('Review test invitation',guide('What goes to Leegality','NOX sends the PDF you can review below, one signer’s name and email, and the workflow and request references.','sent'),
      guide('What stays in NOX','The local recipient list, page placements, extra fields, message and sample stamp are excluded. NOX sends no overrides for the workflow’s signature position, verification or expiry.'),
      button('Download PDF to review',()=>download(doc.blob,doc.fields.name)),form);
  }
  function track(job){
    if(job.resumed)resumed=job;
    const complete=job.status==='COMPLETED',unknown=job.status==='UNKNOWN';
    const actions=h('div',{class:'actions'});
    const link=job.status==='PENDING'&&/^https:\/\/(?:[a-z0-9-]+\.)*leegality\.com\//i.test(job.signUrl||'');
    if(link)actions.append(h('a',{href:job.signUrl,target:'_blank',rel:'noopener noreferrer',class:'btn primary'},'Sign now'));
    if(!unknown)actions.append(button('Refresh status',()=>request('status')));
    if(complete)actions.append(button('Download signed PDF',()=>request('signed'),'btn primary'),
      button('Download audit trail',()=>request('audit')));
    render('Test signing · '+job.status,
      h('p',{},[job.id&&'Document ID '+job.id,job.irn&&'Reference '+job.irn].filter(Boolean).join(' · ')),
      h('p',{},unknown?'Delivery is uncertain. Check Via API in Leegality before attempting another invitation.':
        complete?'Leegality reports completion. Download your test files below.':
        link?'Only open your own test invitation. Sign now opens Leegality in a new tab. Complete any required verification, then return and refresh status.':
        job.status==='PENDING'?'No direct link is available yet. Refresh status or check this request in Leegality.':'Check this request in Leegality.'),
      h('small',{},'Keep the document ID and reference to resume this request later.'),actions);
  }
  unlock();
  return root;
}
