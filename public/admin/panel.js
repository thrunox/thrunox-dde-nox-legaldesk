import {describe,journeyViewer} from './journey.js';
import {updateDaily,setPage,reviewReport} from './daily.js?v=3';
import {preview} from './report.js?v=4';
const $=id=>document.getElementById(id);
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const date=t=>new Date(t*1000).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST';
const endpoint='/api/admin_api.php?action=operations';
let data,site='LegalDesk',feature='',view='events',limit=15,shown=[],changes=[],admin=[],loading=false;
function modal(title,html,wide=false){
  $('modal').classList.toggle('wide',wide);
  $('title').textContent=title;
  $('content').innerHTML=html;
  $('modal').showModal();
  $('modal').scrollTop=0;
}
$('close').onclick=()=>$('modal').close();
$('logout').onclick=async()=>{await fetch('/api/admin_api.php?action=logout');location.href='./'};
async function request(url,options){
  const response=await fetch(url,options);
  if(response.status===401) location.href='./';
  if(!response.ok) throw Error('Request failed');
  return response.json();
}
async function post(op,body=new FormData()){
  body.set('op',op);
  return request(endpoint,{method:'POST',headers:{'X-Admin-Token':data.token},body});
}
function areas(paths){
  const tags=new Set();
  if (!paths.length) tags.add('Shared');
  for(const path of paths){
    const [,folder,sub]=path.split('/');
    if(folder==='nox'){
      if(sub==='login') tags.add('Membership');
      const name=data.sites.LegalDesk.features.find(f=>f.toLowerCase().replace(' ','-')===sub);
      tags.add(name||({tools:'PDF tools',hero:'Home'}[sub])||'Home');
    }else if(folder==='e-stamp') tags.add(sub==='drafts'?'Drafts':'E-stamp');
    else if(folder==='admin'||sub==='admin_api.php') tags.add('Admin');
    else if(folder==='api'&&sub==='nox-sign.php') tags.add('E-sign');
    else if(folder==='api'&&sub==='nox-wallet.php'){tags.add('Login');tags.add('Membership')}
    else if(folder==='api'&&sub==='inquiry.php') tags.add('Contact');
    else if(folder==='support'||folder==='roadmap') tags.add(folder==='support'?'Support':'Roadmap');
    else if(folder==='index.html') ['About','Services','Industries','Innovation','Careers','Contact'].forEach(t=>tags.add(t));
    else if(folder==='dde') tags.add('Home');
    else tags.add('Shared');
  }
  return [...tags];
}
function buildChanges(){
  changes=[];
  const rows=new Map(data.changes.map(row=>[row.hash,row]));
  for(const row of rows.values()){
    const tags=areas(row.paths);
    changes.push({...row,tags,action:row.subject,feature:'Commit',actor:row.author,source:row.hash,images:row.images||[],notes:[]});
  }
  for(const e of data.evidence){
    const commit=changes.find(c=>c.hash===e.hash&&c.feature==='Commit');
    const entry=e.kind==='Push'?{hash:e.hash,feature:'Push',tags:commit?.tags||['Shared'],paths:commit?.paths||[],action:e.reference,actor:'Admin record',source:e.hash,time:e.time,images:[],notes:[]}:commit;
    if(!entry) continue;
    if(e.kind==='Push') changes.push(entry);
    if(e.kind==='Commit') entry.notes.push(e.reference+' · added '+date(e.time)+(e.ip?' · '+e.ip:''));
    if(e.ip) entry.ip=e.ip;
    if(e.image) entry.images.unshift({url:endpoint+'&image='+e.image,caption:e.reference});
  }
  changes.sort((a,b)=>b.time-a.time);
}
async function refresh(full=false){
  if(loading) return;
  loading=true;
  try{
    data={...data,...await request(endpoint+(full||!data?'&history=1':'&poll=1'))};
    await describe(Object.values(data.sites).flatMap(s=>s.events));
    if(full||!changes.length) buildChanges();
    admin=data.admin.map(r=>({time:Date.parse(r.timestamp_utc)/1000,feature:'Admin',result:r.status,action:r.event.replaceAll('_',' ')+' · '+r.status,actor:r.session_ref,ip:r.client_ip,forwarded:r.x_forwarded_for,agent:r.user_agent,source:r.detail}));
    render();
  }catch{ $('status').textContent='Update failed. Refresh to retry.' }
  finally{loading=false}
}
function records(type){
  const needle=$('search').value.toLowerCase(), hours=+$('period').value;
  const list=type==='events'?data.sites[site].events:type==='changes'?changes:admin;
  return list.filter(r=>{
    if(hours&&r.time<data.time-hours*3600) return false;
    if(type==='changes'){
      if(feature?!r.tags.includes(feature):!r.tags.includes('Shared')&&!r.tags.some(t=>data.sites[site].features.includes(t))) return false;
    } else if(type==='events'&&feature&&feature!==r.feature) return false;
    return !needle||[r.label,r.city,r.action,r.feature,r.actor,r.visitor,r.ip,r.forwarded,r.source,r.paths,r.notes].join(' ').toLowerCase().includes(needle);
  });
}
const sum=a=>a.reduce((x,y)=>x+y,0);
function render(){
  if(!data) return;
  const s=data.sites[site],total=sum(Object.values(s.counts));
  $('status').textContent=(!data.writable?'Storage unavailable · ':data.paused?'Browser tracking paused · ':'Updated ')+date(data.time)+(data.storage==='Supabase'?' · Supabase':'');
  document.querySelectorAll('[data-site]').forEach(b=>b.classList.toggle('on',site===b.dataset.site));
  document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',view===b.dataset.view));
  updateDaily({data,site,escape,date,select,modal,post,refresh});
  $('active').onclick=()=>people(Object.entries(s.active).map(([visitor,feature])=>({visitor,feature,actor:s.events.find(e=>e.visitor===visitor&&e.time>=data.time-300)?.actor})),true);
  $('people').hidden=view!=='events';
  $('people').onclick=()=>people(shown);
  $('traffic').onclick=()=>modal('Page views per minute','<p>Host load average (1, 5, 15 min) · '+(data.load?data.load.map(n=>n.toFixed(2)).join(' / '):'Unavailable on this server')+'</p><p>Page views exclude API traffic.</p>'+s.views.map((n,i)=>'<p>'+date(data.time-(14-i)*60)+' · '+n+' views</p>').join(''));
  const audit=view==='admin', history=view==='changes';
  document.querySelector('.layout').classList.toggle('audit',audit);
  document.querySelector('aside small').textContent=history?'Filter changes by feature':'Events in the last 24 hours';
  const names=s.features.filter(f=>history||f!=='Admin');
  $('features').innerHTML=['',...names].map(f=>{
    const count=history?'':'<span>'+(f?s.counts[f]||0:total)+'</span>';
    return '<button data-f="'+f+'" class="'+(feature===f?'on':'')+'">'+(f||'All features')+count+'</button>';
  }).join('');
  $('search').placeholder=history?'Search commits and pushes…':audit?'Search admin audit…':'Search name, city, template or feature…';
  $('period').querySelector('[value="168"]').hidden=view==='events';
  $('period').querySelector('[value="0"]').hidden=view==='events';
  if(view==='events'&&$('period').value==='0') $('period').value='24';
  shown=records(view);
  $('summary').textContent=shown.length+' records · '+(view==='events'?'Latest 500 events in 24h · browser clicks and server actions':view==='changes'?'File-based grouping · shared files appear in both sites · pushes dated by entry':'Both sites · latest 500 admin actions · server peer IP');
  $('rows').innerHTML=shown.slice(0,limit).map((r,i)=>{
    const image=r.images?.[0];
    return '<button class="record" data-row="'+i+'"><span class="tag">'+escape(r.result||r.feature)+'</span><span>'+escape(r.result?r.action.split(' · ')[0]:r.label||r.action)+'<small>'+escape([date(r.time),r.actor||r.visitor,r.city,r.hash?r.hash.slice(0,8):r.source,r.ip||(r.hash?'IP unavailable':'')].filter(Boolean).join(' · '))+'</small></span>'+(image?'<img loading="lazy" alt="Change screenshot" src="'+escape(image.url)+'">':r.hash?'<small>No screenshot ›</small>':r.visitor?'Journey ›':'›')+'</button>';
  }).join('')||'<div class="empty"><strong>No matching records</strong><p>Try another feature or time range.</p></div>';
  $('more').hidden=shown.length<=limit;
}
function select(type,f=''){
  feature=f; view=type; limit=15; $('search').value=''; $('period').value='0';render();
}
$('sites').onclick=e=>{if(e.target.dataset.site){site=e.target.dataset.site;select('events')}};
$('features').onclick=e=>{
  const f=e.target.closest('button')?.dataset.f;
  if(f!==undefined) select(view==='changes'?'changes':'events',f);
};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>select(b.dataset.view,view==='admin'||feature==='Admin'||b.dataset.view==='admin'?'':feature));
$('search').oninput=$('period').onchange=()=>{limit=15;render()};
$('more').onclick=()=>{limit+=25;render()};
$('refresh').onclick=()=>refresh(true);
const journey=journeyViewer({modal,request,endpoint,escape});
function people(rows,active=false){
  const browsers=[...new Set(rows.map(r=>r.visitor))];
  modal(active?'Active browsers':'Visitor journeys','<p>'+(active?'Browsers seen in the last five minutes':'One entry per browser in the filtered activity list')+'</p><div id="peopleList">'+browsers.map((id,i)=>{
    const group=rows.filter(r=>r.visitor===id);
    const names=[...new Set(group.map(e=>e.actor).filter(Boolean))];
    return '<button class="record" data-person="'+i+'"><strong>'+escape(names.join(', ')||'Guest or unknown')+'</strong><span>'+escape(group[0].feature)+'<small>'+escape(id)+(active?'':' · '+group.length+' steps')+'</small></span>Journey ›</button>';
  }).join('')+'</div>'+(rows.length?'':'<p>No browsers found.</p>'),true);
  $('peopleList').querySelectorAll('button').forEach(b=>b.onclick=()=>journey(browsers[+b.dataset.person]));
}
$('rows').onclick=e=>{
  const row=shown[e.target.closest('button')?.dataset.row];
  if(!row) return;
  if(row.visitor)return journey(row.visitor,row.actor||'');
  modal(row.feature,'<h3>'+escape(row.action)+'</h3><p>'+date(row.time)+(row.actor?' · '+escape(row.actor):'')+'</p><p>'+escape(row.source)+'</p>'+
    (row.forwarded?'<p>Forwarded IP (unverified) · '+escape(row.forwarded)+'</p>':'')+
    (row.agent?'<p>'+escape(row.agent)+'</p>':'')+

    (row.ip||row.hash?'<p>'+(row.hash?'Admin-supplied IP':'Server peer IP')+' · '+escape(row.ip||'Not recorded')+'</p>':'')+
    (row.hash?'<p>'+escape(row.notes.join(' / '))+'</p><details><summary>'+row.paths.length+' changed files</summary>'+row.paths.map(p=>'<p>'+escape(p)+'</p>').join('')+'</details>'+
    (row.images.length?row.images.map(img=>'<img src="'+escape(img.url)+'" alt="Change screenshot"><p>'+escape(img.caption)+'</p>').join(''):'<p>No screenshot recorded.</p>')+'<button id="attach">Add evidence or record push</button>':''),!!row.hash);

  if(row.hash) $('attach').onclick=()=>evidence(row.hash);
};
function evidence(hash){
  modal('Record change evidence','<p>'+hash+'</p><form id="entry"><select name="kind"><option>Commit</option><option>Push</option></select><label>Source or push reference, including original date<input name="reference" maxlength="140" required></label><label>Verified source IP, if available<input name="ip"></label><label>Screenshot · PNG up to 5 MB and 16 megapixels<input name="shot" type="file" accept="image/png"></label><p>Use trusted logs only. Entries are retained in the audit history.</p><button class="primary">Save evidence</button><p id="error"></p></form>');
  $('entry').onsubmit=async e=>{
    e.preventDefault();
    const body=new FormData(e.target);body.set('hash',hash);
    e.submitter.disabled=true;
    try{await post('evidence',body);$('modal').close();await refresh(true)}
    catch{$('error').textContent='Check the IP, source and PNG. A commit needs an IP or screenshot.';e.submitter.disabled=false}
  };
}
$('controls').onclick=()=>{
  if(!data)return;
  const op=data.paused?'resume':'pause';
  modal('Admin controls','<h3>Admin login attempts · both sites</h3><p>'+admin.filter(r=>r.time>data.time-86400&&r.action.startsWith('login')).length+' recorded in the last 24 hours, from the latest 500 admin events.</p><button id="access">View login attempts</button><p>Browser tracking covers both sites. Pausing stops new browser events. Server and admin audit records continue.</p><button id="toggle">'+(data.paused?'Resume':'Pause')+' browser tracking</button>');
  $('access').onclick=()=>{
    $('modal').close();setPage('records');select('admin');
    $('period').value='24';$('search').value='login';render();
  };
  $('toggle').onclick=async()=>{try{await post(op);$('modal').close();await refresh()}catch{$('toggle').textContent='Could not save. Retry'}};
};
$('report').onclick=report;
function report(){
  if(!data)return;
  const options={metrics:'Site overview',review:'Daily review, trust checks and improvements',events:'User activity',changes:'Commits and pushes',admin:'Admin audit · both sites',ip:'IP addresses',files:'Changed file paths',images:'Screenshots'};
  modal('Create PDF','<p>'+site+' · '+(feature||'All features')+' · '+$('period').selectedOptions[0].textContent+' · filters apply to activity and audit lists only</p><form id="options">'+Object.entries(options).map(([k,v])=>'<label><input type="checkbox" name="'+k+'" '+(['metrics','review',view].includes(k)?'checked':'')+'> '+v+(['events','changes','admin'].includes(k)?' ('+records(k).length+')':'')+'</label>').join('')+'<button class="primary">Preview PDF</button><p id="error"></p></form>');
  $('options').onsubmit=async e=>{
    e.preventDefault();
    const opts=Object.fromEntries(new FormData(e.target));
    if(!opts.metrics&&!opts.review&&!opts.events&&!opts.changes&&!opts.admin){$('error').textContent='Choose at least one section.';return}
    const s=data.sites[site];
    e.submitter.disabled=true;
    try{
      await preview({opts,site,review:reviewReport(),filter:(feature||'All features')+' / '+$('period').selectedOptions[0].textContent+' / '+date(data.time),
        metrics:Object.keys(s.active).length+' active browsers (5 min)   /   '+sum(s.views)+' views (15 min)   /   '+sum(Object.values(s.counts))+' events (24 h)',
        lists:[['events','User activity · latest 500 in 24h'],['changes','Commits and recorded pushes'],['admin','Admin audit · both sites']].map(([k,name])=>[k,name,records(k)])},date,modal,report,bytes=>{
          const body=new FormData();
          if(data.storage==='Supabase'){
            body.set('site',site);
            body.set('pdf',new Blob([bytes],{type:'application/pdf'}),'activity.pdf');
          }
          return post('report',body);
        },data.storage==='Supabase');
    }catch{if($('error')){$('error').textContent='Preview failed. Check screenshot availability or reduce the range.';e.submitter.disabled=false}}
  };
}
await refresh(true);
if(location.search.includes('view=admin')){select('admin');setPage('records')}
if(location.search.includes('report=changes')){select('changes');setPage('records');report()}
setInterval(()=>{if(!document.hidden&&!$('modal').open)refresh()},30000);
