import {next,visible} from './guide-steps.js';
import {catalog as allTemplates,categories} from './templates/catalog.js';
const catalog=allTemplates.filter(t=>!t.custom);

const host=document.createElement('nox-guide');
const root=host.attachShadow({mode:'open'});
const face=`<svg viewBox="0 0 60 60" aria-hidden="true">
<circle cx="30" cy="30" r="29" fill="#f5ce86"/>
<path d="M30 9v6" stroke="#173352" stroke-width="3"/><circle cx="30" cy="8" r="3" fill="#173352"/>
<rect x="6" y="25" width="48" height="13" rx="5" fill="#173352"/>
<rect x="10" y="14" width="40" height="34" rx="14" fill="#fff"/>
<rect x="14" y="19" width="32" height="22" rx="10" fill="#132943"/>
<path d="M23 27v3m14-3v3m-10 4q3 3 6 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
<path d="M25 49l5 4 5-4" stroke="#132943" stroke-width="3" fill="none"/></svg>`;
root.innerHTML=`<link rel="stylesheet" href="/nox/guide.css">
<button id="launch" aria-label="Ask NOX for help" aria-controls="panel" aria-expanded="false">${face}<span>Ask NOX</span></button>
<div id="bubble" hidden><button id="offer">Need help with the next step?</button><button id="dismiss" aria-label="Dismiss tip">×</button></div>
<article id="panel" role="dialog" aria-label="NOX guide" hidden>
<header>${face}<div><b>NOX</b><small>Your document guide</small></div><button id="close" aria-label="Close guide">×</button></header>
<main><div id="reply" aria-live="polite"></div><div id="choices"></div></main>
<div class="bar"><button id="now">Next step</button><button id="home">All tasks</button><button id="memory">Memory</button></div>
<form><input maxlength="180" placeholder="Try “make my PDF smaller”" autocomplete="off" aria-label="Ask about a NOX task"><button>Ask</button></form>
<small id="hint">On-device help · Keep personal details out of questions.</small>
</article>`;
const $=id=>root.getElementById(id);
const main=root.querySelector('main'),field=root.querySelector('input');
const base='/nox/',gallery=base+'templates/',demo=base+'demo/?mode=upload&flow=';
const key='nox-guide-progress-v1';
let ignored='',saved={},storage=true,mode='',tools=[],pointed,timer,tipTimer,last='',waiting=false;
try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{};if(typeof saved!=='object')saved={}}catch{storage=false}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(saved))}catch{storage=false}
}
const ready=fetch('/nox/guide-catalog.php',{cache:'no-cache'}).then(r=>r.json()).then(list=>{
  tools=list.filter(item=>item.url.startsWith(base));
}).catch(()=>{tools=[]});
const decisions=fetch('/nox/guide-decisions.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>[]);
async function updates(){
  say('Product updates','Choose a question to see the current product guidance.','updates');
  const notes=await decisions;
  if(mode!=='updates')return;
  if(!notes.length)return option('Browse current tasks',()=>menu());
  for(const item of notes)option(item.title,()=>{
    say(item.title,item.answer);
    option('More updates',updates);option('Help on this screen',guide);
  });
}
function node(tag,txt){const el=document.createElement(tag);el.textContent=txt;return el}
function say(title,body,view='menu'){
  mode=view;
  $('reply').replaceChildren(node('h2',title),node('p',body));
  $('choices').replaceChildren();main.scrollTop=0;
}
function option(label,fn,primary=false){
  const b=node('button',label);b.type='button';b.onclick=fn;
  if(primary)b.className='primary';
  $('choices').append(b);return b;
}
function link(label,url,primary=false){
  if(!url.startsWith('/nox/')&&!url.startsWith('/e-stamp/'))return;
  const a=node('a',label+' →');a.href=url;
  if(primary)a.className='primary';
  // Keep an in-progress file and any editor state in the current tab.
  const away=!/^\/nox\/(index\.php)?$/.test(location.pathname);
  if(away){a.target='_blank';a.rel='noopener';a.textContent=label+' ↗';a.title='Open in a new tab'}
  a.onclick=()=>{if(!saved.off){ignored=currentRoute();saved.last=url;saved.step='Open the workspace';persist()}close(false)};
  $('choices').append(a);
}
function clearPoint(){pointed?.remove();pointed=null;clearTimeout(timer)}
function close(focus=true){
  $('panel').hidden=true;$('launch').hidden=false;host.removeAttribute('expanded');
  $('launch').setAttribute('aria-expanded','false');field.value='';mode='';
  if(focus)$('launch').focus({preventScroll:true});
}
function point(target){
  clearPoint();close(false);
  if(!target?.isConnected||!target.getClientRects().length){open();return}
  target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
  if(target.matches('button,input,select,textarea,a,summary'))target.focus({preventScroll:true});
  const overlay=document.createElement('div');pointed=overlay;
  overlay.style.cssText='position:fixed;z-index:2147482999;border:3px solid #c28318;border-radius:12px;pointer-events:none;box-shadow:0 0 0 4px #f8d98870';
  (document.querySelector('dialog[open]:modal')||document.body).append(overlay);
  function place(){
    if(pointed!==overlay)return;
    const r=target.getBoundingClientRect();
    if(!r.width||!r.height){clearPoint();return}
    Object.assign(overlay.style,{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px',boxSizing:'border-box'});
    requestAnimationFrame(place);
  }
  place();timer=setTimeout(clearPoint,4500);waiting=true;
}
function guide(){
  const info=next();last=info.title+'|'+info.tip;
  say(info.title,info.tip,'step');
  if(info.target){
    option('Show me where',()=>point(next().target),true);
    if(visible('#studio')){
      if(visible('#bulkOpen'))option('Make multiple copies',()=>point(visible('#bulkOpen')));
      if(visible('#save'))option('Keep my work',()=>point(visible('#save')));
    }
    if(visible('#editor .assistant'))option('Ask about agreement wording',()=>point(visible('#chat-input')||visible('#assistant-toggle')));
    option('I’m stuck',stuck);
  }else menu(true);
}
function open(){
  clearPoint();$('bubble').hidden=true;$('launch').hidden=true;
  $('panel').hidden=false;host.setAttribute('expanded','');$('launch').setAttribute('aria-expanded','true');
  guide();$('close').focus({preventScroll:true});
}
function stuck(){
  const error=visible('[aria-invalid=true],input:invalid:not([type=password]),textarea:invalid,select:invalid',document.querySelector('dialog[open]:modal')||document);
  say('Let’s narrow it down','What is stopping you?');
  if(error)option('Show the first field to check',()=>point(error),true);
  option('The button is grey',()=>{
    say('Check what is missing','Finish required fields, check page ranges and read any review notice. Decide for yourself whether to confirm. If a file is processing, wait for it to finish.');
    option('Show my next step',guide,true);
  });
  option('My file won’t open',()=>{
    say('Check the file','Look at the file type and size limit beside the picker. For PDF edits, use an unlocked, unsigned copy. Keep the original.');
    option('Find a conversion tool',()=>group('Convert Documents'));
    option('Back to my step',guide);
  });
  option('I cannot find my document',documents);
  option('Help me choose a tool',()=>menu());
}
function documents(){
  say('Where did you save it?','Local drafts and copies stay in the browser that saved them. Downloaded files are in your device’s Downloads folder.');
  if(visible('#myDrafts'))option('Show My Documents',()=>point(visible('#myDrafts')));
  else link('My Documents',gallery+'#drafts');
  link('Account stamp drafts','/e-stamp/drafts/');
  link('Track execution',base+'#manage');
}
function menu(home=false){
  if(!home)say('Choose a task','What would you like to do?');
  if(saved.last&&!saved.off)option('Return to my last task',memory,true);
  option('Create or use a template',templates);
  option('Edit or check a PDF',toolkit);
  option('Stamp or sign a document',execute);
  option('Find a saved document',documents);
  option('What’s new and how it works',updates);
  if(home&&visible('[data-open-inspector]'))option('Inspect a PDF',()=>point(visible('[data-open-inspector]')));
}
function templates(){
  say('Where are you starting?','Pick a ready-made example, write a new template or import the text from Word.');
  option('Browse '+catalog.length+' examples',()=>{
    say('What is this for?','Choose a category or type a name like “rental agreement”.');
    for(const name of categories)option(name,()=>matches(catalog.filter(t=>t.group===name),[]));
  });
  if(visible('#createTemplate'))option('Show Create template',()=>point(visible('#createTemplate')));
  else link('Create or import a template',gallery+'#create-template');
  option('Make many copies from a spreadsheet',()=>{
    say('One document per row','Open the template first. Choose Bulk PDF, download its field sheet, then fill one row per copy. Check every preview before creating the ZIP.');
    if(visible('#bulkOpen'))option('Show Bulk PDF',()=>point(visible('#bulkOpen')),true);
    else link('Choose a template',gallery,true);
  });
  link('Open the gallery',gallery);
}
function execute(){
  say('What do you need?','Stamping is a preview. Signing can send a sandbox test invitation after you confirm. Select a route and I’ll guide you.');
  for(const [route,name] of [['stamp','eStamp preview'],['sign','eSign sandbox'],['both','Stamp then sign']]){
    option(name,()=>{
      const local=visible('#ld-'+route);
      const summary=visible('#panel details:has(.consent) summary, #dialogBody details:has(.consent) summary');
      say(name,'Do you already have a PDF? You can also start with a template. Keep personal details out of the guide.');
      if(local&&!local.disabled)option('Show this choice',()=>point(local),true);
      if(summary)option('Use the PDF on this page',()=>point(summary),true);
      if(visible('#studio'))option('Help me finish this template',guide);
      const send=visible('#sign,#handoff [data-flow="'+route+'"],[data-merge-flow="'+route+'"]');
      if(send)option('Use this finished PDF',()=>point(send),true);
      link('I have a PDF',demo+route);
      option('I need a template',templates);
      if(route!=='sign')link('Estimate stamp costs','/e-stamp/');
    });
  }
}

function toolkit(){
  say('What should change?','Choose a goal or describe it in your own words.');
  if(!tools.length){
    link('Open PDF Tools',base+'#nox-tools');
    ready.then(()=>{if(mode==='toolkit'&&tools.length)toolkit()});
    mode='toolkit';
  }
  for(const name of new Set(tools.map(t=>t.group)))option(name,()=>group(name));
  if(visible('[data-open-inspector]'))option('Inspect a PDF',()=>point(visible('[data-open-inspector]')));
}
function group(name){matches([],tools.filter(t=>t.group===name))}
function matches(templatesFound,toolsFound){
  say('Choose the closest match','Select a task to see how to start.');
  for(const t of toolsFound)option(t.name,()=>{
    say(t.name,t.help);
    if(currentRoute()===t.url)option('Guide me here',guide,true);
    else link('Open '+t.name,t.url,true);
    option('See other tools',toolkit);
  });
  for(const t of templatesFound)option(t.title,()=>{
    say(t.title,t.summary+' Preview it first, then choose Use this template.');
    link('Preview template',gallery+'#template='+t.id,true);
    option('Browse templates',templates);
  });
}
async function ask(input){
  const q=input.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  if(/\b(what s new|updates?|latest|changes|decisions)\b/.test(q)&&!q.includes('compare'))return updates();
  const note=(await decisions).find(item=>item.topics.split(' ').some(term=>q.split(' ').includes(term)&&term.length>4));
  if($('panel').hidden)return;
  if(note&&!/\b(upload|saved|preview|sign|stamp|sandbox)\b/.test(q)){
    say(note.title,note.answer);option('Help on this screen',guide);option('All tasks',()=>menu());return;
  }
  if(!q||/\b(next step|where am i|what to do|what do i do|what next|what s next)\b/.test(q))return guide();
  if(/\b(stuck|error|failed|disabled|grey|problem|cannot|confused|wrong)\b/.test(q))return stuck();
  if(/\b(memory|forget|remember|resume|last task)\b/.test(q))return memory();
  if(/\b(download|downloads)\b/.test(q)){
    const target=visible('#panel a[download],#download,.download,#batchLink,#noxMobileDownload,#org-files a,#sp-output-list a,#report');
    if(target){say('Save a copy','Check the preview and choose the download button. Look in Downloads on your device.');return option('Show download',()=>point(target),true)}
    if(visible('#studio'))return guide();
  }
  if(/\b(saved|drafts?|track|my documents|downloads?)\b/.test(q)&&!q.includes('watermark'))return documents();
  if(/^(next|here|now|help)$/.test(q))return guide();
  if(/\binspect/.test(q)&&visible('[data-open-inspector]'))return point(visible('[data-open-inspector]'));
  if(/\b(create|new|import|upload|make) (a |my |custom )?template\b/.test(q))return templates();
  if(/\b(watermark|stamp text|stamp logo)\b/.test(q)&&tools.length)return matches([],tools.filter(t=>t.name==='Watermark'));
  if(/\b(e?stamp(ing)?|e?sign(ing)?|signature[s]?|invite|signer|signers)\b/.test(q))return execute();
  if(/\b(bulk|excel|spreadsheet|csv)\b/.test(q))return templates();
  if(/\b(logo|brand|branding|letterhead|clause|clauses)\b/.test(q)){
    const clause=q.includes('clause');
    const target=visible(clause?'#panel .row button':'#brandProfile')||visible('#steps button:nth-child(2)');
    say(clause?'Reuse a clause':'Company branding',clause?'In Customize, choose Save as clause beside a section. Open My clauses to insert it again.':'Choose Brand profile in the gallery or Company branding in Customize. Add your logo and check the PDF preview.');
    if(target)option('Show me where',()=>point(target));
    else link('Open Templates',gallery);
    return;
  }
  if(/\b(ocr|searchable)\b/.test(q)&&!tools.some(t=>/ocr|searchable/i.test(t.name))){
    say('Scan recognition','OCR and searchable PDF creation are still upcoming. You can compare scans visually or turn photos into a PDF.');
    option('Show available tools',toolkit);return;
  }
  const aliases=[
    [/smaller|shrink|reduce|compress/,'Compress PDF'],[/combine|merge|join/,'Merge PDF'],
    [/separate|split|divide/,'Split PDF'],[/\bremove pages?|delete/,'Delete Pages'],
    [/extract/,'Extract Pages'],[/sideways|rotate|upside/,'Rotate Pages'],[/reorder|rearrange|move pages/,'Rearrange'],
    [/page number|pagination/,'Pagination'],[/checksum|hash|sha/,'Verify File Hash'],
    [/difference|compare|changed/,'Compare PDF'],[/pdf (to |into |as )?(word|doc)/,'PDF to DOC'],
    [/pdf (to |into |as )?(image|jpg|png|photo)/,'PDF to Image'],
    [/jpg|jpeg|png|photos?|images?/,'Image to PDF'],[/word|docx/,'DOC to PDF']
  ];
  const exact=tools.find(t=>t.name.toLowerCase()===q);
  const alias=aliases.find(([pattern])=>pattern.test(q));
  const found=exact||tools.find(t=>t.name===alias?.[1]);
  if(found)return matches([],[found]);
  const terms=q.split(' ').filter(k=>k.length>1&&!/^(the|my|please|can|pdf|make|want|need|how|do|you|to|help|me|an|some|for|with|create|templates?|document|use|file|is|new|edit|this|in|and|of|find|open)$/.test(k));
  if(!terms.length)return /template|create|document/.test(q)?templates():toolkit();
  const rank=(list,info)=>list.map(t=>{
    const [name,detail]=info(t).map(x=>x.toLowerCase());
    return [t,terms.reduce((score,word)=>score+(name.includes(word)?4:detail.includes(word)?1:0),0)];
  }).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0]);
  const a=rank(catalog,t=>[t.title,t.group+' '+t.summary]);
  const b=rank(tools,t=>[t.name,t.keywords+' '+t.help]);
  if(a.length||b.length)return matches(a,b);
  say('Let’s find the right task','I can guide you through NOX features. Choose a starting point or try “rent agreement” or “split PDF”.');
  option('Help on this screen',guide,true);option('Choose a task',()=>menu());
}
function currentRoute(){
  const path=location.pathname.replace(/index\.(php|html)$/,'');
  if(path===base+'templates/')return location.hash==='#drafts'&&!visible('#studio')?gallery+'#drafts':gallery;
  if(path===base+'demo/'){
    const flow=['stamp','sign','both'].find(k=>document.getElementById('ld-'+k)?.getAttribute('aria-pressed')==='true');
    return flow?demo+flow:base+'demo/?mode=upload';
  }
  if(['/e-stamp/','/e-stamp/drafts/'].includes(path))return path;
  if(path===base+'review/')return path+'?tool='+(visible('#hashOptions')?'hash':'compare');
  if(path===base+'optimize/')return path+'?tool='+(document.getElementById('watermark')?.getAttribute('aria-pressed')==='true'?'watermark':'compress');
  const here=path+location.search+(location.hash==='#tool-merge'?location.hash:'');
  return tools.find(t=>t.url===here)?.url;
}
function known(){
  return [...tools,...catalog.map(t=>({name:t.title,url:gallery+'#template='+t.id})),
    ...[[gallery,'Templates'],[gallery+'#drafts','My Documents'],[gallery+'#create-template','Create template'],
      [demo+'stamp','eStamp'],[demo+'sign','eSign'],[demo+'both','eStamp + eSign'],[base+'demo/?mode=upload','Execution preview'],
      ['/e-stamp/','Estimate'],['/e-stamp/drafts/','Account drafts'],[base+'#manage','Tracking']].map(([url,name])=>({url,name}))];
}
function remember(info){
  if(saved.off||visible('dialog[open]'))return;
  const route=currentRoute();
  if(!route||ignored===route||saved.last===route&&saved.step===info.title)return;
  ignored='';saved.last=route;saved.step=info.title;persist();
}
function memory(){
  const task=known().find(t=>t.url===saved.last);
  say('Guide memory',(!storage?'Storage unavailable. Changes last only in this tab. ':'')+
    (saved.off?'Memory is off. ':task?'Last task · '+task.name+' — '+saved.step+'. ':'No recent task. ')+
    'I remember the latest workspace and step on this browser. Save your draft separately. Reopening a tool may require choosing the file again.');
  if(task&&!saved.off){
    if(currentRoute()===task.url)option('Guide this page',guide,true);
    else link('Reopen '+task.name,task.url,true);
    if(task.url.startsWith(gallery))link('Find saved drafts',gallery+'#drafts');
  }
  option(saved.off?'Enable memory':'Turn off and clear memory',()=>{
    saved={off:!saved.off,quiet:!!saved.quiet};persist();memory();
  });
  option(saved.quiet?'Show help suggestions':'Mute help suggestions',()=>{
    saved.quiet=!saved.quiet;persist();$('bubble').hidden=true;memory();
  });
  option('Clear last task',()=>{ignored=currentRoute();saved={off:!!saved.off,quiet:!!saved.quiet};persist();memory()});
}
$('launch').onclick=$('offer').onclick=open;
$('close').onclick=()=>close();
$('dismiss').onclick=()=>{$('bubble').hidden=true;waiting=false};
$('now').onclick=guide;$('home').onclick=()=>menu();$('memory').onclick=memory;
root.querySelector('form').onsubmit=async e=>{
  e.preventDefault();const question=field.value;field.value='';await ready;
  if(!$('panel').hidden)ask(question);
};
root.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key==='Escape'&&!$('panel').hidden){e.preventDefault();e.stopPropagation();close()}
});
function suggest(){
  if(saved.quiet||!$('panel').hidden||document.hidden||document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))return;
  root.getElementById('offer').textContent=waiting?'Ready for the next step?':location.pathname==='/nox/'?'Hi, I’m NOX. Need help?':'Need help with the next step?';
  $('bubble').hidden=false;
}
function sync(){
  const modal=Array.from(document.querySelectorAll('dialog[open]:modal')).at(-1);
  const parent=modal||document.body;
  if(host.parentElement!==parent){
    host.toggleAttribute('popup',!!modal);
    parent.append(host);
  }
  const info=next(),signature=info.title+'|'+info.tip;
  remember(info);
  if(mode==='step'&&signature!==last)guide();
  if(waiting&&signature!==last){clearPoint();suggest();waiting=false}
}
function schedule(){
  clearTimeout(timerSync);timerSync=setTimeout(sync,140);
}
let timerSync;
const observer=new MutationObserver(schedule);
observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','disabled','aria-pressed','data-view','aria-invalid']});
for(const event of ['input','change','click'])document.addEventListener(event,e=>{
  if(e.target===host)return;
  if(e.type==='input')clearPoint();
  $('bubble').hidden=true;schedule();
  clearTimeout(tipTimer);tipTimer=setTimeout(suggest,45000);
},true);
document.addEventListener('invalid',()=>{schedule();setTimeout(suggest,300)},true);
window.addEventListener('hashchange',schedule);
window.addEventListener('storage',e=>{
  if(e.key===key)try{saved=JSON.parse(e.newValue)||{}}catch{}
});
sync();ready.then(sync);
tipTimer=setTimeout(suggest,location.pathname==='/nox/'?4500:30000);
