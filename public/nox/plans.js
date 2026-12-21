// Staging simulator only. This is not authentication or authorization.
export const enabled=['thrunox-website-staging.onrender.com','localhost','127.0.0.1'].includes(location.hostname);
const plans={
 normal:{name:'Essential',price:'Free',annual:'For individuals',docs:3,drafts:5,custom:0,batch:0,ai:3},
 premium:{name:'Pro',price:'₹299',annual:'₹2,499 yearly',docs:100,drafts:100,custom:10,batch:50,ai:100},
 agent:{name:'Partner',price:'₹999',annual:'₹9,999 yearly',docs:500,drafts:1000,custom:100,batch:500,ai:500}
};
const accountPath='/e-stamp/drafts/';
const key='nox-test-role';
function read(k){try{return sessionStorage.getItem(k)}catch{return null}}
const selected=enabled&&read(key);
export const role=Object.hasOwn(plans,selected)?selected:'';
export const plan=plans[role];
const free='rent rent-receipt nda offer invoice freelance experience resignation name residence loss noc complaint quote leave'.split(' ');
export const allowed=id=>role!=='normal'||free.includes(id);
export const scope=role?'-demo-'+role:'';
const meter='nox-meter'+scope+'-'+new Date().toISOString().slice(0,7);
const usage=()=>JSON.parse(read(meter)||'{"docs":0,"ai":0}');
export function consume(type){
  if(!plan)return true;
  const values=usage();
  if(values[type]>=plan[type]){openPlans('Demo allowance reached. Choose another plan or reset demo usage.');return false}
  values[type]++;
  try{sessionStorage.setItem(meter,JSON.stringify(values));return true}catch{return false}
}
let modal,root;
export function openPlans(message=''){
  if(!enabled)return;
  const u=usage();
  root.querySelector('main').innerHTML=`
  <div class="head"><strong>NOX &nbsp; / &nbsp; PLAN DEMO</strong><button id="close" aria-label="Close">×</button></div>
  <h2>${plan?'NOX '+plan.name:'Choose your workspace'}</h2>
  <p id="notice" role="status"></p>
  ${plan?`<p>Demo usage this tab · ${u.docs} / ${plan.docs} template starts · ${u.ai} / ${plan.ai} AI requests</p>
  <div class="actions"><a href="/nox/templates/">Open templates</a><a href="/nox/#nox-tools">PDF tools</a><button id="reset">Reset usage</button><button id="out">Log out</button></div>`:''}
  ${role==='agent'?`<section><b>Partner desk · sample jobs</b><p id="summary"></p>
  <form id="job"><select aria-label="Service"><option>Document preparation</option><option>PDF editing</option><option>Bulk generation</option></select><input type="number" placeholder="Fee ₹" min="1" max="99999" required aria-label="Sample fee"><button>Add job</button></form><ol></ol><button id="clear">Clear jobs</button></section>`:''}
  <div class="grid">${Object.entries(plans).map(([id,p])=>`<article class="${id===role?'active':''}">
  <b>NOX ${p.name}</b><h3>${p.price}${p.batch?'<small> / month</small>':''}</h3><small>${p.annual}</small>
  <ul><li>${p.batch?'All 83 templates':'15 templates'}</li><li>${p.docs} starts / month</li><li>${p.drafts} local drafts</li><li>${p.ai} AI requests</li><li>PDF & Word export</li>
  ${p.batch?'<li>Logo & letterhead</li><li>'+p.custom+' custom templates</li><li>Bulk PDF · '+p.batch+' rows</li>':''}
  ${id==='agent'?'<li>Partner job ledger</li>':''}</ul>
  <button data-user="${id}">${role===id?'Current · ':'Try '}${id}</button></article>`).join('')}</div>
  <p>Demo only · Select a plan to fill the username. Use PIN <b>1234</b> for all three. No real account or payment. Switching reloads the page. Save your work first.</p>
  <form id="login" autocomplete="off"><input aria-label="Demo username" placeholder="normal, premium or agent" maxlength="12" required><input aria-label="Demo PIN" placeholder="Demo PIN" inputmode="numeric" maxlength="4" required><button>Log in</button></form>
  <p id="error" role="alert"></p>
  <small>Sample prices and limits. Sessions and counters last in this tab. Saved drafts stay in this browser after logout. Use sample data only. No cloud storage. AI requires a compatible device.</small>
  <p><a href="${accountPath}">Open Account and eStamp drafts</a></p>`;
  const get=s=>root.querySelector(s);
  get('#notice').textContent=message;
  get('#close').onclick=()=>modal.close();
  function change(id){
    const controller=new AbortController();setTimeout(()=>controller.abort(),1800);
    try{window.addEventListener('pagehide',()=>sessionStorage.setItem(key,id),{once:true,signal:controller.signal});location.reload()}catch{get('#error').textContent='Enable browser storage to test plans.'}
  }
  const login=get('#login');
  root.querySelectorAll('[data-user]').forEach(b=>b.onclick=()=>{login.elements[0].value=b.dataset.user;login.elements[1].focus()});
  login.onsubmit=e=>{
    e.preventDefault();
    const id=login.elements[0].value.trim().toLowerCase();
    if(!Object.hasOwn(plans,id)||login.elements[1].value!=='1234'){get('#error').textContent='Use normal, premium or agent with PIN 1234.';return}
    change(id);
  };
  if(plan){
    get('#out').onclick=()=>change('');
    get('#reset').onclick=()=>{
      sessionStorage.removeItem(meter);
      const details=get('#account-details');
      if(details)details.innerHTML=accountSummary();
      openPlans('Usage reset.');
    };
  }
  if(role==='agent'){
    const jobs=JSON.parse(read('nox-sample-jobs')||'[]'),form=get('#job');
    function paint(){
      get('#summary').textContent=jobs.length+' jobs · ₹'+jobs.reduce((sum,j)=>sum+j.fee,0).toLocaleString('en-IN')+' sample revenue';
      get('ol').replaceChildren(...jobs.slice(-5).reverse().map(j=>{const li=document.createElement('li');li.textContent=j.service+' · ₹'+j.fee;return li}));
      sessionStorage.setItem('nox-sample-jobs',JSON.stringify(jobs));
    }
    form.onsubmit=e=>{e.preventDefault();jobs.push({service:form.elements[0].value,fee:Number(form.elements[1].value)});form.reset();paint()};
    get('#clear').onclick=()=>{jobs.length=0;paint()};paint();
  }
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function accountSummary(){
  if(!plan)return '<p>Choose a demo plan to see your username, plan limits and usage.</p>';
  const totals=usage();
  const details=[
    ['Demo username',role],
    ['Current plan','NOX '+plan.name],
    ['Sample price',plan.batch?plan.price+' monthly · '+plan.annual:plan.price],
    ['Template access',role==='normal'?'15 templates':'All 83 templates'],
    ['Template starts',totals.docs+' of '+plan.docs],
    ['On-device AI requests',totals.ai+' of '+plan.ai],
    ['Local draft limit',plan.drafts],
    ['Custom template limit',plan.custom||'Unavailable'],
    ['Bulk PDF limit',plan.batch?plan.batch+' rows per batch':'Unavailable'],
    ['Company branding',plan.batch?'Available':'Unavailable']
  ];
  return '<dl>'+details.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')+'</dl>';
}
if(enabled){
  const isAccount=location.pathname===accountPath||location.pathname===accountPath+'index.php';
  const host=document.createElement('nox-plans');
  root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
  :host{font:15px/1.45 Arial,sans-serif;color:#11253a}*{box-sizing:border-box}
  dialog{width:min(850px,96vw);max-height:92dvh;padding:0;border:none;border-radius:22px;color:#11253a;background:#f6f7f7;margin:auto;overscroll-behavior:contain}
  dialog::backdrop{background:#071726b8}main{padding:0 22px 20px}
  .head,.actions,form{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .head{position:sticky;top:0;background:#11253a;color:#ffda92;justify-content:space-between;letter-spacing:2px;padding:8px 22px;margin:0 -22px}
  h2,h3,p{margin:12px 0}h3{font-size:24px}small,p{color:#465971;font-size:14px}
  .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:14px}
  article,section{background:white;border:1px solid #ccd7df;border-radius:15px;padding:16px;display:flex;flex-direction:column}
  section{margin-top:14px;background:#edf4ed}.active{box-shadow:inset 0 0 0 2px #bf8733}
  ul{padding-left:18px;flex:1;line-height:1.7;font-size:14px}
  button,input,select,.actions a{font:inherit;padding:10px 12px;border-radius:10px;border:1px solid #bbc9d5;min-height:44px;min-width:0}
  button,.actions a{cursor:pointer;background:#142c44;color:white;text-decoration:none;font-weight:bold;border:0}
  input,select{flex:1;width:100%;background:white;color:#142c44}
  #login button,.active button,#launch{background:#f6d48e;color:#11253a}
  #launch{margin:6px auto;display:block;font-size:14px}
  .account{margin:0 0 18px;background:#f6f7f7}
  .account h1{margin:0;font-size:24px}
  .account h2{margin:12px 0 0;font-size:18px}
  .account dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:12px;margin:12px 0}
  .account dt{font-size:14px;color:#465971}
  .account dd{margin:2px 0 0;font-weight:bold}
  .account #launch{margin:0}
  [hidden]{display:none!important}
  button:hover{filter:brightness(1.13)}#error,#notice{color:#924412}
  @media(max-width:650px){.grid{display:flex;overflow:auto;scroll-snap-type:x mandatory;padding:2px 0 8px}article{min-width:83%;scroll-snap-align:start}form>*{flex-basis:100%}main{padding:0 14px 14px}.head{margin:0 -14px}input{font-size:16px}}
  </style>${isAccount?`<section class="account" aria-labelledby="account-title">
    <h1 id="account-title">NOX Account</h1>
    <h2>Demo plan and user details</h2>
    <div id="account-details">${accountSummary()}</div>
    <p>Demo usage applies to this tab. Drafts stay in this browser. Use the separate eStamp sign-in below for eStamp drafts.</p>
    <div class="actions"><button id="launch">${plan?'Manage demo plan':'Demo login · Compare plans'}</button><a href="/nox/templates/">Open templates</a></div>
  </section>`:`<button id="launch">${plan?'NOX '+plan.name+' · Demo':'Demo login · Compare plans'}</button>`}<dialog><main></main></dialog>`;
  modal=root.querySelector('dialog');
  const launch=root.querySelector('#launch');
  launch.onclick=()=>openPlans();
  const accounts=document.querySelectorAll('#noxMobileAccount,.nox-desktop-account');
  for(const a of accounts){
    a.setAttribute('aria-label','Account');
    if(a instanceof HTMLAnchorElement)a.href=accountPath;
    a.onclick=event=>{event.preventDefault();location.assign(accountPath)};
    if(a.classList.contains('nox-desktop-account'))a.lastChild.textContent='Account';
  }
  if(isAccount)document.querySelector('main').prepend(host);
  else if(accounts.length){launch.hidden=true;document.body.append(host)}
  else{
    const header=document.querySelector('header');
    if(location.pathname.startsWith('/nox/templates/'))document.querySelector('main').prepend(host);else if(header)header.after(host);else document.body.prepend(host);
  }
}
