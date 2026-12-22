import {pageGuide} from './guide-context.js?v=welcome-1';
import {character,movable} from './character.js?v=welcome-1';
import {next,visible} from './guide-steps.js?v=execute-2';
import {catalog as allTemplates,categories} from './templates/catalog.js';
const catalog=allTemplates.filter(t=>!t.custom);

const host=document.createElement('nox-guide');
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<link rel="stylesheet" href="/nox/guide.css?v=quiet-ui1">
<button id="launch" draggable="false" title="NOX Guide · Drag to move" aria-label="NOX Guide for help. Use arrow keys to move or Home to reset." aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home" aria-controls="panel" aria-expanded="false">${character('desk')}<span>NOX Guide</span></button>
<div id="bubble" hidden><button id="offer"><span id="greeting">Hi! Need help?</span><small>Tap for steps · Drag NOX to move</small></button><button id="dismiss" aria-label="Dismiss tip">×</button></div>
<article id="panel" role="dialog" aria-label="NOX guide" hidden>
<header id="mast">
  <div class="portrait" aria-hidden="true">${character('chat')}</div>
  <div class="identity"><b>NOX<svg viewBox="0 0 26 24" aria-hidden="true"><path d="M10 1Q11 11 20 12Q11 13 10 23Q9 13 0 12Q9 11 10 1M21 0Q22 5 26 5Q22 6 21 10Q20 6 16 5Q20 5 21 0"/></svg></b>
  <small id="specialty"></small></div>
  <svg class="papers" viewBox="0 0 88 94" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <g transform="rotate(-12 40 45)" stroke="#97bce2" stroke-width="1.4">
      <rect x="14" y="15" width="43" height="58" rx="5" fill="#203f66"/>
      <path d="M20 24h12m-12 6h14M20 36h12"/>
    </g>
    <g transform="rotate(9 52 47)">
      <path d="M30 17q0-5 5-5h26l13 13v44q0 5-5 5H35q-5 0-5-5Z" fill="#fff8e7"/>
      <path d="M61 12v10q0 3 3 3h10" fill="#e8b85f"/>
      <path d="M38 23h14" stroke="#223e62" stroke-width="3"/>
      <path d="M38 32h27m-27 6h24m-24 6h16" stroke="#98acc3" stroke-width="2"/>
      <path d="M37 63q9-17 10-9t-7 10q12-9 11-4t8 0" stroke="#385883" stroke-width="1.6"/>
    </g>
    <circle cx="66" cy="65" r="17" fill="#fbd58e" stroke="#132947" stroke-width="2"/>
    <path id="emblem" transform="translate(55 54) scale(.92)" stroke="#122c4b" stroke-width="2.2"/>
    <path d="M12 66q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8M19 3q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5" fill="#ffd685"/>
  </svg>
  <button id="close" aria-label="Close guide">×</button>
</header>
<main><div id="trail"><button id="back" hidden>‹ Back</button><span id="context"></span></div><div tabindex="-1" id="reply" aria-live="polite"></div><div id="choices"></div></main>
<div class="bar"><button id="now">My step</button><button id="home">All tasks</button><button id="memory">Memory</button></div>
</article>`;
const $=id=>root.getElementById(id);
const main=root.querySelector('main');
const base='/nox/',gallery=base+'templates/',demo=base+'demo/?mode=upload&flow=';
const key='nox-guide-progress-v1';
const arrival=new URL(location.href);
let following=arrival.searchParams.get('noxGuide')==='1';
if(following){
  arrival.searchParams.delete('noxGuide');
  history.replaceState(history.state,'',arrival);
}
let screen,previous=[],lastTarget,stepNumber=1;
let welcomeTimer, pendingWelcome=false, lastPage='', recentInput=0;
const welcomeDelay=2400, idleDelay=26000;
let ignored='',saved={},storage=true,mode='',tools=[],pointed,timer,tipTimer,last='';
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
  const view=screen;
  const notes=await decisions;
  if(mode!=='updates'||screen!==view||$('choices').childElementCount)return;
  if(!notes.length)return option('Browse current tasks',()=>menu());
  for(const item of notes)option(item.title,()=>{
    say(item.title,item.answer);
    option('More updates',updates);option('Help on this screen',guide);
  });
}
function node(tag,txt){const el=document.createElement(tag);el.textContent=txt;return el}
const icons={
  stamp:'M4 21h16M4 17v-2q0-2 2-2h4c0-3-2-4-2-7a4 4 0 0 1 8 0c0 3-2 4-2 7h4q2 0 2 2v2z',
  convert:'M3 7h17l-4-4m5 14H4l4 4',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  template:'M5 3h14v18H5z M9 8h6M9 12h6M9 16h3',
  pdf:'M4 20l5-1L21 7l-4-4L5 15z M14 6l4 4M4 20h16',
  sign:'M3 17q8-20 9-12t-8 13q9-8 8-3t5-1l4 2M4 21h16',
  folder:'M3 19V5h7l2 3h9v11zM3 11h18',
  info:'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0M12 11v6M12 7v.5',
  aim:'M2 12h5m10 0h5M12 2v5m0 10v5M20 12a8 8 0 1 0-16 0 8 8 0 0 0 16 0M11 12h2',
  done:'M4 12l5 5L20 6',
  next:'M9 5l7 7-7 7',
  external:'M5 19L19 5M7 5h12v12'
};
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',icons[name]);svg.append(path);return svg;
}
function go(render,save=true){
  if(save&&screen&&screen!==render)previous.push(screen);
  if(!save)previous=[];
  screen=render;render();
  if(!$('panel').hidden)$('reply').focus({preventScroll:true});
}
const specialties={
  home:['Your document guide','pdf'],pdf:['Your PDF guide','pdf'],
  convert:['File conversion','convert'],review:['Review & verify','search'],
  template:['Your template guide','template'],folder:['My documents','folder'],
  stamp:['eStamp preview','stamp'],sign:['eSign sandbox','sign'],
  execute:['Stamp & sign','sign'],done:['Walkthrough complete','done']
};
function pageProduct(){
  const path=location.pathname;
  if(path.includes('/templates/'))return location.hash==='#drafts'&&!visible('#studio')?'folder':'template';
  if(path.includes('/e-stamp/'))return 'stamp';
  if(path.includes('/demo/')){
    if(visible('#ld-stamp[aria-pressed=true]'))return 'stamp';
    if(visible('#ld-sign[aria-pressed=true]'))return 'sign';
    return 'execute';
  }
  if(path.includes('/review/'))return 'review';
  if(path.includes('/convert/')||visible('[data-nox-category="Convert"][aria-pressed=true]'))return 'convert';
  if(visible('[data-nox-category="Review & Verify"][aria-pressed=true]'))return 'review';
  if(visible('[data-nox-screen="manage"]'))return 'folder';
  if(visible('[data-nox-screen="toolkit"]'))return 'pdf';
  if(visible('#noxInspectorDialog'))return 'review';
  if(['#services','#execute'].includes(location.hash))return 'execute';
  return visible('[data-nox-screen="home"]')||visible('#noxDesktopHero')?'home':'pdf';
}
function brand(product){
  const [label,symbol]=specialties[product];
  $('mast').setAttribute('data-product',product);
  $('specialty').textContent=label;
  $('emblem').setAttribute('d',icons[symbol]);
  $('mast').querySelector('.laptop-mark')?.setAttribute('d',icons[symbol]);
}
function say(title,body,view='menu',product){
  brand(product||(view==='done'?'done':view==='step'?pageProduct():'home'));
  mode=view;
  $('back').hidden=!previous.length;
  $('context').textContent=view==='step'?(following?'Guided step '+stepNumber:'On this page'):view==='done'?'Finished':'Choose an option';
  $('choices').className='';
  for(const id of ['home','now','memory'])$(id).setAttribute('aria-pressed',String(screen===({home:menu,now:guide,memory})[id]));
  $('reply').replaceChildren(node('h2',title),node('p',body));
  $('choices').replaceChildren();main.scrollTop=0;
}
function option(label,fn,primary=false,symbol='',detail=''){
  const b=node('button','');b.type='button';
  b.onclick=()=>screen===memory&&!primary?fn():go(fn);
  const copy=node('span',label);
  if(detail)copy.append(node('small',detail));
  if(symbol)b.append(icon(symbol));
  b.append(copy,icon('next'));
  if(primary)b.className='primary';
  $('choices').append(b);return b;
}
function link(label,url,primary=false,detail=""){
  if(!url.startsWith('/nox/')&&!url.startsWith('/e-stamp/'))return;
  const a=node('a','');
  const destination=new URL(url,location.origin);
  destination.searchParams.set('noxGuide','1');
  a.href=destination.href;
  const copy=node('span',label);
  if(detail)copy.append(node('small',detail));
  if(primary)a.className='primary';
  // Keep an in-progress file and any editor state in the current tab.
  const away=!/^\/nox\/(index\.php)?$/.test(location.pathname);
  if(away){a.target='_blank';a.rel='noopener';copy.append(node('small','Opens in a new tab'))}
  a.append(copy,icon(away?'external':'next'));
  a.onclick=()=>{if(!saved.off){ignored=currentRoute();saved.last=url;saved.step='Open the workspace';persist()}close(false)};
  $('choices').append(a);
}
function clearPoint(){pointed?.remove();pointed=null;clearTimeout(timer)}
function close(focus=true){
  previous=[];screen=null;
  $('panel').hidden=true;$('launch').hidden=false;host.removeAttribute('expanded');
  $('launch').setAttribute('aria-expanded','false');mode='';
  avatar.place();avatar.cheer();
  if(focus)$('launch').focus({preventScroll:true});
}
function point(target){
  clearPoint();close(false);
  following=true;
  const info=currentStep();last=info.signature;lastTarget=info.target;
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
  place();timer=setTimeout(()=>{clearPoint();if(following)promptStep()},4500);
}
function currentStep(){
  const step=next(),context=pageGuide(step);
  const names=(context.choices||[]).map(item=>[item.label,item.url,item.cards?.map(c=>c.url)]);
  const route=location.pathname.includes('/demo/')?document.querySelector('#ld-execution [aria-pressed=true]')?.id:'';
  const signature=JSON.stringify([step.title,context.question,context.tip,names,!!step.final,route]);
  return {...step,...context,signature};
}
function pageChoices(items){
  for(const item of items||[]){
    if(item.cards){
      option(item.label,()=>{
        say(item.question,'Choose a tool to open it with step-by-step guidance.','category',item.cards[0].url.includes('/convert/')?'convert':item.cards[0].url.includes('/review/')?'review':'pdf');
        pageChoices(item.cards);
      },false,'pdf',item.detail);
    }else if(item.url){
      link(item.label,item.url,false,item.detail);
    }else if(item.target){
      option(item.label,()=>{
        const fresh=currentStep().choices?.find(c=>c.label===item.label);
        if(fresh?.target)point(fresh.target);
        else go(guide,false);
      },false,item.symbol,item.detail);
    }
  }
}
function guide(){
  const info=currentStep();last=info.signature;
  lastTarget=info.target;
  say(info.question,info.tip,'step');
  if(info.local){
    if(info.execution)routeOptions();
    pageChoices(info.choices);
    if(!info.execution&&!info.choices.length)option('All tasks',menu);
    if(following)option('End walkthrough',finish,false,'done');
    return;
  }
  if(info.target||info.final){
    if(info.target?.id==='browse-file'&&visible('#editor.ld-upload:not(.ld-loaded)')&&!info.target.disabled){
      const startPdf=id=>{
        const control=visible('#'+id);
        if(!control||control.disabled||visible('#editor.ld-loaded'))return go(guide,false);
        following=true;close(false);control.click();
      };
      option('Choose a PDF',()=>startPdf('browse-file'),true,'folder','Open your file picker');
      if(visible('#sample-file:not(:disabled)'))option('Try a sample PDF',()=>startPdf('sample-file'),false,'template','See how stamping and signing work');
      option('Show me where',()=>point(next().target),false,'aim');
    }else if(info.target)option('Show me where',()=>point(next().target),true,'aim','Highlight the control on this page');
    if(info.target?.id!=='browse-file')pageChoices(info.choices);
    if(info.final)option('I’ve finished',finish,false,'done');
    const download=visible('#panel a[download],#download,.download,#batchLink,#noxMobileDownload,#org-files a,#sp-output-list a,#report');
    if(download&&download!==info.target&&(!visible('dialog[open]')||download.closest('dialog[open]')))option('Show download',()=>point(download),false,'folder');
    if(!visible('dialog[open]')&&visible('#studio')){
      if(visible('#bulkOpen'))option('Make multiple copies',()=>point(visible('#bulkOpen')));
      if(visible('#save'))option('Keep my work',()=>point(visible('#save')));
    }
    option('I’m stuck',stuck,false,'info');
    if(!info.final)option('End walkthrough',finish,false,'done');
  }else menu(true);
}
function finish(){
  following=false;stepNumber=1;clearPoint();clearTimeout(tipTimer);
  previous=[];screen=finish;avatar.cheer();
  say('Walkthrough finished','Check any download or saved draft before leaving. Ending the guide does not submit, sign or save a document.','done');
  option('Choose another task',menu,true);
  option('Find a saved document',documents,false,'folder');
  option('Close guide',()=>close(),false,'done');
}
function open(){
  stopPrompts();
  clearPoint();$('bubble').hidden=true;$('launch').hidden=true;
  $('panel').hidden=false;host.setAttribute('expanded','');$('launch').setAttribute('aria-expanded','true');
  avatar.place();avatar.cheer();go(guide,false);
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
  say('Where did you save it?','Local drafts and copies stay in the browser that saved them. Downloaded files are in your device’s Downloads folder.','menu','folder');
  const download=visible('#panel a[download],#download,.download,#batchLink,#noxMobileDownload,#org-files a,#sp-output-list a,#report');
  if(download)option('Show download',()=>point(download),true,'folder');
  if(visible('#myDrafts'))option('Show My Documents',()=>point(visible('#myDrafts')));
  else link('My Documents',gallery+'#drafts');
  link('Account stamp drafts','/e-stamp/drafts/');
  link('Track execution',base+'#manage');
}
function menu(home=false){
  if(!home)say('What would you like to do?','Pick a task and I’ll walk you through it.');
  $('choices').className='tasks';

  option('Templates',templates,false,'template','Create, customize or fill');
  option('PDF tools',toolkit,false,'pdf','Edit, convert or compare');
  option('Stamp & sign',execute,false,'sign','Preview or test eSign');
  option('My documents',documents,false,'folder','Drafts and downloads');
  if(saved.last&&!saved.off)option('Return to my last task',memory,true);
  option('What’s new & common questions',updates,false,'info');
  if(home&&visible('[data-open-inspector]'))option('Inspect a PDF',()=>point(visible('[data-open-inspector]')));
}
function templates(){
  say('Where are you starting?','Pick a ready-made example, write a new template or import the text from Word.','menu','template');
  option('Browse '+catalog.length+' examples',()=>{
    say('What is this for?','Pick a category to see its templates.','menu','template');
    for(const name of categories)option(name,()=>matches(catalog.filter(t=>t.group===name),[]));
  });
  if(visible('#createTemplate'))option('Show Create template',()=>point(visible('#createTemplate')));
  else link('Create or import a template',gallery+'#create-template');
  option('Make many copies from a spreadsheet',()=>{
    say('One document per row','Open the template first. Choose Bulk PDF, download its field sheet, then fill one row per copy. Check every preview before creating the ZIP.','menu','template');
    if(visible('#bulkOpen'))option('Show Bulk PDF',()=>point(visible('#bulkOpen')),true);
    else link('Choose a template',gallery,true);
  });
  for(const clause of [false,true])option(clause?'Reuse a clause':'Add branding or a logo',()=>{
    const target=visible(clause?'#panel .row button':'#brandProfile')||visible('#steps button:nth-child(2)');
    say(clause?'Reuse a clause':'Company branding',clause?'In Customize, choose Save as clause beside a section. Open My clauses to insert it again.':'Choose Brand profile in the gallery or Company branding in Customize. Add your logo and check the PDF preview.','menu','template');
    if(target)option('Show me where',()=>point(target),true,'aim');
    else link('Open Templates',gallery);
  });
  link('Open the gallery',gallery);
}
function execute(){
  say('What do you need?','Stamping is a preview. Signing can send a sandbox test invitation after you confirm. Select a route and I’ll guide you.','menu','execute');
  routeOptions();
}
function routeOptions(){
  for(const [route,name] of [['stamp','eStamp preview'],['sign','eSign sandbox'],['both','Stamp then sign']]){
    option(name,()=>{
      const local=visible('#ld-'+route);
      const summary=visible('#panel details:has(.consent) summary, #dialogBody details:has(.consent) summary');
      say(name,'Do you already have a PDF? You can also start with a template.','menu',route==='both'?'execute':route);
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
  say('What should change?','Pick a group to see the tools inside.','menu','pdf');
  if(!tools.length){
    link('Open PDF Tools',base+'#nox-tools');
    ready.then(()=>{if(mode==='toolkit'&&tools.length)toolkit()});
    mode='toolkit';
  }
  for(const name of new Set(tools.map(t=>t.group)))option(name,()=>group(name));
  if(visible('[data-open-inspector]'))option('Inspect a PDF',()=>point(visible('[data-open-inspector]')));
}
function group(name){if(!tools.length)return toolkit();matches([],tools.filter(t=>t.group===name))}
function matches(templatesFound,toolsFound){
  say(toolsFound[0]?.group||templatesFound[0]?.group||'Choose a task','Select an option to see how to start.','menu',templatesFound.length?'template':'pdf');
  for(const t of toolsFound)option(t.name,()=>{
    say(t.name,t.help,'menu',t.url.includes('/convert/')?'convert':t.url.includes('/review/')?'review':'pdf');
    if(currentRoute()===t.url)option('Guide me here',guide,true);
    else link('Open '+t.name,t.url,true);
    option('See other tools',toolkit);
  });
  for(const t of templatesFound)option(t.title,()=>{
    say(t.title,t.summary+' Preview it first, then choose Use this template.','menu','template');
    link('Preview template',gallery+'#template='+t.id,true);
    option('Browse templates',templates);
  });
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
  screen=memory;
  say('Guide memory',(!storage?'Storage unavailable. Changes last only in this tab. ':'')+
    (saved.off?'Memory is off. ':task?'Last task · '+task.name+' — '+saved.step+'. ':'No recent task. ')+
    'I remember the latest workspace and step on this browser. Save your draft separately. Reopening a tool may require choosing the file again.');
  if(task&&!saved.off){
    if(currentRoute()===task.url)option('Guide this page',guide,true);
    else link('Reopen '+task.name,task.url,true);
    if(task.url.startsWith(gallery))link('Find saved drafts',gallery+'#drafts');
  }
  option(saved.off?'Enable memory':'Turn off and clear memory',()=>{
    saved={off:!saved.off,quiet:!!saved.quiet};if(saved.off)avatar.reset();persist();memory();
  });
  option(saved.quiet?'Show help suggestions':'Mute help suggestions',()=>{
    saved.quiet=!saved.quiet;persist();$('bubble').hidden=true;memory();
  });
  option('Reset NOX position',()=>{avatar.reset();close()});
  option('Clear last task',()=>{ignored=currentRoute();saved={off:!!saved.off,quiet:!!saved.quiet};persist();memory()});
}
const avatar=movable(host,root,open,()=>!saved.off);
$('offer').onclick=open;
const executeHelp=document.getElementById('exec-help');
if(executeHelp){
  host.setAttribute('execute','');
  executeHelp.hidden=false;
  executeHelp.onclick=open;
  // Give the page back to the user while they read or scroll through a PDF.
  document.addEventListener('scroll',()=>{
    if($('bubble').hidden||!$('panel').hidden)return;
    $('bubble').hidden=true;
  },{capture:true,passive:true});
}
$('choices').addEventListener('click',()=>avatar.cheer(),true);
$('now').addEventListener('click',()=>avatar.cheer());
$('close').onclick=()=>close();
$('dismiss').onclick=()=>{$('bubble').hidden=true;following=false;stepNumber=1;stopPrompts()};
$('back').onclick=()=>{
  const render=previous.pop()||guide;
  screen=null;go(render);
};
$('now').onclick=()=>go(guide,false);
$('home').onclick=()=>go(menu,false);
$('memory').onclick=()=>go(memory,false);
root.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key==='Escape'&&!$('panel').hidden){e.preventDefault();e.stopPropagation();close()}
});
function stopPrompts(){
  clearTimeout(welcomeTimer);clearTimeout(tipTimer);pendingWelcome=false;
}
function welcome(){
  stopPrompts();
  if(saved.quiet||following||host.hasAttribute('popup')||!$('panel').hidden)return;
  pendingWelcome=true;
  welcomeTimer=setTimeout(()=>{
    if(document.hidden)return;
    pendingWelcome=false;
    if(Date.now()-recentInput<1200){
      tipTimer=setTimeout(suggest,idleDelay);
      return;
    }
    suggest();
  },welcomeDelay);
}
function suggest(){
  // Keep the download controls accessible while a scan is selected.
  if(!following && location.pathname.startsWith('/nox/ocr/') && document.querySelector('#source')?.files?.length)return;
  if((!following&&(saved.quiet||host.hasAttribute('popup')||document.activeElement?.matches('input, textarea, select, [contenteditable]')))||!$('panel').hidden||document.hidden||document.activeElement?.matches('input[type=password]'))return;
  if(!$('bubble').hidden)return;
  if(following)return promptStep();
  $('dismiss').setAttribute('aria-label','Dismiss tip');
  $('offer').querySelector('small').textContent='Tap for steps · Drag NOX to move';
  $('greeting').textContent=currentStep().question;
  avatar.wave();
}
function promptStep(){
  if(!following||!$('panel').hidden||document.hidden||document.activeElement?.matches('input[type=password]'))return;
  const info=currentStep();
  $('greeting').textContent=info.question;
  $('dismiss').setAttribute('aria-label','Stop walkthrough prompts');
  $('offer').querySelector('small').textContent=info.final?'Review & finish':'See step '+stepNumber+' · Tap for help';
  avatar.wave();
}
function sync(){
  const modal=Array.from(document.querySelectorAll('dialog[open]:modal')).at(-1);
  const parent=modal||document.body;
  if(host.parentElement!==parent){
    host.toggleAttribute('popup',!!modal);
    parent.append(host);avatar.place();
  }
  const info=currentStep(),signature=info.signature;
  // Identify actual screen changes without using file names or form values.
  const page=[location.pathname,location.search,location.hash,modal?.id,
    document.getElementById('noxDesktopHero')?.dataset?.heroMode,
    document.querySelector('[data-nox-screen]:not([hidden])')?.dataset?.noxScreen,
    info.title].join('|');
  if(page!==lastPage){
    lastPage=page;
    if(!following){
      $('bubble').hidden=true;
      welcome();
    }
  }
  remember(info);
  const changed=signature!==last || (info.target!==lastTarget && lastTarget?.required && !lastTarget.validity?.valueMissing);
  if(changed&&following){
    if(last&&info.title!=='Checking your PDF')stepNumber++;
    clearPoint();
    if($('panel').hidden)promptStep();
  }
  if(changed){
    if(mode==='step')guide();
    else if(mode==='category')go(guide,false);
    if(!following&&!$('bubble').hidden)$('greeting').textContent=info.question;
  }
  last=signature;lastTarget=info.target;
}
function schedule(){
  if(timerSync==null)timerSync=setTimeout(()=>{timerSync=null;sync()},90);
}
let timerSync;
const observer=new MutationObserver(schedule);
observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','disabled','aria-pressed','data-view','data-hero-mode','data-pane','aria-invalid','class','checked']});
for(const event of ['input','change','click'])document.addEventListener(event,e=>{
  if(e.target===host||e.target===executeHelp)return;
  if(e.type==='input'){clearPoint();recentInput=Date.now()}
  $('bubble').hidden=true;
  if(following&&e.type==='click'&&e.target.closest?.('a[download],#download,#report,#batchLink,#noxMobileDownload,.download')){
    setTimeout(()=>{if(following&&next().final)promptStep()},600);
  }
  schedule();
  clearTimeout(tipTimer);tipTimer=setTimeout(suggest,idleDelay);
},true);
document.addEventListener('invalid',()=>{schedule();setTimeout(suggest,300)},true);
window.addEventListener('hashchange',schedule);
window.addEventListener('popstate',schedule);
function resumeGuide(){
  if(document.hidden)return;
  sync();
  if(following)promptStep();
  else if(pendingWelcome)welcome();
}
document.addEventListener('visibilitychange',resumeGuide);
window.addEventListener('pageshow',event=>{
  if(event.persisted){pendingWelcome=true;resumeGuide()}
});
window.addEventListener('storage',e=>{
  if(e.key===key)try{saved=JSON.parse(e.newValue)||{};if(saved.off)avatar.reset()}catch{}
});
sync();ready.then(sync);


if(['thrunox-website-staging.onrender.com','localhost','127.0.0.1'].includes(location.hostname))void import('./plans.js');
