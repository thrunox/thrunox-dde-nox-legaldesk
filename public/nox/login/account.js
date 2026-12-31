import {state,plan,role,request,basic,scope} from '../plans.js?v=desk3';
import {catalog} from '../templates/catalog.js?v=phase3';
import {profileRecords} from '../templates/records.js';
import {agentDesk} from './jobs.js?v=desk3';

const $=id=>document.getElementById(id);
if(!state)throw Error('Wallet unavailable');
const {plans,rates,packs,user}=state;
const ids=Object.keys(plans);
const studio='/nox/templates/?v=desk3';
const count=id=>id==='normal'?catalog.filter(t=>basic.includes(t.id)).length:catalog.length;
const context=()=>({user,role,version:state.account.version});
const reload=()=>{
  // The wallet response already records the action that refreshes this screen.
  try {sessionStorage.setItem('nox-account-refresh',String(Date.now()))} catch {}
  location.replace(location.pathname+'?v=desk3');
};
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
async function auth(action,button){
  button.disabled=true;
  try{
    await request(action,{user:$('user').value.trim(),pin:$('pin').value});
    if(action==='login')sessionStorage.setItem('choosePlan','1');
    reload();
  }catch(e){$('error').textContent=e.message;button.disabled=false}
}
const code=$('code'),phone=$('phone');
function resetCode(){
  code.value='';code.disabled=true;$('verify').hidden=true;$('getCode').textContent='Get OTP';
}
phone.oninput=resetCode;
code.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('mobile').requestSubmit($('verify').querySelector('button'))}};
$('mobile').onsubmit=async e=>{
  e.preventDefault();
  const verify=!code.disabled && e.submitter!==$('getCode');
  $('error').textContent='';
  const field=phone.value;
  phone.readOnly=true;
  for(const b of $('mobile').querySelectorAll('button'))b.disabled=true;
  try{
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('nox-demo:'+field));
    const user='mobile_'+Array.from(new Uint8Array(bytes,0,8),n=>n.toString(16).padStart(2,'0')).join('');
    if(verify){
      await request('verify-test',{user,code:code.value});
      sessionStorage.setItem('choosePlan','1');reload();return;
    }
    const {testCode}=await request('test-code',{user});
    $('codeHint').textContent='Demo OTP · '+testCode+' (valid for 3 minutes)';
    code.value='';code.disabled=false;$('verify').hidden=false;$('getCode').textContent='Resend OTP';code.focus();
  }catch(err){resetCode();$('error').textContent=err.message}
  finally{phone.readOnly=false;for(const b of $('mobile').querySelectorAll('button'))b.disabled=false}
};
$('login').onsubmit=e=>{e.preventDefault();auth('login',$('enter'))};
$('logout').onclick=()=>auth('logout',$('logout'));
$('rates').innerHTML=[['Template start',rates.docs],['Successful AI request',rates.ai],['Each bulk PDF',rates.batch]].map(([label,n])=>`<div>${label}<b>${n} credit${n===1?'':'s'}</b></div>`).join('');
const rows=[
  ['Monthly price',p=>p.price?'₹'+p.price:'Free'],
  ['Included credits',p=>p.included],['Top-up bonus',p=>p.bonus&&p.bonus+'%'],
  ['Templates',(_,id)=>count(id)],['Local drafts',p=>p.drafts.toLocaleString('en-IN')],
  ['PDF & Word export',()=>true],['On-device AI',()=>true],
  ['Logo & letterhead',p=>!!p.batch],['Custom templates',p=>p.custom],
  ['Bulk PDF limit',p=>p.batch&&p.batch+' rows'],['Client jobs & receipts',(_,id)=>id==='agent']
];
const cell=v=>v===true?'<span class="yes" aria-label="Included">✓</span>':v||'<span class="no" aria-label="Unavailable">—</span>';
document.querySelector('table').innerHTML=`<thead><tr><th>Benefit</th>${ids.map(id=>`<th>${plans[id].name}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,fn])=>`<tr><th scope="row">${label}</th>${ids.map(id=>`<td>${cell(fn(plans[id],id))}</td>`).join('')}</tr>`).join('')}</tbody>`;
for(const row of document.querySelectorAll('tr'))row.cells[1+ids.indexOf(role||'normal')].classList.add('active');
$('loading').hidden=true;
$('welcome').hidden=!!plan;
$('logout').hidden=!plan;
$('membership').hidden=!!plan;
const cards=[
 ['One-time or occasional use','Prepare, stamp or sign documents whenever you need. Pay only for the services you use.','Continue with Essential','M5 3h10l4 4v14H5zM9 11h6M9 15h4'],
 ['Regular & professional use','For advocates, consultants and businesses that regularly prepare and manage documents.','Explore Professional','M3 7h18v14H3zM8 7V3h8v4M3 13h18M12 12v3'],
 ['Serve customers & earn','Offer digital documentation services to your customers as an approved NOX partner.','Explore Partnership','M2 5l5 1 5-2 5 2 5-1v11l-4 3-3 1-4-1-9-6zM7 6l-2 5 3 1 4-3 7 7']
];
function choose(){
  $('roles').hidden=false;document.querySelector('main').classList.add('choosing');
  ids.forEach((id,i)=>{
    const [tag,desc,label,path]=cards[i],card=document.createElement('article');
    card.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg><h3>${plans[id].name}</h3><strong>${tag}</strong><p>${desc}</p><button data-role="${id}"></button>`;
    const b=card.querySelector('button');
    b.textContent=plan&&role===id?'Continue with '+plan.name:label;
    if(plan&&plans[id].price<plan.price){b.disabled=true;b.textContent='Included in '+plan.name}
    b.onclick=()=>{
      if(!plan){$('phone').focus();$('error').textContent='Sign in first to choose your membership.';return}
      if(plans[id].price>plan.price)return checkout(id);
      $('roles').hidden=true;document.querySelector('main').classList.remove('choosing');dashboard();
    };
    $('choices').append(card);
  });
}
if(plan&&sessionStorage.getItem('choosePlan')){sessionStorage.removeItem('choosePlan');choose()}
else if(plan)dashboard();
else {document.querySelector('main').classList.add('signin');choose()}

function dashboard(){
  const heading={normal:'Essential dashboard',premium:'Professional dashboard',agent:'Business Partner dashboard'}[role];
  const tools=[
    ['Create document',count(role)+' templates',studio,'M5 3h10l4 4v14H5zM12 9v8M8 13h8'],
    ['My documents','Resume a saved draft',studio+'#drafts','M3 5h7l2 3h9v12H3z'],
    ['PDF tools','Merge, split & more','/nox/#nox-tools','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z']
  ];
  if(plan.batch)tools.push(
    ['Branding','Logo & letterhead',studio+'#branding','M4 20l1-5L17 3l4 4L9 19zM14 6l4 4'],
    ['Custom templates','Create your own',studio+'#create-template','M4 3h12v14H4zM8 21h12V7M7 8h6M7 12h4'],
    ['Bulk PDF','Open a draft · '+plan.batch+' rows',studio+'#drafts','M3 6l9-4 9 4-9 4zM3 12l9 4 9-4M3 18l9 4 9-4']);
  $('dashboard').hidden=false;
  $('dashboard').innerHTML=`
    <div class="top"><div><div class="tag">${plan.name.toUpperCase()} · TEST WORKSPACE</div>
    <h1>${heading}</h1><p>Signed in as <strong id="identity"></strong> · Demo payments only</p></div>
    <button id="compare" aria-expanded="false" aria-controls="membership">${role==='agent'?'Membership details':'Upgrade plan'} ↗</button></div>
    <div class="stats">
      <section class="card funds"><span>Available credits</span><strong id="balance"></strong>
      <button id="buy">＋ Buy credits</button><img src="coins.svg" alt=""></section>
      <section class="card metric"><span>Saved drafts</span><strong id="saved">…</strong><p>Up to ${plan.drafts.toLocaleString('en-IN')} on this device</p></section>
      <section class="card metric"><span>Credits used</span><strong id="spent"></strong><p>${plan.bonus?plan.bonus+'% bonus on top-ups':'Pay as you go'}</p></section>
    </div>
    <section class="card workspace" id="desk" hidden></section>
    <h2 class="sectionTitle">${plan.batch?'Professional tools':'Quick actions'}</h2>
    <div class="tools">${tools.map(([label,detail,href,path],i)=>`<a class="card ${i===0?'studio':''}" href="${href}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg><span>${label}<small>${detail}</small></span>↗</a>`).join('')}</div>
    <div class="panels">
      <section class="card workspace"><div class="top"><h2>Recent drafts</h2><a href="${studio}#drafts">View all →</a></div><div id="recent"></div></section>
      <section class="card workspace"><h2>Wallet activity</h2><div id="history"></div></section>
    </div>
    <p class="note">Session-only test wallet · No live billing. Drafts and job records stay on this device. Use sample data only.</p>`;
  $('identity').textContent=user.startsWith('mobile_')?'Mobile demo':user;
  $('dashboard').after($('membership'));
  $('compare').onclick=()=>{
    $('membership').hidden=!$('membership').hidden;
    $('compare').setAttribute('aria-expanded',!$('membership').hidden);
    if(!$('membership').hidden)$('membership').scrollIntoView({block:'start'});
  };
  for(const id of ids.filter(id=>plans[id].price>plan.price)){
    const button=document.createElement('button');
    button.dataset.upgrade=id;
    button.textContent=(id==='agent'?'Become a Business Partner':'Upgrade to Professional')+' · ₹'+plans[id].price;
    button.onclick=()=>checkout(id);
    $('upgrades').append(button);
  }
  if(role==='agent')agentDesk($('desk'),user);
  $('buy').onclick=()=>checkout();
  renderWallet();
  drafts();
  window.addEventListener('focus',async()=>{
    const next=await request('state').catch(()=>null);
    if(!next)return;
    if(next.user!==user||next.role!==role)return reload();
    if(next.account.version>state.account.version){
      state.account=next.account;
      renderWallet();
    }
    drafts();
  });
}

async function drafts(){
  try{
    const list=await profileRecords(scope,'getAll');
    $('saved').textContent=list.length;
    $('recent').textContent=list.length?'':'Save a draft in the editor to pick it up here.';
    for(const draft of list.sort((a,b)=>b.updated-a.updated).slice(0,5)){
      const a=document.createElement('a');
      a.href=studio+'#draft='+draft.id;
      a.className='line';
      a.textContent=draft.title||'Untitled';
      const date=document.createElement('small');
      date.textContent=new Date(draft.updated).toLocaleDateString();
      a.append(date);
      $('recent').append(a);
    }
  }catch{$('saved').textContent='—';$('recent').textContent='Local storage unavailable.'}
}
function renderWallet(){
  const {balance,spent,history}=state.account;
  $('balance').textContent=balance;
  $('spent').textContent=spent;
  $('history').textContent=history.length?'':'Buy credits or upgrade to start your first document.';
  for(const item of history){
    const line=document.createElement('div');
    line.className='line';
    const label=document.createElement('span');
    label.textContent=item.label;
    const when=document.createElement('small');
    when.textContent=new Date(item.time*1000).toLocaleString();
    label.append(when);
    const amount=document.createElement('b');
    amount.textContent=(item.delta>0?'+':'')+item.delta;
    if(item.delta>0)amount.className='yes';
    line.append(label,amount);
    $('history').append(line);
  }
}
const form=$('purchase'),dialog=form.closest('dialog');
let order,guard,busy=false;
function lock(value){
  busy=value;
  for(const input of form.elements)input.disabled=value;
}
function received(n){return n+Math.floor(n*plan.bonus/100)}
async function checkout(target){
  if(busy)return;
  guard=context();
  order=null;
  $('failure').textContent='';
  $('packs').replaceChildren();
  $('total').textContent='';
  $('decline').hidden=!target;
  $('checkout').textContent=target?plans[target].name+' membership':'Buy credits';
  $('confirm').textContent=target?'Simulate successful payment':'Confirm test purchase';
  $('recipient').textContent='Preparing test checkout…';
  dialog.showModal();
  if(target){
    lock(true);
    try{
      order=(await request('order',{...guard,target})).order;
      const next=plans[order.target];
      $('recipient').textContent='₹'+order.price+' for one simulated month · '+next.included+' included credits. '+(target==='agent'?'Partner approval is automatic after payment confirmation.':'Your upgrade starts after payment confirmation.');
      $('total').textContent='New balance · '+(state.account.balance+next.included)+' credits';
    }catch(e){dialog.close();$('error').textContent=e.message}
    finally{lock(false)}
  }else{
    $('recipient').textContent=plan.name+' · '+(plan.bonus?plan.bonus+'% bonus, rounded down to whole credits':'Select a pack');
    $('packs').innerHTML=Object.entries(packs).map(([n,price],i)=>`<label><input type="radio" name="pack" value="${n}" ${i?'':'checked'}>${received(+n)} credits <b>₹${price}</b></label>`).join('');
    form.onchange();
  }
}
form.onchange=()=>$('total').textContent='New balance · '+(state.account.balance+received(Number(form.elements.pack.value)))+' credits';
async function finish(outcome){
  if(busy)return;
  if(!order&&outcome==='cancel'){dialog.close();return}
  lock(true);
  try{
    const result=order?await request('payment',{...guard,id:order.id,outcome}):
      await request('buy',{...guard,count:Number(form.elements.pack.value)});
    dialog.close();
    if(result.role!==role)return reload();
    state.account=result.account;
    renderWallet();
  }catch(e){
    $('failure').textContent=e.message;
    $('confirm').hidden=$('decline').hidden=true;
    $('cancel').textContent='Close';
    $('cancel').onclick=()=>{dialog.close();reload()};
  }finally{lock(false)}
}
form.onsubmit=e=>{e.preventDefault();finish('success')};
$('decline').onclick=()=>finish('failed');
$('cancel').onclick=()=>finish('cancel');
dialog.oncancel=e=>{e.preventDefault();if($('confirm').hidden)reload();else finish('cancel')};
