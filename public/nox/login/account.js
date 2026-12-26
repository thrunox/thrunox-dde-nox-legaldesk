import {state,plan,role,request,basic} from '../plans.js';
import {catalog} from '../templates/catalog.js?v=corporate1';
const $=id=>document.getElementById(id);
const icons={
  normal:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',
  premium:'M3 6l5 5 4-8 4 8 5-5-2 11H5zM6 21h12',
  agent:'M3 7h18v13H3zM8 7V4h8v3M3 12q9 4 18 0M12 13v3'
};
if(!state){
  $('loading').textContent='Test accounts are available on the NOX staging server. If you are already there, reload to reconnect.';
}else init();
function init(){
  const {plans,rates,packs}=state;
  const ids=Object.keys(plans);
  let selected=role||'normal';
  $('loading').hidden=true;
  $(plan?'wallet':'login').hidden=false;
  const rows=[
    ['Templates',id=>id==='normal'?catalog.filter(t=>basic.includes(t.id)).length:catalog.length],
    ['Local drafts',id=>plans[id].drafts.toLocaleString('en-IN')],
    ['PDF & Word export',()=>true],
    ['On-device AI',()=>true],
    ['Logo & letterhead',id=>!!plans[id].batch],
    ['Custom templates',id=>plans[id].custom],
    ['Bulk PDF limit',id=>plans[id].batch&&plans[id].batch+' rows'],
    ['Agent job ledger',id=>id==='agent']
  ];
  const value=v=>v===true?'<span aria-label="Included" class="yes">✓</span>':v||'<span aria-label="Unavailable" class="no">—</span>';
  document.querySelector('table').innerHTML=`<thead><tr><th>Benefit</th>${ids.map(id=>`<th>${plans[id].name}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,fn])=>`<tr><th scope="row">${label}</th>${ids.map(id=>`<td>${value(fn(id))}</td>`).join('')}</tr>`).join('')}</tbody>`;
  $('rates').innerHTML=[['Template start',rates.docs],['Successful AI request',rates.ai],['Each bulk PDF',rates.batch]].map(([label,n])=>`<div>${label}<b>${n} credit${n===1?'':'s'}</b></div>`).join('');
  $('roles').innerHTML=ids.map(id=>`<button type="button" data-role="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>${plans[id].name}</button>`).join('');
  function select(id){
    selected=id;
    $('user').value=id;
    $('pin').value='';
    $('enter').textContent='Log in as '+plans[id].name+'  →';
    for(const b of $('roles').children)b.setAttribute('aria-pressed',b.dataset.role===id);
    for(const row of document.querySelectorAll('tr'))ids.forEach((key,i)=>row.cells[i+1].classList.toggle('active',key===id));
  }
  select(selected);
  for(const b of $('roles').children)b.onclick=()=>select(b.dataset.role);
  async function change(action,button){
    button.disabled=true;
    try{
      await request(action,{role:selected,pin:$('pin').value});
      location.reload();
    }catch(e){$('error').textContent=e.message;button.disabled=false}
  }
  $('login').onsubmit=e=>{e.preventDefault();change('login',$('enter'))};
  $('logout').onclick=()=>change('logout',$('logout'));
  if(!plan)return;
  $('title').textContent=plan.name+' wallet';
  function paint(){
    $('balance').textContent=state.account.balance;
    $('history').textContent=state.account.history.length?'':'No transactions yet.';
    for(const item of state.account.history){
      const line=document.createElement('p');
      line.textContent=item.label+' · '+(item.delta>0?'+':'')+item.delta+' credits';
      line.title=new Date(item.time*1000).toLocaleString();
      $('history').append(line);
    }
  }
  paint();
  window.addEventListener('focus',async()=>{
    const latest=await request('state').catch(()=>null);
    if(!latest)return;
    if(latest.role!==role)return location.reload();
    if(latest.account.version>state.account.version){
      state.account=latest.account;
      paint();
      form.onchange();
    }
  });
  const form=$('purchase'),dialog=form.closest('dialog');
  $('recipient').textContent=plan.name+' account · Select a pack';
  $('packs').innerHTML=Object.entries(packs).map(([count,price],i)=>`<label><input type="radio" name="pack" value="${count}" ${i?'':'checked'}>${count} credits <b>₹${price}</b></label>`).join('');
  form.onchange=()=>$('total').textContent='New balance · '+(state.account.balance+Number(form.elements.pack.value))+' credits';
  $('buy').onclick=()=>{$('failure').textContent='';form.onchange();dialog.showModal()};
  $('cancel').onclick=()=>dialog.close();
  form.onsubmit=async e=>{
    e.preventDefault();
    const button=form.querySelector('.primary');
    if(button.disabled)return;
    button.disabled=true;
    try{
      const result=await request('buy',{role,count:Number(form.elements.pack.value),version:state.account.version});
      state.account=result.account;
      paint();dialog.close();
    }catch(e){$('failure').textContent=e.message+' Refresh to check your balance.'}
    finally{button.disabled=false}
  };
  if(role==='agent'){
    $('desk').hidden=false;
    const jobs=JSON.parse(sessionStorage.getItem('nox-sample-jobs')||'[]'),job=$('job');
    function render(){
      $('summary').textContent=jobs.length+' jobs · ₹'+jobs.reduce((sum,j)=>sum+j.fee,0).toLocaleString('en-IN')+' sample revenue';
      document.querySelector('ol').replaceChildren(...jobs.slice(-5).reverse().map(j=>{const li=document.createElement('li');li.textContent=j.service+' · ₹'+j.fee;return li}));
      sessionStorage.setItem('nox-sample-jobs',JSON.stringify(jobs));
    }
    job.onsubmit=e=>{e.preventDefault();jobs.push({service:job.elements[0].value,fee:Number(job.elements[1].value)});job.reset();render()};
    $('clear').onclick=()=>{jobs.length=0;render()};render();
  }
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
