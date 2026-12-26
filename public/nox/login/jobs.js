// Local sample jobs only. Client fees do not change the credit wallet.
export function agentDesk(panel,user){
  const key='nox-jobs-'+user;
  const money=n=>'₹'+n.toLocaleString('en-IN');
  panel.hidden=false;
  panel.innerHTML=`<div class="top"><h2>Client jobs</h2><button id="newJob">＋ New job</button></div>
    <p id="summary"></p>
    <form id="job" hidden>
      <label>Client name<input required maxlength="60" placeholder="Sample client"></label>
      <label>Service<select><option>Document preparation</option><option>PDF editing</option><option>Bulk generation</option></select></label>
      <label>Service fee (₹)<input type="number" min="1" max="99999" required></label>
      <button>Add job</button>
    </form>
    <p role="alert"></p>
    <div id="jobs"></div>`;
  const form=panel.querySelector('form'),list=panel.querySelector('#jobs');
  const error=panel.querySelector('[role=alert]');
  let jobs=[];
  try{jobs=JSON.parse(localStorage.getItem(key)||'[]')}
  catch{error.textContent='Job records unavailable on this device.';return}
  function save(next){
    try{localStorage.setItem(key,JSON.stringify(next))}
    catch{error.textContent='Could not save this job on your device.';return false}
    jobs=next;
    render();
    return true;
  }
  function receipt(job){
    const text=['NOX · Sample receipt',job.client,job.service,money(job.fee),new Date(job.paid).toLocaleString(),'Test record only. No payment processed.'].join('\n');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));
    link.download='sample-receipt-'+job.paid+'.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),3000);
  }
  function render(){
    const paid=jobs.filter(j=>j.paid);
    const clients=new Set(jobs.map(j=>j.client)).size;
    panel.querySelector('#summary').textContent=`${clients} ${clients===1?'client':'clients'} · ${jobs.length-paid.length} pending · ${paid.length} paid · ${money(paid.reduce((n,j)=>n+j.fee,0))} sample revenue`;
    list.replaceChildren();
    for(const job of jobs){
      const row=document.createElement('div');
      row.className='line';
      const label=document.createElement('span'),detail=document.createElement('small');
      label.textContent=job.client+' · '+money(job.fee);
      detail.textContent=job.service+' · '+(job.paid?'Paid':'Pending');
      label.append(detail);
      const button=document.createElement('button');
      button.textContent=job.paid?'Receipt':'Mark paid';
      button.onclick=()=>job.paid?receipt(job):save(jobs.map(j=>j===job?{...j,paid:Date.now()}:j));
      row.append(label,button);
      list.append(row);
    }
  }
  panel.querySelector('#newJob').onclick=()=>{form.hidden=!form.hidden;if(!form.hidden)form.elements[0].focus()};
  form.onsubmit=e=>{
    e.preventDefault();
    const client=form.elements[0].value.trim();
    if(!client)return;
    if(save([{client,service:form.elements[1].value,fee:Number(form.elements[2].value)},...jobs])){
      form.reset();form.hidden=true;
    }
  };
  render();
}
