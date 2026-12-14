import {inspectSource, operateWorker, openVerifiedPdf, pageGeometry} from '../split-pdf/processing.js';
import {DESKTOP_LIMIT, JOB_TIMEOUT} from '../split-pdf/limits.js';

const $=id=>document.getElementById(id);
const node=(tag,props={})=>Object.assign(document.createElement(tag),props);
const {compareLayouts,range}=await import('./rebuild.js'+new URL(import.meta.url).search);
const rowsPerPage=12;
function sections(file,end,outline=[]){
  const base={file,start:1,end,title:file.name.replace(/\.pdf$/i,'').slice(0,72),ann:false};
  const starts=new Map();
  for(const {page,title} of outline){
    if(!starts.has(page))starts.set(page,{...base,start:page,title:title.trim().slice(0,72)});
  }
  if(!starts.has(1))starts.set(1,base);
  const ordered=[...starts.values()].sort((a,b)=>a.start-b.start);
  return ordered.map((item,i)=>({...item,end:ordered[i+1]?ordered[i+1].start-1:end}));
}
const sum=(list,fn)=>list.reduce((n,item)=>n+fn(item),0);
function letters(n){
  let label='';
  while(n){ n--;label=String.fromCharCode(65+n%26)+label;n=Math.floor(n/26); }
  return label;
}
export function bundleEditor({message,readOutline,accept,restore,show,review,finish}){
  let parts=[],saved=null,job=null,annexureMode=false,rebuild=false,sequence=0;
  const files=()=>[...new Set(parts.map(p=>p.file))];
  const options=()=>({include:$('include').checked,dividers:$('dividers').checked,style:$('style').value});
  function plan(){
    const {include,dividers,style}=options();
    const indexCount=include?Math.ceil(parts.length/rowsPerPage):0;
    let count=indexCount,n=0;
    const entries=parts.map((part,i)=>{
      part.id??=++sequence;
      let label='';
      if(part.ann){
        n++;label='Annexure '+(style==='alpha'?letters(n):style+n);
      }
      const title=part.title.trim(),heading=label?label+' - '+title:title;
      const first=count+1,divider=!!label&&dividers;
      count+=part.end-part.start+1+Number(divider);
      return {id:part.id,title,label,heading,first,last:count,divider,start:part.start,end:part.end,
        file:part.file,indexPage:Math.floor(i/rowsPerPage),y:694-(i%rowsPerPage)*50};
    });
    return {indexCount,entries,count};
  }
  function refresh(){
    const layout=plan();
    const {entries,count,indexCount}=layout;
    const diff=saved?compareLayouts(saved.layout,layout):null;
    $('changes').hidden=!saved;
    $('make').textContent=saved||rebuild?'Rebuild and review PDF':'Build and review PDF';
    $('notice').hidden=!!saved;
    const impact=review(layout);
    if(diff){
      $('changes').classList.toggle('pending',!!diff.changes);
      $('delta').textContent=(diff.changes?diff.changes+' section'+(diff.changes===1?'':'s')+' changed':'No section changes')+
        ' · '+(saved.layout.count===count?count+' pages':saved.layout.count+' → '+count+' pages');
      $('impact').textContent=impact.description;
      const removed=diff.removed.map(e=>'Removed '+e.heading+' (was '+range(e)+')');
      if(impact.dropped.length)removed.push('Bookmarks without a destination: '+impact.dropped.join(', '));
      $('removed').replaceChildren(...removed.map(textContent=>node('li',{textContent})));
      $('revert').disabled=!diff.changes&&saved.style===$('style').value&&saved.dividers===$('dividers').checked&&saved.include===$('include').checked;
    }
    const inputs=files();
    const bytes=sum(inputs,f=>f.size);
    const size=bytes<1e6?Math.ceil(bytes/1000)+' KB':(bytes/1e6).toFixed(2)+' MB';
    $('totals').textContent=inputs.length+(inputs.length===1?' PDF':' PDFs')+' · '+size+' · '+sum(parts,p=>p.end-p.start+1)+' source pages · '+indexCount+(indexCount===1?' index page':' index pages')+' · '+count+' final pages';
    $('more').disabled=inputs.length>=20;
    $('make').disabled=!entries.length||entries.some(e=>!e.title);
    entries.forEach((e,i)=>{
      const row=$('entries').children[i];
      row.querySelector('b').textContent=e.label||'Document '+(i+1);
      const label=diff?.rows[i].label;
      row.classList.toggle('diff',!!label);
      const cell=row.querySelector('.range');
      const after=node('span',{className:'after',textContent:(e.first===e.last?'PDF page ':'PDF pages ')+range(e)});
      cell.replaceChildren(after);
      if(label)cell.prepend(node('span',{className:'before',textContent:label}));
    });
  }
  function draw(){
    $('entries').replaceChildren();
    parts.forEach((part,i)=>{
      const row=node('div',{className:'entry'}),info=node('div',{className:'info'});
      const title=node('input',{value:part.title,maxLength:72,placeholder:'Section title'});
      title.setAttribute('aria-label','Section '+(i+1)+' title');
      title.oninput=()=>{part.title=title.value;refresh()};
      info.append(node('b'),node('small',{textContent:part.file.name+' · '+part.start+'–'+part.end}),title);
      const ann=node('input',{type:'checkbox',checked:part.ann});
      ann.onchange=()=>{part.ann=ann.checked;refresh()};
      const label=node('label',{className:'check'});
      label.append(ann,'Annexure');
      const actions=node('div',{className:'entry-actions'});
      function action(text,description,disabled,fn){
        const button=node('button',{type:'button',textContent:text,disabled,onclick:fn});
        button.setAttribute('aria-label',description+' section '+(i+1));
        actions.append(button);
      }
      for(const d of [-1,1]) action(d<0?'↑':'↓',d<0?'Move up':'Move down',!parts[i+d],()=>{
        parts.splice(i+d,0,parts.splice(i,1)[0]);draw();
        $('entries').children[i+d].querySelector('input').focus();
      });
      action('Split','Split',part.start===part.end,()=>{
        if(row.querySelector('.break'))return;
        const group=node('div',{className:'break'});
        const label=node('label',{textContent:'New section starts on original page'});
        const page=node('input',{type:'number',min:part.start+1,max:part.end,value:part.start+1,required:true});
        label.append(page);
        const confirmSplit=node('button',{textContent:'Split section'});
        confirmSplit.onclick=()=>{
          if(!page.reportValidity())return;
          const start=Number(page.value);
          parts.splice(i+1,0,{...part,id:undefined,start,title:'Section starting on page '+start});
          part.end=start-1;draw();$('entries').children[i+1].querySelector('input').select();
        };
        group.append(label,confirmSplit,node('button',{textContent:'Cancel',onclick:()=>group.remove()}));
        row.append(group);page.select();
      });
      action('Remove','Remove',parts.length===1,()=>{
        if(confirm('Exclude this section and its pages from the bundle?')){parts.splice(i,1);draw()}
      });
      row.append(info,label,node('div',{className:'range'}),actions);
      $('entries').append(row);
    });
    refresh();
  }
  function lock(value){
    job=value;
    for(const id of ['arrange','choose','reset','index','rebuild','annexures','pagination','bookmarks']) $(id).disabled=!!job;
    $('stop').hidden=!job;
  }
  function enter(mode){
    annexureMode=mode==='annexures';
    rebuild=mode==='rebuild';
    if(rebuild)$('include').checked=true;
    if(!parts.length){
      $('include').checked=true;$('dividers').checked=annexureMode;$('style').value='P-';
    }
    if(parts.length){show();draw()}
  }
  async function add(incoming){
    if(job||!incoming.length)return;
    const existing=files();
    if(existing.length+incoming.length>20)return message('Choose up to 20 PDFs in total.',true);
    if(incoming.some(f=>!f.size||f.size>40_000_000))return message('Each PDF must be nonempty and at most 40 MB.',true);
    if(sum([...existing,...incoming],f=>f.size)>100_000_000)return message('Combined file size exceeds 100 MB.',true);
    const controller=new AbortController();
    lock(controller);
    try {
      const added=[];
      let total=sum(parts,p=>p.end-p.start+1);
      for(const file of incoming){
        message('Checking '+file.name+'…');
        const checked=await inspectSource(file,DESKTOP_LIMIT,controller);
        try{
          total+=checked.pageCount;
          if(total>300)throw Error('Select no more than 300 source pages.');
          if(!annexureMode&&!parts.length&&incoming.length===1){
            let outline=[];
            try{outline=await readOutline(checked.document)}catch{ /* Use the file name for unsupported outlines. */ }
            added.push(...sections(file,checked.pageCount,outline));
          }else{
            const [entry]=sections(file,checked.pageCount);
            entry.ann=annexureMode&&(parts.length+added.length>0||incoming.length===1);
            added.push(entry);
          }
        }finally{checked.dispose()}
      }
      parts.push(...added);show();draw();message();
    }catch(error){message(controller.signal.aborted?'Selection cancelled.':error.message,true)}
    finally{lock(null)}
  }
  $('more').onclick=()=>$('file').click();
  $('stop').onclick=()=>job?.abort();
  for(const id of ['include','dividers','style'])$(id).onchange=refresh;
  function revert(){
    if(saved){
      parts=saved.parts.map(p=>({...p}));
      $('include').checked=saved.include;$('dividers').checked=saved.dividers;$('style').value=saved.style;
    }else parts=[];
  }
  $('revert').onclick=()=>{revert();draw();message('Restored the last built section list.')};
  $('back').onclick=()=>{revert();restore()};
  $('make').onclick=async()=>{
    if(job)return;
    const layout=plan();
    if(layout.entries.some(e=>!e.title))return message('Enter a title for every section.',true);
    if(!$('include').checked&&!layout.entries.some(e=>e.divider||e.label)&&annexureMode)
      return message('Mark an annexure or turn on the index.',true);
    const impact=review(layout);
    if(impact.marks?.length>500)return message('This would exceed 500 bookmarks. Reduce the section count or remove bookmarks first.',true);
    if(impact.dropped.length&&!confirm('These bookmarks no longer have a destination and will be removed: '+impact.dropped.join(', ')+'. Continue?'))return;
    const controller=new AbortController(),{signal}=controller;
    lock(controller);message('Building the index, bookmarks and page links…');
    const timer=setTimeout(()=>controller.abort(),JOB_TIMEOUT);
    let checked,accepted=false;
    try {
      const bytes=await operateWorker({bundle:layout,marks:impact.marks},signal,[],new URL('./write.js'+new URL(import.meta.url).search,import.meta.url));
      const file=new File([bytes],'Document-bundle.pdf',{type:'application/pdf'});
      checked=await openVerifiedPdf(file,signal,layout.count);
      const doc=checked.document;
      const marks=await readOutline(doc);
      const expected=impact.marks??layout.entries.map(e=>({title:e.heading,page:e.first,level:0,section:e.id}));
      if(marks.length!==expected.length||marks.some((m,i)=>m.page!==expected[i].page||m.title!==expected[i].title||m.level!==expected[i].level))
        throw Error('Bookmark verification failed.');
      for(let i=0;i<layout.indexCount;i++){
        const annotations=await (await doc.getPage(i+1)).getAnnotations();
        const rows=layout.entries.filter(e=>e.indexPage===i);
        if(annotations.length!==rows.length)throw Error('Some index links are missing.');
        for(let j=0;j<rows.length;j++){
          if(await doc.getPageIndex(annotations[j].dest[0])!==rows[j].first-1)throw Error('Index link verification failed.');
        }
      }
      const geometry=[];
      for(let i=1;i<=layout.count;i++){
        signal.throwIfAborted();
        geometry.push(pageGeometry(await doc.getPage(i)));
      }
      signal.throwIfAborted();
      accept(file,{...checked,pageCount:layout.count,geometry},expected,layout,impact);
      saved={layout,parts:parts.map(p=>({...p})),...options()};
      checked=null;accepted=true;
    }catch(error){
      checked?.dispose();
      message(signal.aborted?'Build stopped. Your sections are unchanged.':error.message,true);
    }finally{clearTimeout(timer);lock(null)}
    if(accepted)await finish();
  };
  return {enter,add,
    reset(){parts=[];saved=null},
    seed(file,end,outline){
      parts=sections(file,end,outline);
      const entries=parts.map(part=>{
        part.id=++sequence;
        return {...part,first:part.start,last:part.end,divider:false,heading:part.title};
      });
      const marks=outline.map(mark=>({...mark}));
      for(const entry of entries){
        const mark=marks.find(m=>m.page===entry.first);
        if(mark)mark.section=entry.id;
        else marks.unshift({title:entry.heading,page:entry.first,level:0,section:entry.id});
      }
      return {entries,marks,count:end,indexCount:0};
    }
  };
}
