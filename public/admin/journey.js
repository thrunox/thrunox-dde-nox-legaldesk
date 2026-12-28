let titles;
export async function describe(events){
  if(!titles && events.some(e=>e.feature==='Templates')){
    try{
      const {catalog}=await import('../nox/templates/catalog.js?v=phase3');
      titles=new Map(catalog.map(t=>[t.id,t.title]));
    }catch{ /* Keep the recorded catalog ID when the public catalog is offline. */ }
  }
  for(const e of events){
    const [verb,id]=e.action.split(' · ');
    const title=e.feature==='Templates' && titles?.get(id);
    e.item=title?title+' ('+id+')':e.tool||'';
    e.label=title?verb+' · '+title+' ('+id+')':e.tool&&!e.action.includes(e.tool)?e.tool+' · '+e.action:e.action;
  }
}
const unique=values=>[...new Set(values)];
export function journeyViewer({modal,request,endpoint,escape}){
  let version=0;
  return async function open(visitor,focus=''){
    const current=++version;
    modal('Visitor journey','<div id="visitorMap">Loading activity…</div>',true);
    const root=document.getElementById('visitorMap');
    try{
      const {events,limited}=await request(endpoint+'&journey='+encodeURIComponent(visitor));
      await describe(events);
      if(current!==version||!root.isConnected)return;
      if(!events.length){root.textContent='No recorded steps for this browser in the last 24 hours.';return}
      const people=unique(events.map(e=>e.actor).filter(Boolean));
      const features=unique(events.map(e=>e.feature));
      const clock=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'});
      let selected='',item='',person=people.includes(focus)?focus:'';
      function draw(){
        const rows=events.filter(e=>!person||e.actor===person);
        const last=rows.at(-1);
        const locations=unique(rows.filter(e=>e.city).map(e=>e.city+' · '+e.locationSource));
        const groups=features.filter(f=>rows.some(e=>e.feature===f));
        const branch=rows.filter(e=>!selected||e.feature===selected);
        const items=selected?unique(branch.map(e=>e.item).filter(Boolean)):[];
        const steps=item?branch.filter(e=>e.item===item):branch;
        root.innerHTML='<div class="jHead"><div><strong>'+escape(person||'All activity on this browser')+'</strong><small>Browser '+escape(visitor)+' · Last 24 hours · Both sites</small></div><button id="jRefresh">↻ Refresh</button></div>'+
          '<div class="jFacts"><div>Recorded city<strong>'+escape(locations.join(' / ')||'Unknown')+'</strong></div><div>Latest server peer IP<strong>'+escape(last?.ip||'Unavailable')+'</strong></div><div>Recorded actions<strong>'+rows.length+' across '+groups.length+' features</strong></div></div>'+
          (people.length?'<div class="jPeople"><span>Show steps for</span>'+['',...people].map((name,i)=>'<button data-person="'+i+'" aria-pressed="'+(person===name)+'">'+escape(name||'Whole browser')+'</button>').join('')+'</div>':'')+
          '<div class="jMap"><div><button class="jRoot" data-branch="-1" aria-pressed="'+(!selected)+'">All features · '+rows.length+'</button><div class="jBranches">'+
          groups.map((f,i)=>'<button data-branch="'+i+'" aria-pressed="'+(selected===f)+'">'+escape(f)+' <b>'+rows.filter(e=>e.feature===f).length+'</b></button>').join('')+'</div></div>'+
          '<div class="jSteps"><strong>'+escape(selected||'All steps')+' · Oldest first · IST</strong>'+
          (items.length?'<select id="jItem" aria-label="Filter by template or tool"><option value="">All '+(selected==='Templates'?'templates':'tools')+' and steps</option>'+items.map(name=>'<option '+(name===item?'selected':'')+'>'+escape(name)+'</option>').join('')+'</select>':'')+'<ol>'+
          steps.map(e=>'<li><details><summary><small>'+escape(clock.format(e.time*1000))+' · '+escape(e.site)+' / '+escape(e.feature)+'</small>'+escape(e.label)+'<small>'+escape(e.actor||'Guest or unknown')+' · '+escape(e.source)+'</small></summary><div>'+escape(e.city?e.city+' · '+e.locationSource:'Location unknown')+'<br>Server peer IP · '+escape(e.ip||'Unavailable')+'</div></details></li>').join('')+'</ol></div></div>'+
          '<p>Names are demo sign-ins. A browser may be shared. The peer IP can belong to a proxy. Location is not a verified address.</p>'+
          (limited?'<p>Some activity may be missing. Up to 2,000 recent steps are shown.</p>':'');
        const filter=root.querySelector('#jItem');
        if(filter)filter.onchange=()=>{item=filter.value;draw();root.querySelector('#jItem').focus()};
        root.querySelector('#jRefresh').onclick=()=>open(visitor,person);
        root.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>{person=people[+b.dataset.person-1]||'';item=selected='';draw()});
        root.querySelectorAll('[data-branch]').forEach(b=>b.onclick=()=>{selected=groups[+b.dataset.branch]||'';item='';draw()});
      }
      draw();
    }catch{root.textContent='Unable to load the journey. Close and try again.'}
  }
}
