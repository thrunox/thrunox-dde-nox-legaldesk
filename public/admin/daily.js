const $=id=>document.getElementById(id);
const paths={
  people:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M22 21v-2a4 4 0 0 0-3-4 M16 3a4 4 0 0 1 0 8',
  pulse:'M2 12h5l3-9 4 18 3-9h5',
  target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 0h4v4',
  shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6L12 2ZM8 12l3 3 5-6',
  flag:'M5 22V4q4-3 8-1t7 0v11q-3 2-7 0t-8 0',
  graph:'M4 20V10m8 10V4m8 16v-6',
  check:'M4 12l5 5L20 6',
  warn:'M12 3 2 21h20L12 3Zm0 6v5m0 3v.5',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2'
};
const icon=(name,tone='mint')=>'<i class="badge '+tone+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg></i>';
const rate=v=>v===null?'—':v+'%';
const total=o=>Object.values(o).reduce((a,b)=>a+b,0);
const value=(w,k)=>k==='rate'?rate(w.rate):k==='repeated'?total(w.repeats):w[k];
const labels={today:"Today's overview",work:'Improvements',trust:'Data Trust Centre',records:'Activity'};
let page='today',context;
function show(next,scroll=true){
  page=next;
  for(const id of ['today','daily','trust','work','records','metrics']){
    $(id).hidden=!(id===page || (page==='today'&&['metrics','daily','records'].includes(id)) || (page==='records'&&id==='metrics'));
  }
  $('heading').textContent=labels[page];
  $('feedTitle').hidden=page!=='today';
  document.querySelector('nav').querySelectorAll('button').forEach(b=>{
    b.classList.toggle('on',b.dataset.page===page);
    b.setAttribute('aria-pressed',String(b.dataset.page===page));
  });
  if(scroll)window.scrollTo(0,0);
}
const head=(title,code,tone,action='')=>'<div class="bar"><h3>'+icon(code,tone)+title+'</h3>'+action+'</div>';
const btn=(label,attrs)=>'<button class="link" '+attrs+'>'+label+' →</button>';
function row(title,body,attrs,code='check',tone='mint'){
 return '<button class="item" '+attrs+'>'+icon(code,tone)+'<span><b>'+title+'</b><small>'+body+'</small></span><strong>›</strong></button>';
}
function trustChecks(data,s,date){
 const w=s.today;
 const missing=w.started-w.done;
 return [
  ['Activity collection',data.paused?'Browser tracking is paused. Open Controls to resume.':data.limited?'A daily file reached the collection limit. Check available storage.':w.browser?w.browser+' browser actions recorded. Last activity '+date(w.last)+'.':'Waiting for a browser to send its first action.',data.paused||data.limited?'Review':w.browser?'Ready':'Waiting'],
  ['Storage',data.writable?'The server can write to the activity folder.':'Activity cannot be saved. Ask the site administrator to check permissions.',data.writable?'Ready':'Review'],
  ['Possible duplicates',w.possibleCopies?w.possibleCopies+' identical actions from the same browser in the same second. These may be retries. Both records are retained.':w.visitors?'No identical actions recorded in the same second.':'No activity to compare.',w.possibleCopies?'Review':w.visitors?'Ready':'Waiting'],
  ['Record format',data.invalid?data.invalid+' unreadable records were skipped across both sites.':'No unreadable records found in the files checked across both sites.',data.invalid?'Review':'Ready'],
  ['Journey coverage',w.started?w.done+' of '+w.started+' browsers reached the next step. '+missing+' have no matching finish yet. This can include people still working.':'No starts recorded. Completion cannot be estimated yet.',w.started>=10?'Measured':'Limited'],
  ['Evidence sources',w.server+' server records and '+w.browser+' browser reports. Server results verify actions such as sign-in. A click alone cannot verify a payment or signature.','Info'],
  ['Service verification','Payment and signing providers are not connected for reconciliation. Test purchases and signing selections are excluded from real transaction totals.','Not connected']
 ];
}
function findings(data,w,desk,checks){
 const list=[];
 if(checks.some(([, ,state],i)=>state==='Review'&&i!==2))list.push(['Check collection before relying on totals','A data check needs attention. Review it before comparing results.','trust','Review data collection']);
 if(desk&&w.failed)list.push(['Check unsuccessful sign-ins',w.failed+' declined out of '+(w.failed+w.success)+' demo attempts. Try the sign-in instructions with a new user.','Login','Review sign-in instructions']);
 const repeated=Object.keys(w.repeats)[0];
 if(repeated)list.push(['Check repeated clicks in '+repeated,w.repeats[repeated]+' browser sessions used the same control at least three times within five seconds. Check for slow responses.',repeated,'Test repeatedly clicked controls in '+repeated]);
 if(w.started>=10&&w.rate<70)list.push([desk?'Review the first draft experience':'Review the inquiry form',(w.started-w.done)+' of '+w.started+' browsers have no matching finish. Check whether the next step is clear.',desk?'Templates':'Contact',desk?'Make saving a first draft easier':'Simplify the inquiry form']);
 if(w.possibleCopies)list.push(['Check possible duplicate records',w.possibleCopies+' repeated action(s) within the same second. Confirm whether one click is being counted twice.','trust','Check for duplicate events']);
 return list;
}
export function reviewReport(){
 const {data,site,date,details:{w,tasks,metricNames,suggestions}}=context;
 const s=data.sites[site];
 return [
  [metricNames.rate+' · last 24 hours',rate(w.rate)+' ('+w.done+' of '+w.started+'). Previous 24 hours · '+rate(s.previous.rate)],
  ['Where to focus',...(suggestions.length?suggestions.map(([title,desc])=>title+' · '+desc):['No alert thresholds reached.'])],
  ['Data Trust Centre',...trustChecks(data,s,date).map(([k,v,status])=>k+' ('+status+') · '+v)],
  ['Improvements',...(tasks.length?tasks.map(t=>t.title+' · '+t.owner+' · '+t.stage+' · '+metricNames[t.metric]+(t.before?' · Before '+value(t.before,t.metric):'')+(t.after?' · After '+value(t.after,t.metric)+' · '+t.note:'')):['No changes recorded.'])]
 ];
}
function renderDaily(){
 const {data,site,escape,date}=context;
 const s=data.sites[site],w=s.today,old=s.previous,desk=site==='LegalDesk';
 const tasks=data.tasks.filter(t=>t.site===site);
 const checks=trustChecks(data,s,date),warnings=checks.filter(c=>c[2]==='Review').length;
 const suggestions=findings(data,w,desk,checks);
 const tryLink=desk?'<a href="/nox/templates/" target="_blank" rel="noopener">Open Templates ↗</a>':'<a href="/#contact" target="_blank" rel="noopener">Open Contact ↗</a>';
 const first=desk?'Started a template':'Opened an inquiry form',last=desk?'Saved a draft':'Sent an inquiry';
 const metricNames={rate:desk?'Draft save rate':'Inquiry completion rate',failed:'Declined demo sign-ins',repeated:'Repeated clicks by browser and feature',visitors:'Browsers with activity'};
 const metric=(title,n,caption,art,tone,attrs)=>'<button '+attrs+'>'+icon(art,tone)+'<span>'+title+'</span><b>'+n+'</b><small>'+caption+'</small></button>';
 const spark='<div class="chart" aria-hidden="true">'+s.views.map(n=>'<i style="height:'+Math.max(4,100*n/Math.max(...s.views,1))+'%"></i>').join('')+'</div>';
 $('metrics').innerHTML=metric('Active now',Object.keys(s.active).length,'Browsers in the last 5 min','people','mint','id="active"')+
 metric('Website traffic',s.views.reduce((a,b)=>a+b,0),'Page views in 15 min','pulse','blue','id="traffic"')+
 metric(metricNames.rate,rate(w.rate),w.started?w.done+' of '+w.started+' browsers · 24h':'No starts yet','target','violet','data-go="journey"')+
 metric('Data trust',warnings?warnings+' to review':!w.browser?'Waiting':w.started<10?'Limited':'Checked','View all data checks','shield',warnings?'amber':'mint','data-page="trust"');
 $('traffic').insertAdjacentHTML('beforeend',spark);

 $('priorities').innerHTML=head('Where to focus','flag','amber','<span class="pill">Rule based</span>')+
 (suggestions.length?suggestions.map(([t,desc],i)=>row(t,desc,'data-finding="'+i+'"','warn','amber')).join(''):
 row(w.visitors?'No alert thresholds reached':'Start with one customer journey',w.visitors?'Check the steps people take before deciding what to change.':desk?'Open Templates, start an agreement and save it to see your first result.':'Open the Contact page to start measuring the inquiry journey.','data-go="journey"','target','mint'))+
 (!w.started?'<p class="quiet">'+tryLink+' &nbsp; Refresh here after trying the steps.</p>':w.started<10?'<p class="quiet">Fewer than 10 starts. Wait for more activity before judging the completion rate.</p>':'')+
 '<div class="bar foot">'+btn('How the rules work','data-go="rules"')+'<button data-new>+ Add improvement</button></div>';
 const stages=[['Browsers with activity',w.visitors,''],[first,w.started,desk?'Templates':'Contact'],[last,w.done,desk?'Templates':'Contact']];
 $('journey').innerHTML=head('Customer journey','graph','violet','<small>Last 24 hours</small>')+
 stages.map(([t,n,f],i)=>'<button class="stage" data-feature="'+f+'"><span>'+t+'</span><b>'+n+'</b><i><u style="width:'+100*n/(w.visitors||1)+'%"></u></i></button>').join('')+
 '<div class="bar foot"><small>Previous 24 hours · '+(old.started?rate(old.rate)+' ('+old.done+' of '+old.started+')':'No starts recorded')+'</small>'+btn('How we count','data-go="explain"')+'</div>';
 const ranking=Object.entries(s.counts).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $('popular').innerHTML=head('Most used features','pulse','blue','<small>Actions · 24h</small>')+
 (ranking.length?ranking.map(([f,n])=>'<button class="rank" data-feature="'+f+'">'+f+'<span>'+n+' &nbsp; ›</span></button>').join(''):'<p class="quiet">Feature usage will appear after your first visit.</p>')+btn('View all activity','data-page="records"');
 const taskCard=t=>row(escape(t.title),escape(t.owner)+' · '+(t.stage==='Measuring'&&data.time>=t.released+86400?'Ready to review':t.stage)+' · '+metricNames[t.metric],'data-task="'+t.id+'"',t.stage==='Reviewed'?'check':'clock',t.stage==='Reviewed'?'mint':'blue');
 const pending=tasks.filter(t=>t.stage!=='Reviewed');
 $('progress').innerHTML=head('Improvement tracker','check','mint',btn('View all','data-page="work"'))+
 (pending.slice(0,3).map(taskCard).join('')||'<p class="quiet">No open improvements. Choose one difficulty to remove, assign a person and check the result tomorrow.</p>')+
 '<button data-new>+ Add improvement</button>';
 $('trust').innerHTML='<div class="intro">Check what you can rely on before making a decision. Figures cover the last 24 hours unless stated otherwise.</div><div class="pair">'+checks.map(([title,desc,state])=>'<article class="block">'+head(title,state==='Review'?'warn':state==='Ready'?'shield':'clock',state==='Review'?'amber':state==='Ready'?'mint':'blue','<span class="pill">'+state+'</span>')+'<p>'+desc+'</p></article>').join('')+
 '<article class="block">'+head('How advice is generated','flag','blue','<span class="pill">AI off</span>')+'<p>Local rules look for repeated clicks, failed sign-ins and incomplete journeys. No AI service receives this activity.</p>'+btn('See thresholds','data-go="rules"')+'</article></div>';
 $('work').innerHTML='<article class="block">'+head('One change at a time','flag','mint','<button class="primary" data-new>+ Add improvement</button>')+
 '<p>Choose a measure. When the change goes live, save the previous 24 hours as your starting point. Review a full day of results before closing the task.</p>'+
 (tasks.map(taskCard).join('')||'<div class="empty">No improvements recorded for this site yet.</div>')+'</article>';
 context.details={tasks,metricNames,suggestions,w,desk};
 show(page,false);
}
export function updateDaily(params){
 context=params;
 renderDaily();
}
export function setPage(next){show(next)}
function jump(id){
 show('today',false);
 $(id).scrollIntoView({behavior:'smooth',block:'center'});
 $(id).focus({preventScroll:true});
}
function explore(feature){
 show('records');
 context.select('events',feature);
}
function rules(){
 context.modal('How the rules work','<p>Review sign-in when there is at least one declined demo login. Check a control when one browser clicks it three times in five seconds.</p><p>When at least 10 browsers start and fewer than 70% finish, the journey is flagged for review. These starting thresholds are guides. They do not tell us why someone left.</p><p>Identical actions from the same browser and feature in the same second are possible duplicates. Data warnings take priority.</p>');
}
function explain(){
 const {desk}=context.details;
 context.modal('How we count','<p>Each browser is counted once per 24-hour window. Active now includes recent heartbeats. The journey counts browsers with a recorded action.</p><p>'+(desk?'A browser must start a template and then save a draft for the same template.':'A browser must open Contact or the quick inquiry form and then submit an inquiry confirmed by the server.')+'</p><p>Completion is the share of starts with a matching finish. Missing steps can mean someone is still working, changed device or blocked tracking. A dash means there were no starts.</p>');
}
function taskForm(title='',metric='rate'){
 const {modal,escape,details:{metricNames,desk}}=context;
 modal('Add improvement','<form id="changeForm"><label>What will you improve?<input name="title" maxlength="140" required value="'+escape(title)+'" placeholder="Make the next step easier to find"></label><label>Who will follow up?<input required name="owner" maxlength="45" placeholder="Name or team"></label><label>What will you measure?<select name="metric">'+Object.entries(metricNames).filter(([k])=>desk||k!=='failed').map(([k,v])=>'<option value="'+k+'" '+(k===metric?'selected':'')+'>'+v+'</option>').join('')+'</select></label><button class="primary">Save improvement</button><p role="alert"></p></form>');
 bindSave();
}
function bindSave(task){
 const {post,refresh,site}=context;
 $('changeForm').onsubmit=async e=>{
   e.preventDefault();
   const form=e.currentTarget,body=new FormData(form);
   body.set('site',site);
   if(task){body.set('id',task.id);body.set('stage',task.stage)}
   e.submitter.disabled=true;
   try{await post('improvement',body);$('modal').close();show('work');await refresh()}
   catch{form.querySelector('p[role=alert]').textContent='Could not save. Check the fields and make sure this change isn’t already listed. Refresh if someone else updated it.';e.submitter.disabled=false}
 };
}
function taskDetail(t){
 const {data,modal,date,escape,details:{w,metricNames}}=context;
 const done=t.stage==='Reviewed',released=!!t.released,ready=data.time>=t.released+86400;
 const display=window=>value(window,t.metric)+(t.metric==='rate'?' ('+window.done+' of '+window.started+')':'');
 let html='<p>'+escape(t.owner)+' · '+t.stage+' · Added '+date(t.created)+'</p><h3>'+metricNames[t.metric]+'</h3>';
 if(released){
   const after=t.after||w;
   html+='<p>24 hours before release on '+date(t.released)+'<br><b>'+display(t.before)+'</b></p>';
   html+=ready?'<p>24 hours ending '+date(t.reviewed||data.time)+'<br><b>'+display(after)+'</b></p><p>Compare similar days. Changes in traffic or tracking can also affect this result.</p>':'<p>Review from '+date(t.released+86400)+' after a full day of activity.</p>';
   if(t.beforeIssue||(t.afterIssue??(data.paused||data.invalid||data.limited))||(t.metric==='rate'&&(t.before.started<10||after.started<10)))html+='<p class="quiet">Limited evidence. Check the Data Trust Centre before drawing conclusions.</p>';
 }else html+='<p>Current 24 hours · '+display(w)+'</p><p>Mark this only after the change has been released. This saves the starting figures.</p>';
 if(done)html+='<p>Review · '+escape(t.note)+'</p>';
 else if(!released||ready)html+='<form id="changeForm">'+(released?'<label>What happened and what comes next?<textarea required maxlength="250" name="note"></textarea></label>':'')+'<button class="primary">'+(released?'Save review':'Mark as released')+'</button><p role="alert"></p></form>';
 modal(t.title,html);
 if($('changeForm'))bindSave(t);
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button||!context)return;
 const d=button.dataset;
 if(d.page)show(d.page);
 if(d.feature!==undefined)explore(d.feature);
 if(d.go==='journey'||d.go==='priorities')jump(d.go);
 if(d.go==='routine')context.modal('Your daily review','<p>1. Check data quality and read today’s findings.</p><p>2. Choose one customer difficulty and assign an owner.</p><p>3. Mark the change when released. Come back after 24 hours and record what happened.</p>'+btn('Open improvements','data-open-work'));
 if('openWork' in d){$('modal').close();show('work')}
 if(d.go==='rules')rules();
 if(d.go==='explain')explain();
 if('new' in d)taskForm();
 if(d.task)taskDetail(context.details.tasks.find(t=>t.id===d.task));
 if(d.finding!==undefined){
   const [title,description,f,task]=context.details.suggestions[d.finding];
   context.modal(title,'<p>'+description+'</p><p>This is a signal to investigate. Ask a customer or try the step before changing it.</p><div class="actions"><button id="inspect">View evidence</button><button class="primary" id="plan">Plan improvement</button></div>');
   $('inspect').onclick=()=>{$('modal').close();f==='trust'?show('trust'):explore(f)};
   $('plan').onclick=()=>taskForm(task,f==='Login'?'failed':title.includes('clicks')?'repeated':'rate');
 }
});
