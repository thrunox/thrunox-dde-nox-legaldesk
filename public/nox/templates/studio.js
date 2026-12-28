import {role,scope,plan,allowed,consume,openPlans} from '../plans.js';
if(plan&&plan.batch)document.getElementById('batchIntro').textContent='Make up to '+plan.batch+' documents on this device. No files are uploaded, stamped or signed.';
import {catalog,categories,featured} from './catalog.js?v=phase3';
import {createDraft,fields,check,layout,paper,exportPdf,exportWord} from './document.js?v=corporate1';
import {copies,saveCopy} from '../copies.js';
import {sendPdf} from '../handoff.js';

const $=id=>document.getElementById(id);
function node(tag,text,cls){
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function button(label,fn,cls){
  const b=node('button',label,cls);
  b.type='button';b.onclick=fn;
  return b;
}
function row(...children){
  const div=node('div',undefined,'row');div.append(...children);return div;
}
let notice;
function tell(text){
  if($('modal').open){
    let info=$('modal').querySelector('[role=status]');
    if(!info){info=node('p','','note');info.setAttribute('role','status');$('dialogBody').append(info)}
    info.textContent=text;info.scrollIntoView({block:'nearest'});return;
  }
  clearTimeout(notice);
  $('message').textContent=text;$('message').hidden=false;
  notice=setTimeout(()=>$('message').hidden=true,5000);
}
function dialog(title,...content){
  $('dialogTitle').textContent=title;
  $('dialogBody').replaceChildren(...content);
  if(!$('modal').open)$('modal').showModal();
  $('modal').scrollTop=0;
}
$('close').onclick=()=>$('modal').close();
function ids(key){
  try{
    const values=JSON.parse(localStorage.getItem('nox-gallery-'+scope+key));
    return Array.isArray(values)?values.filter(id=>catalog.some(t=>t.id===id)):[];
  }catch{return []}
}
function storeIds(key,items){
  try{localStorage.setItem('nox-gallery-'+scope+key,JSON.stringify(items))}
  catch{tell('Browser storage is unavailable. Changes will last only in this tab.')}
}
let liked=ids('saved'),recent=ids('recent'),tab='Featured',limit=12,sortMode='default';
let viewMode='grid';
try{if(localStorage.getItem('nox-gallery-view')==='list')viewMode='list'}catch{}
let draft,template,step,dirty=false,pdfUrl='',revision=0,timer,undo=[],redo=[];
let customTemplates=[],defaultBrand=null;
const labels=['Featured','All','Thrunox','Saved','Recent','My templates'];
for(const category of categories)$('category').add(new Option(category,category));
for(const label of labels)$('tabs').append(button(label,()=>{
  tab=label;limit=12;
  $('query').value='';$('category').value='';syncClear();gallery();
}));

// Curated visual icons & domain tints (all 20 categories + fallback)
const ICON_PATHS={
  corporate:'<path d="M3 21h18M5 21V7l7-4 7 4v14M9 11h1M14 11h1M9 15h1M14 15h1"/>',
  nda:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z"/><path d="M9 12h6M12 9v6"/>',
  hr:'<circle cx="9" cy="8" r="3"/><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5M16 11a3 3 0 1 0 0-6M21 19c0-2.2-1.6-4-3.8-4.7"/>',
  finance:'<path d="M3 21h18M4 10h16M12 3 3 7v3h18V7ZM6 10v8M10 10v8M14 10v8M18 10v8"/>',
  healthcare:'<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-4 5 5 0 0 1 9 4c-2 4.5-9 9-9 9Z"/><path d="M12 9v6M9 12h6"/>',
  clm:'<path d="M21 12a9 9 0 1 1-2.6-6.3M21 4v5h-5"/>',
  commercial:'<path d="M3 7h18v12H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
  open:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M12 18v-6M9 15h6"/>',
  declarations:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M9 15l2 2 4-4"/>',
  specialised:'<path d="m12 3 2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5Z"/>',
  property:'<path d="M3 11 12 3l9 8v10h-6v-7H9v7H3Z"/>',
  education:'<path d="M2 9 12 4l10 5-10 5ZM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>',
  vehicles:'<path d="M5 17h14v-5l-2-5H7l-2 5ZM5 17v2M19 17v2M8 14h.01M16 14h.01"/>',
  invoices:'<path d="M6 2h12v20l-3-2-3 2-3-2-3 2ZM9 7h6M9 11h6M9 15h4"/>',
  freelancers:'<path d="M4 6h16v10H4zM2 19h20"/>',
  personal:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  court:'<path d="M12 3v18M5 7h14M6 7l-3 7h6ZM18 7l-3 7h6ZM8 21h8"/>'
};
const DOMAIN_META={
  'Corporate':{icon:'corporate',accent:'#1e3a5f',tint:'#e6edf6'},
  'NDA':{icon:'nda',accent:'#7d5210',tint:'#fcf2dc'},
  'HR':{icon:'hr',accent:'#1b6b64',tint:'#e2f4f0'},
  'HR & employment':{icon:'hr',accent:'#1b6b64',tint:'#e2f4f0'},
  'Finance':{icon:'finance',accent:'#1f5d3e',tint:'#e3f3ea'},
  'Finance & banking':{icon:'finance',accent:'#1f5d3e',tint:'#e3f3ea'},
  'Healthcare':{icon:'healthcare',accent:'#9b2c4f',tint:'#fce9ef'},
  'Contract Life Cycle Management (CLM)':{icon:'clm',accent:'#4a3b8c',tint:'#ece9f9'},
  'Commercial':{icon:'commercial',accent:'#8a5315',tint:'#fdf0de'},
  'General Open Templates':{icon:'open',accent:'#2b5b84',tint:'#e5f0fa'},
  'Declarations':{icon:'declarations',accent:'#3f4c7d',tint:'#e8ebf6'},
  'Specialised Business & Legal Documents':{icon:'specialised',accent:'#6a3e7f',tint:'#f2eaf8'},
  'Legal':{icon:'court',accent:'#1e3a5f',tint:'#e6edf6'},
  'Litigation':{icon:'court',accent:'#7c2d12',tint:'#f9ece7'},
  'Property':{icon:'property',accent:'#875810',tint:'#faf0de'},
  'Business & Venture Agreements':{icon:'commercial',accent:'#155e75',tint:'#e3f3f7'},
  'Technology & Intellectual Property Agreements':{icon:'specialised',accent:'#4338ca',tint:'#ecebfe'},
  'Supply Chain & Operations Agreements':{icon:'commercial',accent:'#0f766e',tint:'#e2f5f2'},
  'Personal & Family Legal Documents':{icon:'personal',accent:'#7e22ce',tint:'#f3eafb'},
  'Education & Student Documents':{icon:'education',accent:'#0369a1',tint:'#e5f2fb'},
  'Property & rental':{icon:'property',accent:'#875810',tint:'#faf0de'},
  'Business':{icon:'commercial',accent:'#1e3a5f',tint:'#e8eef6'},
  'Personal':{icon:'personal',accent:'#5c4d7d',tint:'#efeaf6'},
  'Education':{icon:'education',accent:'#215d82',tint:'#e5f1f8'},
  'Freelancers':{icon:'freelancers',accent:'#1d6b5e',tint:'#e3f3ef'},
  'Court & legal':{icon:'court',accent:'#334155',tint:'#e8edf3'},
  'Invoices & orders':{icon:'invoices',accent:'#7d5210',tint:'#faf1de'},
  'Vehicles':{icon:'vehicles',accent:'#335370',tint:'#e6edf4'}
};
function domainMeta(group){
  return DOMAIN_META[group]||{icon:'open',accent:'#334155',tint:'#eef2f7'};
}
function domainIcon(group){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML=ICON_PATHS[domainMeta(group).icon]||ICON_PATHS.open;
  return svg;
}
function shortCat(group){
  if(group==='Contract Life Cycle Management (CLM)')return 'CLM';
  if(group==='Specialised Business & Legal Documents')return 'Specialised Legal';
  if(group==='General Open Templates')return 'Open Templates';
  if(group==='Business & Venture Agreements')return 'Business & Venture';
  if(group==='Technology & Intellectual Property Agreements')return 'Tech & IP';
  if(group==='Supply Chain & Operations Agreements')return 'Supply Chain';
  if(group==='Personal & Family Legal Documents')return 'Personal & Family';
  if(group==='Education & Student Documents')return 'Education & Student';
  return group;
}

// Flagship showcase for the Featured tab (mix of Thrunox originals + quick classics)
const showcaseIds=['NOX-T000','NOX-T001','NOX-T088','NOX-T081-01','NOX-T051','NOX-T123','NOX-T151','NOX-T035','rent','invoice','experience','name'];
const quickQueries=['Board Resolution','NDA','Employment','Loan','Affidavit','Rent','AI Tool'];
const bentoGroups=['Corporate','Specialised Business & Legal Documents','Declarations','HR','Finance','Healthcare'];

function find(id){return catalog.find(t=>t.id===id)}
function syncClear(){
  const clr=$('clearQuery');
  if(clr)clr.hidden=!$('query').value;
}
function updateTabCounts(){
  const counts={
    All:catalog.length,
    Thrunox:catalog.filter(t=>t.source).length,
    Saved:liked.length,
    Recent:recent.length,
    'My templates':customTemplates.length
  };
  for(const b of $('tabs').children){
    const n=counts[b.textContent];
    if(n>0)b.dataset.count=String(n);
    else delete b.dataset.count;
  }
}
function buildHero(){
  const stats=$('heroStats');
  if(stats){
    const sourced=catalog.filter(t=>t.source).length;
    stats.textContent=catalog.length+' templates · '+categories.length+' albums · '+sourced+' Thrunox originals';
  }
}
function renderCategoryShelf(){}
function bindTilt(target,surface){
  if(!matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches)return;
  target.addEventListener('pointermove',e=>{
    const r=target.getBoundingClientRect();
    const px=(e.clientX-r.left)/r.width-.5;
    const py=(e.clientY-r.top)/r.height-.5;
    surface.style.setProperty('--ry',(px*10).toFixed(2)+'deg');
    surface.style.setProperty('--rx',(-py*10).toFixed(2)+'deg');
  });
  target.addEventListener('pointerleave',()=>{
    surface.style.setProperty('--rx','0deg');
    surface.style.setProperty('--ry','0deg');
  });
}
// Sync initial gallery theme attribute from shared /shared/theme.js
$('gallery').dataset.theme = document.documentElement.dataset.theme || 'dark';
function attachDocScroll(hoverTarget,reel,doc,scale){
  if(!doc||!reel)return;
  hoverTarget.addEventListener('pointerenter',()=>{
    if(reel.dataset.loaded)return;
    reel.dataset.loaded='1';
    try{
      const pages=layout(createDraft(doc));
      if(pages.length>1){
        for(const pLines of pages.slice(1,3)){
          const c=paper(pLines,0,scale);
          c.className='mini mini-next';
          reel.append(c);
        }
        reel.dataset.scrollMode='multi';
        reel.style.setProperty('--page-count',String(Math.min(pages.length,3)));
      }else{
        // Single-page doc still gets a gentle reading scroll movement
        reel.dataset.scrollMode='single';
      }
    }catch{
      reel.dataset.scrollMode='single';
    }
  },{passive:true});
}
function renderCategoryBento(show){
  const wrap=$('categoryBento'),grid=$('categoryBentoGrid');
  if(!wrap||!grid)return;
  wrap.hidden=!show;
  if(!show)return;
  const counts={},byGroup={};
  for(const t of catalog){
    counts[t.group]=(counts[t.group]||0)+1;
    (byGroup[t.group]??=[]).push(t);
  }
  const ordered=[...categories].filter(g=>counts[g]).sort((a,b)=>(counts[b]||0)-(counts[a]||0));
  const openAlbum=group=>{
    $('category').value=group;tab='All';limit=24;gallery();
    window.scrollTo({top:0,behavior:'smooth'});
  };
  grid.replaceChildren(...ordered.map((group,idx)=>{
    const items=byGroup[group]||[];
    const tile=node('div',undefined,'album-tile');
    tile.style.setProperty('--i',String(idx));
    const btn=button('',()=>openAlbum(group),'album-btn');
    btn.setAttribute('aria-label',group+' album, '+counts[group]+' templates');
    const stack=node('div',undefined,'album-stack');
    stack.setAttribute('aria-hidden','true');
    const book=node('div',undefined,'flip-book');
    // Pick up to 5 real documents from this category so flipping reveals real pages!
    const leafDocs=[0,1,2,3].map(k=>items[k%items.length]).filter(Boolean);
    const baseDoc=items[4%items.length]||items[0];
    // Subtle tilted back sheet behind the book spine (matches stacked album look while idle!)
    const backL=node('div',undefined,'stack-sheet book-under back-left');
    if(items[1]||items[0]){try{const bp=paper(layout(createDraft(items[1]||items[0]))[0],0,.42);bp.className='mini';backL.append(bp)}catch{}}
    const backR=node('div',undefined,'stack-sheet book-under back-right');
    if(items[2]||items[0]){try{const rp=paper(layout(createDraft(items[2]||items[0]))[0],0,.42);rp.className='mini';backR.append(rp)}catch{}}
    // Resting base page visible after all leaves flip left
    const base=node('div',undefined,'flip-base');
    if(baseDoc){try{const bp=paper(layout(createDraft(baseDoc))[0],0,.46);bp.className='mini';base.append(bp)}catch{}}
    book.append(base);
    // Build 4 physical 3D flipping leaves hinged on the LEFT edge ("page palat rha hai"!)
    leafDocs.forEach((doc,li)=>{
      const leaf=node('div',undefined,'flip-leaf');
      leaf.dataset.leaf=String(li);
      leaf.style.setProperty('--li',String(li));
      const front=node('div',undefined,'leaf-face leaf-front');
      try{const p=paper(layout(createDraft(doc))[0],0,.48);p.className='mini';front.append(p)}catch{}
      const back=node('div',undefined,'leaf-face leaf-back');
      back.append(node('span',doc.id,'leaf-back-tag'));
      leaf.append(front,back);
      book.append(leaf);
    });
    stack.append(backL,backR,book);
    btn.append(stack,node('span',shortCat(group),'album-title'),node('span',counts[group]+' template'+(counts[group]===1?'':'s'),'album-count'));
    bindTilt(btn,stack);
    tile.append(btn);
    return tile;
  }));
}
function thumb(t){
  const box=node('div',undefined,'thumb');
  box.dataset.type=t.type;box.setAttribute('aria-hidden','true');
  let page;try{page=paper(layout(createDraft(t))[0],0,.6)}catch{return node('p','Edit to shorten this document.')}
  page.className='mini';
  const reel=node('div',undefined,'doc-scroll-reel');
  reel.append(page);
  const rail=node('span',undefined,'scroll-rail');
  rail.append(node('i',undefined,'scroll-thumb'));
  const typeTag=node('span',t.id==='experience'?'Certificate':t.type,'thumb-type');
  box.append(reel,rail,typeTag);
  if(t.source)box.append(node('span',t.id,'thumb-code'));
  box.append(node('span','Quick preview','thumb-peek'));
  box._reel=reel;
  return box;
}
function card(t,idx=0){
  const meta=domainMeta(t.group);
  const article=node('article',undefined,'anim-in');
  article.style.setProperty('--i',String(idx));
  article.style.setProperty('--cat-accent',meta.accent);
  article.style.setProperty('--cat-tint',meta.tint);
  const open=button('',()=>inspect(t),'cardOpen');
  const eyebrow=node('small',t.source?shortCat(t.group):t.quick?t.group+' · Quick':t.group);
  const th=thumb(t);
  open.append(th,eyebrow,node('h3',t.title),node('p',t.summary));
  bindTilt(article,th);
  if(th._reel)attachDocScroll(article,th._reel,t,.6);
  const fav=button(liked.includes(t.id)?'★':'☆',()=>{
    const isLiked=liked.includes(t.id);
    liked=isLiked?liked.filter(id=>id!==t.id):[t.id,...liked];
    traceTemplate(t,isLiked?'Unfavorite':'Favorite');
    storeIds('saved',liked);
    updateTabCounts();
    if(tab==='Saved'){gallery();return}
    fav.textContent=liked.includes(t.id)?'★':'☆';
    fav.setAttribute('aria-pressed',String(liked.includes(t.id)));
    fav.classList.remove('pop');void fav.offsetWidth;fav.classList.add('pop');
  },'star');
  fav.setAttribute('aria-label','Favourite '+t.title);
  fav.setAttribute('aria-pressed',String(liked.includes(t.id)));
  const fieldCount=fields(createDraft(t)).length;
  const info=node('span',undefined,'card-meta');
  info.append(node('span',fieldCount+' fields · English'));
  const actions=[button('Preview',()=>inspect(t)),button(allowed(t.id)?'Use':'Compare',()=>begin(t),'primary')];
  if(publicIds.has(t.id)){
    for(const control of [open,fav,actions[0]]) control.dataset.traced='';
    if(allowed(t.id)) actions[1].dataset.traced='';
  }
  if(t.custom)actions.push(button('Edit template',()=>uploadTemplate(t)),button('Delete',async()=>{
    try{
      const saved=await records('getAll'),linked=saved.filter(d=>d.template===t.id);
      if(linked.length)return tell('This template has '+linked.length+' saved draft'+(linked.length===1?'':'s')+'. Delete those drafts before removing the template.');
      if(!confirm('Delete this custom template from this browser?'))return;
      await storeRecord('delete',t.id,'templates');
      customTemplates=customTemplates.filter(x=>x.id!==t.id);
      catalog.splice(catalog.findIndex(x=>x.id===t.id),1);
      liked=liked.filter(id=>id!==t.id);recent=recent.filter(id=>id!==t.id);
      storeIds('saved',liked);storeIds('recent',recent);gallery();
    }catch{tell('Could not delete this template.')}
  }));
  article.append(open,fav,info,row(...actions));
  return article;
}
function applySort(list){
  if(sortMode==='alpha')return [...list].sort((a,b)=>a.title.localeCompare(b.title));
  if(sortMode==='id')return [...list].sort((a,b)=>a.id.localeCompare(b.id));
  if(sortMode==='fields')return [...list].sort((a,b)=>fields(createDraft(b)).length-fields(createDraft(a)).length);
  return list;
}
function gallery(){
  const rawQ=$('query').value.toLowerCase().trim();
  const q=rawQ?rawQ.split(/\s+/):[];
  const cat=$('category').value;
  const baseFeatured=showcaseIds.map(find).filter(Boolean);
  const selected=tab==='Thrunox'?catalog.filter(t=>t.source):tab==='Featured'?(baseFeatured.length?baseFeatured:featured.map(find)):tab==='Saved'?liked.map(find):tab==='Recent'?recent.map(find):tab==='My templates'?customTemplates:catalog;
  const matches=applySort(selected.filter(Boolean).filter(t=>(!cat||cat===t.group)&&q.every(term=>
    [t.id,t.source,t.title,t.group,t.type,t.summary,...t.blocks].join(' ').toLowerCase().includes(term))));
  for(const b of $('tabs').children)b.setAttribute('aria-pressed',String(b.textContent===tab));
  updateTabCounts();
  buildHero();
  renderCategoryShelf(cat);
  const showingAlbums=tab==='Featured'&&!cat&&!rawQ;
  if($('albumsBack'))$('albumsBack').hidden=showingAlbums;
  if($('albumsTitle'))$('albumsTitle').textContent=cat||({Featured:'Template Albums',All:'All Templates',Thrunox:'Thrunox Originals',Saved:'Saved Templates',Recent:'Recently Opened','My templates':'My Templates'})[tab];
  if($('heroStats'))$('heroStats').textContent=showingAlbums
    ?catalog.length+' templates · '+categories.length+' albums · '+catalog.filter(t=>t.source).length+' Thrunox originals'
    :matches.length+' template'+(matches.length===1?'':'s')+(cat?' in this album':'');
  renderCategoryBento(showingAlbums);
  if($('cards'))$('cards').dataset.view=viewMode;
  if($('viewToggle'))for(const b of $('viewToggle').children)b.setAttribute('aria-pressed',String(b.dataset.view===viewMode));
  $('heading').textContent=cat||({Thrunox:'Thrunox Originals',Featured:'Featured templates',All:'All templates',Recent:'Recently opened',Saved:'Saved templates','My templates':'My templates'})[tab];
  $('count').textContent=matches.length+' template'+(matches.length===1?'':'s');
  $('cards').setAttribute('aria-busy','false');
  $('cards').replaceChildren(...matches.slice(0,limit).map((t,i)=>card(t,i)));
  if(!matches.length&&tab==='My templates'&&!customTemplates.length){
    const start=node('div',undefined,'empty gallery-state');start.append(node('p','Create your first template or import Word or text.'),button('Create template',()=>uploadTemplate(),'primary'));$('cards').append(start);
  }else if(!matches.length){
    const box=node('div',undefined,'empty gallery-state');
    box.append(node('p',tab==='Saved'&&!liked.length?'Tap a star to save a template here.':tab==='Recent'&&!recent.length?'Templates you use will appear here.':'No matching templates.'),button('Clear filters',()=>{
      $('query').value='';$('category').value='';syncClear();
      if(tab==='Saved'||tab==='Recent')$('tabs').children[1].click();
      else filter();
      $('query').focus();
    }));
    $('cards').append(box);
  }
  $('more').hidden=matches.length<=limit&&tab!=='Featured';
  $('more').textContent=tab==='Featured'?'Browse all '+catalog.length+' templates':'Show more ('+(matches.length-limit)+' left)';
}
function filter(){
  if(tab==='Featured')tab='All';
  syncClear();
  limit=12;gallery();
}
$('query').oninput=filter;$('category').onchange=filter;
if($('albumsBack'))$('albumsBack').onclick=()=>{tab='Featured';$('query').value='';$('category').value='';syncClear();limit=12;gallery();window.scrollTo({top:0,behavior:'smooth'})};
if($('clearQuery'))$('clearQuery').onclick=()=>{$('query').value='';syncClear();filter();$('query').focus()};
if($('sortBy'))$('sortBy').onchange=e=>{sortMode=e.target.value;gallery()};
if($('viewToggle'))for(const b of $('viewToggle').children)b.onclick=()=>{
  viewMode=b.dataset.view;
  try{localStorage.setItem('nox-gallery-view',viewMode)}catch{}
  gallery();
};
window.addEventListener('keydown',e=>{
  if($('gallery').hidden||$('modal').open||$('batch').open)return;
  const tag=document.activeElement?.tagName;
  if((e.key==='/'&&tag!=='INPUT'&&tag!=='TEXTAREA'&&tag!=='SELECT')||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){
    e.preventDefault();$('query').focus();$('query').select();
  }else if(e.key==='Escape'&&document.activeElement===$('query')&&$('query').value){
    $('query').value='';syncClear();filter();
  }
});
$('more').onclick=()=>{if(tab==='Featured'){tab='All';$('heading').scrollIntoView({behavior:'smooth'})}else limit+=12;gallery()};
const warning='Review this example for your state, institution and purpose. It may need additional clauses, witnesses, attestation, registration or other steps.';
const publicIds = new Set(catalog.map(t=>t.id));
function traceTemplate(t,action){
  if(t && publicIds.has(t.id)) document.dispatchEvent(new CustomEvent('catalog-open',{detail:action+" · "+t.id}));
}
function inspect(t){
  traceTemplate(t,'Preview');
  const d=createDraft(t);
  const sample=node('div',undefined,'sample');
  try{sample.append(...layout(d).map((lines,i)=>paper(lines,i)))}catch(e){sample.append(node('p',e.message))}
  const use=button(allowed(t.id)?'Use this template':'Compare accounts',()=>begin(t),'primary wide');
  if(publicIds.has(t.id)&&allowed(t.id)) use.dataset.traced='';
  dialog(t.title,...(t.source?[sourceNote(t)]:[]),node('p',t.summary),node('p','Bracketed text marks details you can fill in. '+warning,'note'),sample,
    use);
}

// Drafts are stored on this browser only after the user explicitly saves.
import {profileRecords} from './records.js';
const records=(method,value)=>profileRecords(scope,method,value);
function storeRecord(method,value,store){return records(method,{store,value})}
async function refreshTemplates(){
  try{
    defaultBrand=(await storeRecord('getAll',undefined,'brand')).find(b=>b.name||b.contact||b.logo)||null;
    customTemplates=await storeRecord('getAll',undefined,'templates');
    for(const t of customTemplates){
      if(!catalog.some(x=>x.id===t.id))catalog.push(t);
      if(![...$('category').options].some(o=>o.value===t.group))$('category').add(new Option(t.group,t.group));
    }
    liked=ids('saved');recent=ids('recent');
  }catch{customTemplates=[]}
  gallery();
}
const privacy='Saved drafts and PDF copies contain your entries and are visible to anyone using this browser profile. They are not synced. Download a copy before clearing browser data.';
function canLeave(){if(saving){tell('Finishing your save. Please try again.');return false}return !dirty||confirm('Discard unsaved changes to this document?')}
async function listDrafts(){
  try{
    if(saving)return tell('Saving your draft. Try again in a moment.');
    if(draft?.id&&dirty)await persist(true);
    const docs=await records('getAll');
    const list=node('div');
    if(!docs.length)list.append(node('p','No drafts saved here yet. Choose a template and select Save draft.'));
    for(const d of docs.sort((a,b)=>b.updated-a.updated)){
      const entry=node('div',undefined,'draft');
      entry.append(node('strong',d.title||'Untitled'),node('small',new Date(d.updated).toLocaleString()),
        row(button('Open',()=>{if(canLeave())begin(find(d.template),d)},'primary'),
          button('Duplicate',()=>{if(canLeave())begin(find(d.template),{...d,id:null})}),
          button('Reuse layout',()=>{
            if(canLeave())begin(find(d.template),{...d,id:null,values:{}});
          }),
          button('Delete',async()=>{
            if(saving)return tell('Wait for the current save to finish.');
            if(!confirm('Delete this draft and its previous versions from this browser?'))return;
            if(draft?.id===d.id)clearTimeout(saveTimer);
            try{
              await records('delete',d.id);
              if(draft?.id===d.id){draft.id=null;previous=null;delete draft.versions;dirty=true;progress()}
              listDrafts();
            }catch{alert('Could not delete this draft.')}
          })));
      if(d.versions?.length){
        const history=node('details');history.append(node('summary','Previous versions ('+d.versions.length+')'));
        for(const v of d.versions)history.append(button('Open copy · '+new Date(v.updated).toLocaleString(),()=>{
          if(canLeave())begin(find(v.template),{...v,id:null});
        },'wide'));
        entry.append(history);
      }
      list.append(entry);
    }
    const files=node('div');
    try{
      const all=await copies('getAll');
      if(all.length)files.append(node('h3','PDF copies'));
      for(const file of all.sort((a,b)=>b.updated-a.updated)){
        const card=node('div',undefined,'draft');
        card.append(node('strong',file.name),node('small',new Date(file.updated).toLocaleString()),
          row(button('Open PDF',()=>openCopy(file),'primary'),button('Download',()=>download(file.blob,file.name)),
          button('Delete',async()=>{
            if(!confirm('Remove this PDF from this browser?'))return;
            try{await copies('delete',file.id);listDrafts()}catch{tell('Could not remove this PDF.')}
          })));
        files.append(card);
      }
    }catch{files.append(node('p','PDF storage is unavailable.'))}
    const manage=node('a','Track signing and execution ↗','primary wide');
    manage.href='/nox/#manage';manage.target='_blank';manage.rel='noopener';
    dialog('My Documents',manage,files,node('h3','Editable drafts'),node('p',privacy,'note'),node('p','Reuse layout clears guided answers. Text you typed directly into the document stays in place.','muted'),list);
  }catch{alert('Browser storage is unavailable. You can still download your document.')}
}
$('myDrafts').onclick=listDrafts;
document.querySelector('nav a[href="/nox/#manage"]').onclick=e=>{e.preventDefault();listDrafts()};
let saveTimer,saving=false,previous=null;
function snapshot(value){
  const {versions,...data}=value;
  return structuredClone(data);
}
function scheduleSave(){
  clearTimeout(saveTimer);
  if(draft?.id&&dirty)saveTimer=setTimeout(()=>persist(true),950);
}
async function persist(auto=false){
  if(!draft||saving||auto&&(!dirty||!draft.id))return;
  if(draft.id&&!dirty)return tell('Already saved on this device.');
  if(!draft.id&&!confirm(privacy+' Save this draft and automatically save future changes, including up to five previous versions?'))return;
  clearTimeout(saveTimer);
  const current=draft,record=snapshot(current);
  const versions=[...(previous?[previous]:[]),...(current.versions||[])].slice(0,5);
  saving=$('save').disabled=true;
  try{
    if(plan&&!current.id&&(await records('getAll')).length>=plan.drafts)return openPlans('Draft limit reached. Delete a draft or switch plans.');
    record.id=current.id||crypto.randomUUID();record.updated=Date.now();
    await records('put',{...record,versions});
    if(current===draft){
      if(!auto)traceTemplate(template,'Save');
      const latest=snapshot(current);
      latest.id=record.id;latest.updated=record.updated;
      current.id=record.id;current.updated=record.updated;current.versions=versions;
      previous=record;
      dirty=JSON.stringify(latest)!==JSON.stringify(record);
      progress();if(dirty)scheduleSave();
      if(!auto)tell('Saved locally. Automatic saving is on.');
    }
  }catch{tell('Save failed. Download a copy before leaving.')}
  finally{saving=$('save').disabled=false}
}
$('save').onclick=()=>persist();
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
$('bulkOpen').onclick=async()=>{
  if(role==='normal')return openPlans('Bulk generation is available with Premium and Agent.');
  const current=draft;
  try{
    const {openBatch}=await import('./batch.js?v=plans1');
    if(current===draft)openBatch(current,download);
  }catch{tell('Bulk PDF could not load. Refresh the page and try again.')}
};
function release(){
  clearTimeout(timer);revision++;
  if(pdfUrl)URL.revokeObjectURL(pdfUrl);
  pdfUrl='';
}
let starting=false;
async function begin(t,saved){

  if(starting)return;
  if(!t&&saved)t={title:saved.title,id:saved.template,options:[]};
  if(!t)return;
  if(!allowed(t.id))return openPlans('Choose Premium or Agent to use this template.');
  if(!saved?.id){
    starting=true;
    try{if(!await consume('docs'))return}finally{starting=false}
  }
  clearTimeout(saveTimer);
  release();$('modal').close();
  template=t;draft=saved||{...createDraft(t),brand:defaultBrand};draft.kind??=t.type;dirty=Boolean(saved&&!saved.id);
  previous=saved?.id?snapshot(saved):null;
  if(!draft.id)delete draft.versions;
  undo=[];redo=[];
  recent=[t.id,...recent.filter(id=>id!==t.id)].slice(0,12);
  storeIds('recent',recent);
  $('gallery').hidden=true;$('studio').hidden=false;
  $('current').textContent=t.title;
  $('save').toggleAttribute('data-traced',publicIds.has(t.id));
  traceTemplate(t,saved?.id?'Reopen':'Start');
  show('Fill details');
}
$('back').onclick=()=>{
  if(!canLeave())return;
  clearTimeout(saveTimer);release();draft=null;dirty=false;undo=[];redo=[];
  $('paper').replaceChildren();$('panel').replaceChildren();$('dialogBody').replaceChildren();
  $('studio').hidden=true;$('gallery').hidden=false;gallery();window.scrollTo(0,0);
};
function paint(){
  if(!draft)return;
  try{
    const pages=layout(draft);
    $('paper').replaceChildren(...pages.map((lines,i)=>paper(lines,i)));
    $('previewTitle').textContent='A4 preview · '+pages.length+' page'+(pages.length===1?'':'s');
  }catch(e){$('paper').replaceChildren(node('p',e.message))}
}
function progress(){
  const keys=fields(draft),done=keys.filter(k=>Object.hasOwn(draft.values,k)&&draft.values[k].trim()).length;
  $('progress').textContent='Step '+(steps.indexOf(step)+1)+' of 4 · '+done+' of '+keys.length+' fields filled · '+(dirty?'Unsaved changes':draft.id?'Saved on device':'New document');
  $('current').textContent=(draft.source?draft.template+' · ':'')+(draft.title==='[Document title]'?draft.values['Document title']||template.title:draft.title||'Untitled');
}
function changed(){
  dirty=true;release();progress();scheduleSave();
  timer=setTimeout(paint,180);
}
function input(label,value,onchange,{multi=false,max=4000}={}){
  const wrap=node('label',label),control=node(multi?'textarea':'input');
  control.value=value;control.maxLength=max;control.autocomplete='off';
  if(multi)control.rows=Math.min(8,Math.max(2,Math.ceil(value.length/42)));
  control.oninput=()=>{onchange(control.value);changed()};
  wrap.append(control);return wrap;
}
const steps=['Fill details','Edit','Review','Finish'];
const titles=['Details','Customize','Review','Finish'];
steps.forEach((label,i)=>$('steps').append(button(titles[i],()=>show(label))));
// Source notices are UI-only. They never enter a draft, a batch row or an export.
function sourceNote(t){
  const note=node('aside',undefined,'sourceNote');
  note.append(node('strong',t.source),node('p',t.notice));
  return note;
}
function insertProvision(text,marker=''){
  if(draft.sections.length>=50){tell('Use up to 50 sections.');return false}
  const corporateStart=/^(?:Schedule A\b|Execution$|For \[|Declared by$|Signed by the Chairperson|The meeting concluded|Yours faithfully|Signature:)/i;
  const before=template.group==='Corporate'?draft.sections.findIndex(s=>corporateStart.test(s.text.trim())):draft.sections.findIndex(s=>/^(?:Signatures$|Authentication$|Party A:|Customer: \[Customer signature|Discloser: \[Discloser signature|\[Signature blocks|\[Optional schedules|\d+\. Execution\b)/i.test(s.text.trim()));
  const starter=draft.template==='NOX-T000'?draft.sections.findIndex(s=>s.text==='[Start writing here. Insert clauses from the approved library or AI suggestions.]'&&!draft.values[s.text.slice(1,-1)]?.trim()):-1;
  const index=starter>=0?starter:before<0?draft.sections.length:before;
  undo.push(structuredClone(draft.sections));
  if(undo.length>25)undo.shift();
  redo=[];
  draft.sections.splice(index,starter>=0?1:0,{text,bold:false,align:'left',marker});
  changed();$('modal').close();show('Edit');
  $('panel').querySelectorAll('.block textarea')[index]?.focus();
  return true;
}
function provisions(){
  const topic=textField('What should the clause cover? Use generic terms only.','',true,900);
  topic.control.rows=3;
  const content=textField('Proposed wording · review and edit before adding','',true,4000);
  const status=node('p','Write a clause, paste reviewed wording or use on-device AI where available. Only your brief is used. Keep names and private details out of it.','muted');
  status.setAttribute('role','status');
  const promptText=()=>[
    'Draft one short contract provision for human review in plain English.',
    'Return only the wording. Use [Field name] for missing facts. Avoid invented facts and legal conclusions.',
    topic.control.value.trim()
  ].join('\n');
  const copy=button('Copy AI prompt',async()=>{
    if(!topic.control.value.trim())return status.textContent='Describe the provision first.';
    try{await navigator.clipboard.writeText(promptText());status.textContent='Prompt copied. Review it before using an AI tool, then paste the wording below.'}
    catch{const manual=textField('Copy this prompt',promptText(),true);copy.replaceWith(manual.wrap);manual.control.select()}
  });
  const generate=button(plan?'Draft with AI · 2 credits':'Draft with AI',async()=>{
    if(!topic.control.value.trim())return status.textContent='Describe the provision first.';
    if(content.control.value.trim()&&!confirm('Replace the proposed wording with a new draft?'))return;
    let session;
    generate.disabled=true;content.control.readOnly=true;
    status.textContent='Preparing a suggestion on this device…';
    try{
      if(!globalThis.LanguageModel||await LanguageModel.availability()!=='available')throw Error();

      session=await LanguageModel.create();
      const answer=(await session.prompt(promptText())).trim();
      if(!answer||answer.length>4000)throw Error();
      if(!generate.isConnected)return;
      if(!await consume('ai')){status.textContent='Check your wallet before retrying.';return}
      content.control.value=answer;
      status.textContent='AI suggestion only. Check the terms, placeholders and compatibility with the agreement before adding.';
    }catch{status.textContent='On-device drafting is unavailable. Copy the prompt for your AI tool or write the wording below.'}
    finally{session?.destroy();generate.disabled=false;content.control.readOnly=false}
  });
  const accept=button('Add reviewed provision',()=>{
    const text=content.control.value.trim();
    if(!text||generate.disabled)return tell('Enter and review the wording first.');
    insertProvision(text);
  },'primary');
  dialog('Additional contract provision',topic.wrap,row(generate,copy),status,content.wrap,
    node('p','Adding a provision changes the draft only. Obtain legal review before use.','note'),accept);
}
function clauseTools(panel){
  panel.append(button('+ Additional provision · AI or manual',provisions,'wide'));
  if(!template.options?.length||!template.source)return;
  const box=node('details',undefined,'sourceOptions');
  box.append(node('summary','Optional provisions · select and tailor'));
  for(const text of template.options){
    const label=text.split(':')[0];
    const present=draft.sections.some(s=>s.marker===label||s.text===text);
    const add=button(present?label+' added':'+ '+label,()=>insertProvision(text,label));
    add.disabled=present;
    box.append(add,node('p',text,'muted'));
  }
  panel.append(box);
}
function show(label){
  release();step=label;
  const index=steps.indexOf(label);
  const nav=$('navigation');
  nav.replaceChildren(button(index?'← '+titles[index-1]:'← Gallery',()=>index?show(steps[index-1]):$('back').click()),
    button('Preview',()=>$('zoom').click()));
  if(index<3)nav.append(button(titles[index+1]+' →',()=>show(steps[index+1]),'primary'));
  else nav.append(button('Save draft',()=>$('save').click(),'primary'));
  progress();
  $('studio').dataset.view=label;
  [...$('steps').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  const panel=$('panel');panel.replaceChildren();
  if(template.source)panel.append(sourceNote(template));
  if(label==='Fill details')details(panel);
  if(label==='Edit')edit(panel);
  paint();
  if(label==='Review'||label==='Finish')void review(panel);
  window.scrollTo(0,0);
}
function details(panel){
  const keys=fields(draft);
  panel.append(node('h2','Fill in your details'),node('p','Each entry updates every matching field. Use Edit to change or remove sections.','muted'));
  if(template.source){
    panel.append(row(button('Letterhead & logo',()=>brandDialog()),button('Customize wording',()=>show('Edit'))));
    clauseTools(panel);
  }
  for(const key of keys){
    const value=Object.hasOwn(draft.values,key)?draft.values[key]:'';
    const multi=!!template.source&&(key.length>36||/statement|signature|particulars|procedure|terms/i.test(key))||/page ranges|charges|rates|address|description|schedule|details|terms|conditions|items|entries|grounds|notes|duties|reference list|events|itemised|facts|scope|process|responsibilities/i.test(key);
    const field=input(key,value,v=>{draft.values={...draft.values,[key]:v}}, {multi,max:multi?2500:500});
    field.lastChild.required=true;
    const hint=template.hints?.[key];
    if(typeof hint==='string'&&hint.length>20)field.insertBefore(node('small',hint,'muted'),field.lastChild);
    panel.append(field);
    if(template.source&&/^(?:Optional\b|insert if applicable$)|— optional$/i.test(key)){
      const omit=button('Omit this optional field',()=>{
        const tag='['+key+']';
        const original=structuredClone(draft.sections);
        const remaining=draft.sections.flatMap(section=>{
          if(!section.text.includes(tag))return [section];
          if(section.text.trim()===tag||section.text.trim()==='Additional parties / witnesses: '+tag)return [];
          return [{...section,text:section.text.replaceAll(tag,'').trim()}];
        });
        if(!confirm('Remove this optional field from the document? You can undo this in Customize.'))return;
        undo.push(original);redo=[];draft.sections=remaining;changed();show('Fill details');
      },'omitField');
      panel.append(omit);
    }
  }
  if(!keys.length)panel.append(node('p','This document has no remaining fields. Edit the text or review it.'));
  panel.append(node('p','Next, customize the wording or go straight to Review.','muted'));
}
function edit(panel){
  function refresh(i){
    panel.replaceChildren();
    if(template.source)panel.append(sourceNote(template));
    edit(panel);paint();
    if(i!==undefined)panel.querySelectorAll('.block textarea')[i]?.focus();
  }
  function change(fn,i){
    undo.push(structuredClone(draft.sections));if(undo.length>25)undo.shift();
    redo=[];fn();changed();refresh(i);
  }
  const history=row();
  for(const [label,from,to] of [['Undo',undo,redo],['Redo',redo,undo]]){
    const b=button(label,()=>{
      to.push(structuredClone(draft.sections));draft.sections=from.pop();
      changed();refresh();
    });
    b.disabled=!from.length;history.append(b);
  }
  panel.append(node('h2','Edit document'),node('p','Keep [Field names] to reuse form values. Add new fields in brackets. Undo and redo apply to sections.','muted'),
    row(button('My clauses',()=>clausesDialog()),button('Company branding',()=>brandDialog())));
  clauseTools(panel);
  if(template.source)panel.append(input('Footer (optional)',draft.footer||'',v=>draft.footer=v,{max:46}));
  if(defaultBrand||draft.brand)panel.append(button(draft.brand?'Remove branding from this document':'Use saved branding',()=>{
    draft.brand=draft.brand?null:defaultBrand;changed();refresh();
  }));
  const style=node('select'),size=node('select');
  style.setAttribute('aria-label','Typeface');size.setAttribute('aria-label','Text size');
  for(const name of ['Classic','Modern'])style.add(new Option(name,name,false,name===draft.style));
  for(const n of [10,11,12,13,14])size.add(new Option(n+' pt',n,false,n===draft.size));
  style.onchange=()=>{draft.style=style.value;changed()};
  size.onchange=()=>{draft.size=Number(size.value);changed()};
  panel.append(row(style,size),input('Letterhead (optional)',draft.heading,v=>draft.heading=v,{max:1000,multi:!!template.header}),
    input('Document title',draft.title,v=>draft.title=v,{max:140}),history);
  draft.sections.forEach((section,i)=>{
    const div=node('div',undefined,'block');
    const text=input('Section '+(i+1),section.text,v=>{section.text=v;redo=[];history.lastChild.disabled=true},{multi:true});
    text.lastChild.onfocus=()=>{
      undo.push(structuredClone(draft.sections));if(undo.length>25)undo.shift();
      history.firstChild.disabled=false;
    };
    const controls=row();
    function action(label,fn,index,disabled=false){
      const b=button(label,()=>change(fn,index));
      b.disabled=disabled;controls.append(b);return b;
    }
    action('Bold',()=>section.bold=!section.bold).setAttribute('aria-pressed',String(section.bold));
    const align=node('select');align.setAttribute('aria-label','Alignment of section '+(i+1));
    for(const a of ['left','center','right'])align.add(new Option(a,a,false,a===section.align));
    align.onchange=()=>change(()=>section.align=align.value);
    controls.append(align);
    for(const delta of [-1,1]){
      const j=i+delta;
      action(delta<0?'↑':'↓',()=>draft.sections.splice(j,0,draft.sections.splice(i,1)[0]),undefined,j<0||j>=draft.sections.length)
        .setAttribute('aria-label','Move section '+(i+1)+(delta<0?' up':' down'));
    }
    action('Remove',()=>draft.sections.splice(i,1));
    controls.append(button('Save as clause',()=>saveClause(section.text)));
    div.append(text,controls);panel.append(div);
  });
  function add(text){
    if(draft.sections.length>=50)return tell('Use up to 50 sections.');
    change(()=>draft.sections.push({text,align:'left',bold:false}),draft.sections.length);
  }
  panel.append(button('+ Add section',()=>add(''),'wide'));
  panel.append(button('Insert from my clauses',()=>clausesDialog(true),'wide'));
  for(const clause of template.source?[]:template.options){
    if(!draft.sections.some(s=>s.text===clause))panel.append(button('+ '+clause,()=>add(clause),'clause'));
  }
  panel.append(input('Additional notes (optional)',draft.notes,v=>draft.notes=v,{multi:true}),
    input('Signature names or roles',draft.signature,v=>draft.signature=v,{multi:true,max:500}));
}
function textField(label,value,multi=false,max=4000){
  const wrap=node('label',label),control=node(multi?'textarea':'input');
  control.value=value;control.maxLength=max;control.autocomplete='off';
  if(multi)control.rows=8;
  wrap.append(control);return {wrap,control};
}
function uploadTemplate(existing=null){
  if(plan&&!existing&&customTemplates.length>=plan.custom)return openPlans('Custom template allowance reached. Choose another plan.');
  const title=textField('Template name',existing?.title||'',false,140),group=textField('Category',existing?.group||'Business'),summary=textField('Short description',existing?.summary||''),body=textField('Document text. Use [Field name] for details users fill in.',existing?.blocks?.join('\n')||'',true,20000);
  const file=node('input');file.type='file';file.accept='.docx,.doc,.txt,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const pick=node('label','Import a DOCX, DOC or TXT file (2 MB maximum)');pick.append(file);
  file.onchange=async()=>{
    const chosen=file.files?.[0];if(!chosen)return;
    try{
      if(chosen.size>2*1024*1024)throw Error('Choose a file smaller than 2 MB.');
      if(!/\.(docx?|txt)$/i.test(chosen.name))throw Error('Choose DOC, DOCX or TXT.');
      save.disabled=file.disabled=true;
      const bytes=new Uint8Array(await chosen.arrayBuffer());
      let text;
      if(/\.docx?$/i.test(chosen.name)){
        const {readWord}=await import('../convert/word.js');text=readWord(bytes);
      }else text=new TextDecoder().decode(bytes);
      text=text.replace(/\r\n?|\f/g,'\n');
      if(text.length>20000)throw Error('Shorten the file to 20,000 characters. No text was imported.');
      if(!text.trim())throw Error('No readable text found.');
      if(body.control.value.trim()&&!confirm('Replace the current template text with this file?'))return;
      body.control.value=text;
      if(!title.control.value)title.control.value=chosen.name.replace(/\.[^.]+$/,'');
    }catch(e){tell('Could not read that file. '+e.message)}finally{save.disabled=file.disabled=false;file.value=''}
  };
  const save=button('Save template',async()=>{
    const name=title.control.value.trim(),blocks=body.control.value.split(/\n+/).map(s=>s.trim()).filter(Boolean);
    if(name.length>140||blocks.length>50||blocks.some(x=>x.length>4000))return tell('Use a title up to 140 characters and up to 50 sections of 4,000 characters each. Each new line starts a section.');
    if(!name||!blocks.length)return tell('Add a template name and at least one text section.');
    const t={id:existing?.id||'custom-'+crypto.randomUUID(),title:name,group:group.control.value.trim()||'My templates',summary:summary.control.value.trim()||'Custom template stored on this device.',type:'Custom',blocks,fields:[...new Set([...blocks.join('\n').matchAll(/\[([^\[\]\n]+)\]/g)].map(m=>m[1]))],signing:'',options:[],custom:true};
    try{
      const model=createDraft(t);t.fields=fields(model);layout(model);
      const issue=check({...model,values:Object.fromEntries(t.fields.map(k=>[k,'Example']))});
      if(issue)return tell(issue);
    }catch(e){return tell(e.message)}
    try{await storeRecord('put',t,'templates');customTemplates=customTemplates.filter(x=>x.id!==t.id);customTemplates.push(t);const pos=catalog.findIndex(x=>x.id===t.id);if(pos<0)catalog.push(t);else catalog[pos]=t;if(![...$('category').options].some(o=>o.value===t.group))$('category').add(new Option(t.group,t.group));$('modal').close();tab='My templates';$('query').value='';$('category').value='';gallery();tell('Template saved on this device.')}
    catch{tell('Could not save the template. Browser storage may be full.')}
  },'primary wide');
  dialog(existing?'Edit template':'Create a template',node('p','Import text only, up to 20,000 characters and 50 sections. Bracketed labels such as [Client name] become fillable fields. Saved template text stays in this browser.','muted'),title.wrap,group.wrap,summary.wrap,pick,body.wrap,save);
}
async function saveClause(text){
  if(!text.trim())return tell('Add text to this section before saving it as a clause.');
  const name=prompt('Name this reusable clause:');if(!name?.trim())return;
  try{await storeRecord('put',{id:'clause-'+crypto.randomUUID(),title:name.trim(),text:text.trim()},'clauses');tell('Clause saved on this device.')}
  catch{tell('Could not save the clause. Browser storage may be full.')}
}
async function clausesDialog(insert=false){
  try{
    const clauses=await storeRecord('getAll',undefined,'clauses'),list=node('div');
    if(!clauses.length)list.append(node('p','No saved clauses yet. Use “Save as clause” beside a section to add one.'));
    for(const c of clauses){
      const item=node('div',undefined,'draft');item.append(node('strong',c.title),node('p',c.text));
      const actions=[button(insert?'Insert clause':'Use in this document',()=>{
        if(!draft)return;
        if(draft.sections.length>=50)return tell('Use up to 50 sections.');
        insertProvision(c.text);
      },'primary')];
      actions.push(button('Delete',async()=>{if(confirm('Delete this saved clause?')){await storeRecord('delete',c.id,'clauses');clausesDialog(insert)}}));
      item.append(row(...actions));list.append(item);
    }
    dialog('My clauses',node('p','Reusable text is stored in this browser and can be inserted into any template.','muted'),list);
  }catch{tell('Could not open the clause library.')}
}
async function brandDialog(){
  if(role==='normal')return openPlans('Company branding is available with Premium and Agent.');
  let brand={id:'profile',name:'',contact:'',logo:''};
  try{brand={...brand,...((await storeRecord('getAll',undefined,'brand')).find(x=>x.id==='profile')||{})}}catch{}
  const name=textField('Company or organization name',brand.name,false,150),contact=textField('Address, phone, email or website',brand.contact,true,500);
  const file=node('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';
  const pick=node('label','Logo (PNG, JPEG or WebP, up to 2 MB)');pick.append(file);
  let logo=brand.logo;
  file.onchange=async()=>{
    const chosen=file.files?.[0];if(!chosen)return;
    if(chosen.size>2*1024*1024||!/^image\/(png|jpeg|webp)$/.test(chosen.type))return tell('Choose a PNG, JPEG or WebP image under 2 MB.');
    try{
      save.disabled=clear.disabled=file.disabled=true;
      const image=await createImageBitmap(chosen);const scale=Math.min(1,800/image.width,300/image.height),canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);image.close();logo=canvas.toDataURL('image/png');tell('Logo ready to save.');
    }catch{tell('Could not read this logo image.')}finally{save.disabled=clear.disabled=file.disabled=false;file.value=''}
  };
  const clear=button('Remove current logo',()=>{logo='';tell('Logo will be removed when you save.');});
  const save=button('Save brand profile',async()=>{
    try{
      const profile={id:'profile',name:name.control.value.trim(),contact:contact.control.value.trim(),logo};
      await storeRecord('put',profile,'brand');
      defaultBrand=profile.name||profile.contact||logo?profile:null;
      if(draft){draft.brand=defaultBrand;changed();show(step)}
      $('modal').close();tell('Brand profile saved on this device.')}
    catch{tell('Could not save the brand profile. Browser storage may be full.')}
  },'primary wide');
  dialog('Company branding',node('p','Your name, contact details and logo are saved in this browser and included in PDFs and Thrunox Word templates.','muted'),name.wrap,contact.wrap,pick,clear,save);
}
$('createTemplate').onclick=()=>uploadTemplate();$('brandProfile').onclick=brandDialog;
$('zoom').onclick=()=>{
  const wrap=node('div',undefined,'enlarged');
  try{wrap.append(...layout(draft).map((lines,i)=>paper(lines,i)));dialog('Document preview',wrap)}
  catch(e){tell(e.message)}
};
function download(blob,name){
  const a=node('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
async function review(panel){
  const rev=revision;
  panel.append(node('h2',step==='Finish'?'Finish your document':'Review your document'));
  const error=check(draft);
  if(error){
    $('navigation').lastChild.disabled=true;
    panel.append(node('p',error,'note'),row(button('Fill details',()=>show('Fill details'),'primary'),button('Edit wording',()=>show('Edit'))));
    return;
  }
  if(step==='Review'){
    try{
      const count=layout(draft).length;
      panel.append(node('strong',count+(count===1?' page':' pages')+' · All fields complete'),
        node('p','Check names, dates, amounts, signature spaces and page breaks.'),
        node('p',draft.brand?'Company letterhead included on page one.':'No company branding applied.','muted'),
        node('p',warning,'note'));
    }catch(e){panel.append(node('p',e.message,'note'));$('navigation').lastChild.disabled=true}
    return;
  }
  const status=node('p','Preparing PDF…');status.setAttribute('role','status');panel.append(status);
  try{
    const pages=layout(draft);
    const blob=await exportPdf(pages);
    if(revision!==rev)return;
    const name=template.source?.replace(/\.docx?$/i,'')||draft.title.trim().replace(/[^\p{L}\p{N} _-]/gu,'').slice(0,90)||'Document';
    pdfUrl=URL.createObjectURL(blob);
    const link=node('a','Download PDF','primary wide');link.href=pdfUrl;link.download=name+'.pdf';if(publicIds.has(template.id))link.dataset.traced='';link.onclick=()=>traceTemplate(template,'Download PDF');
    status.textContent='Your PDF is ready. Check all pages before using it.';
    panel.append(link,button('Download editable Word',()=>download(exportWord(draft),name+'.docx')),
      node('p',template.source?'Editable Word includes your letterhead and logo when applied. Page breaks may vary by app.':'Word includes the text. Logos and page layout are PDF only.','muted'),
      button('Save PDF to My Documents',async()=>{
        if(!confirm(privacy+' Save the PDF here?'))return;
        try{await saveCopy(blob,name+'.pdf');tell('PDF saved in My Documents.')}catch{tell('Storage unavailable. Download your PDF instead.')}
      }));
    actions(panel,blob,name+'.pdf');
  }catch(e){status.textContent='Unable to prepare the PDF. '+e.message}
}
const initialControls=[$('cards'),$('createTemplate'),$('brandProfile'),$('myDrafts')];
initialControls.forEach(control=>{control.inert=true});
const initialCat=new URLSearchParams(location.search).get('category');
if(initialCat&&categories.includes(initialCat)){$('category').value=initialCat;tab='All';limit=24;}
gallery();
$('count').textContent+=' · Loading local drafts…';
try{await refreshTemplates()}finally{initialControls.forEach(control=>{control.inert=false})}
const copyId=location.hash.match(/^#copy=([a-f0-9-]{36})$/)?.[1];
if(copyId){
  history.replaceState(null,'',location.pathname);
  try{await openCopy(await copies('get',copyId))}catch{tell('Copy unavailable. Check My Documents.')}
}
if(location.hash==='#drafts')listDrafts();
if(location.hash==='#branding'&&plan?.batch)brandDialog();
const resumeId=location.hash.match(/^#draft=([a-f0-9-]{36})$/)?.[1];
if(resumeId){
  const saved=await records('get',resumeId).catch(()=>null);
  if(saved)begin(find(saved.template),saved);
  else tell('This draft is unavailable on this device.');
}
function guidedTemplate(){
  if(draft)return;
  const id=location.hash.match(/^#template=([a-z0-9-]+)$/i)?.[1];
  const selected=id&&find(id);
  if(selected&&!selected.custom)inspect(selected);
  if(location.hash==='#create-template')uploadTemplate();
}
guidedTemplate();
window.addEventListener('hashchange',guidedTemplate);


function actions(panel,blob,name){
  const edit=node('details'),tools=node('div',undefined,'choices');
  edit.append(node('summary','Edit PDF'),tools);
  tools.append(node('p','Open a tool in a new tab. Save and return to keep a separate PDF copy.','muted'),
    button('Arrange, rotate or remove pages ↗',()=>sendPdf(blob,name,'','organize')),
    button('Page numbers, bookmarks or annexures ↗',()=>sendPdf(blob,name,'','prepare')));
  tools.append(button('Compress PDF ↗',()=>sendPdf(blob,name,'','compress')),
    button('Add watermark ↗',()=>sendPdf(blob,name,'','watermark')));
  const modifiers=import('./modify.js');
  modifiers.catch(()=>{});
  for(const [mode,label] of [['merge','Append a PDF']]){
    const control=button(label,async()=>{
      control.disabled=true;
      try{
        const {modify}=await modifiers;
        const result=await modify(blob,mode);
        if(result)openCopy({blob:result,name:name.replace(/\.pdf$/i,'')+'-'+mode+'.pdf'});
      }catch(e){tell(e.message)}
      finally{control.disabled=false}
    });
    tools.append(control);
  }
  const execute=node('details'),choices=node('div',undefined,'choices');
  execute.append(node('summary','eStamp & eSign'),choices);
  const select=node('select');select.setAttribute('aria-label','Stamping and signing options');
  for(const [key,label] of [['stamp','eStamp preview'],['sign','eSign sandbox'],['both','eStamp + eSign preview']])select.add(new Option(label,key));
  const consent=node('label',undefined,'consent'),box=node('input');box.type='checkbox';
  consent.append(box,draft.source||/^NOX-T\d{3}/.test(name)
    ?'I reviewed this PDF, resolved the alternatives and confirmed applicable stamp duty, signing eligibility, formalities and legal approval.'
    :'I reviewed this PDF.');
  const next=button('Continue in a new tab ↗',()=>sendPdf(blob,name,select.value),'primary');
  next.disabled=true;box.onchange=()=>next.disabled=!box.checked;
  choices.append(node('p','Stamping is simulated. Signing can send a test invitation after separate confirmation.','note'),select,consent,next);
  const reviewTools=node('details'),reviewList=node('div',undefined,'choices');
  reviewTools.append(node('summary','Review & verify'),reviewList);
  reviewList.append(button('Compare with another PDF ↗',()=>sendPdf(blob,name,'','compare')),
    button('Verify SHA-256 ↗',()=>sendPdf(blob,name,'','hash')));
  panel.append(edit,reviewTools,execute);
}
async function openCopy(file){
  if(!file)throw Error('Missing copy');
  const {blob,name}=file;
  const panel=node('div',undefined,'choices'),canvas=node('canvas'),status=node('p','Opening PDF…');
  const prev=button('Previous',()=>render(index-1)),next=button('Next',()=>render(index+1));
  prev.disabled=next.disabled=true;
  const controls=row(prev,status,next);
  panel.append(controls,canvas,button('Download PDF',()=>download(blob,name),'primary'));
  if(!file.id)panel.append(button('Save copy on this device',async event=>{
    const btn=event.currentTarget;
    if(!confirm(privacy+' Save PDF?'))return;
    try{file.id=await saveCopy(blob,name);btn.textContent='Saved in My Documents';btn.disabled=true}
    catch{tell('Unable to save. Download the PDF instead.')}
  }));
  actions(panel,blob,name);
  panel.append(button('My Documents',listDrafts));
  dialog(name,panel);
  let pdf,index=1;
  const observer=new MutationObserver(()=>{
    if(!$('modal').open||!panel.isConnected){
      observer.disconnect();pdf?.destroy();
    }
  });
  observer.observe($('modal'),{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  async function render(n){
    next.disabled=prev.disabled=true;
    try{
      const page=await pdf.getPage(n),size=page.getViewport({scale:1});
      const viewport=page.getViewport({scale:Math.min(1400/size.width,2100/size.height)});
      canvas.width=viewport.width;canvas.height=viewport.height;
      await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
      index=n;status.textContent=n+' / '+pdf.numPages;
    }catch{status.textContent='Download to review this page.'}
    prev.disabled=index===1;next.disabled=index===pdf.numPages;
  }
  try{
    const {loadLocalPdf}=await import('../pdf-local.js');
    pdf=await loadLocalPdf(new Uint8Array(await blob.arrayBuffer()));
    if(!panel.isConnected||!$('modal').open){pdf.destroy();return}
    await render(1);
  }catch{status.textContent='Download to review the PDF.'}
}
