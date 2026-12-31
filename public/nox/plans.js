export const enabled=['thrunox-website-staging.onrender.com','localhost','127.0.0.1'].includes(location.hostname);
export async function request(action,fields={}){
  const response=await fetch('/api/nox-wallet.php',{
    method:'POST',signal:action==='state'?AbortSignal.timeout(15000):undefined,headers:{'Content-Type':'application/json','X-Nox':'wallet'},
    body:JSON.stringify({action,...fields})
  });
  const result=await response.json();
  if(!response.ok)throw Error(result.error);
  return result;
}
export const state=enabled?await request('state').catch(()=>null):null;
export const role=state?.role||'';
export const plan=state?.plans[role];
export const scope=role?(state.user==='demo'?'-demo-normal':'-profile-'+state.user):'';
export const basic='rent rent-receipt nda offer invoice freelance experience resignation name residence loss noc complaint quote leave'.split(' ');
export const allowed=id=>role!=='normal'||basic.includes(id);
const path='/nox/login/?v=desk3';
function refresh(){
  for(const a of document.querySelectorAll('[data-wallet-link]'))
    a.textContent=plan?(state.user.startsWith('mobile_')?'Mobile demo':state.user)+' · '+plan.name+' · '+state.account.balance+' credits':'Log in';
}
export function openPlans(message){
  const box=document.createElement('dialog');
  box.style.cssText='width:min(410px,90vw);padding:24px;border:none;border-radius:16px;color:#14213a;background:white;font:15px/1.6 Manrope,sans-serif';
  box.innerHTML=`<strong>NOX · Test wallet</strong><p></p><a style="color:#774d05;font-weight:bold" href="${path}" target="_blank" rel="noopener">${plan?'Dashboard & upgrades':'Log in'} ↗</a> <button style="float:right">Close</button>`;
  box.querySelector('p').textContent=message;
  box.querySelector('button').onclick=()=>box.close();
  box.onclose=()=>box.remove();
  document.body.append(box);
  box.showModal();
}
export async function consume(feature,count=1){
  if(!enabled)return true;
  if(!plan){openPlans('Log in to start a template. Return here and refresh after signing in.');return false}
  try{
    const result=await request('use',{feature,count,role,user:state.user,version:state.account.version});
    state.account=result.account;
    refresh();
    return true;
  }catch(error){
    openPlans(error.message);
    return false;
  }
}
if(enabled){
  for(const link of document.querySelectorAll('#noxMobileAccount,.nox-desktop-account,.exec-bar a[href="/e-stamp/drafts/"]')){
    link.href=path;
    if(link.classList.contains('nox-desktop-account'))link.lastChild.textContent=plan?'Dashboard':'Log in';
  }
  const panel=document.querySelector('#nox-account-panel');
  if(panel)panel.innerHTML=`<a data-wallet-link href="${path}"></a> · <a href="/e-stamp/drafts/">E-Stamp drafts</a>`;
  const header=document.querySelector('#myDrafts')?.closest('header');
  if(header){
    const bar=document.createElement('div');
    bar.className='nox-wallet-bar';
    bar.style.cssText='background:#fff6e5;color:#493411;text-align:center;padding:9px;font-size:13px';
    bar.innerHTML=`<a style="color:inherit;font-weight:800;text-decoration:underline" data-wallet-link href="${path}"></a> · Test mode · 1 credit per new draft · Reopen free`;
    header.after(bar);
  }
  refresh();
  window.addEventListener('focus',async()=>{
    const latest=await request('state').catch(()=>null);
    if(latest&&latest.role===role&&latest.user===state.user&&plan&&latest.account.version>state.account.version){
      state.account=latest.account;
      refresh();
    }
  });
}
