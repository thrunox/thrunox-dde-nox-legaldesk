import {h,button} from './dom.js';
const {guide}=await import('./output-guide.js'+new URL(import.meta.url).search);
const {fieldModel,kinds,bounds,conflicts,pageList}=await import('./fields.js'+new URL(import.meta.url).search);
export {fieldModel,kinds};

function menu(label,options){
  return h('select',{'aria-label':label},options.map(([value,name])=>h('option',{value},name)));
}
function position(el,b){
  Object.assign(el.style,{left:b.x*100+'%',top:b.y*100+'%',width:b.w*100+'%',height:b.h*100+'%'});
}
export function placement(reader,model,people,back,next){
  const paper=reader.paper,pages=[...paper.children],count=pages.length;
  const signers=people.flatMap((p,i)=>p.role==='signer'?[[i,(i+1)+' · '+p.name]]:[]);
  const owner=menu('Active signer',signers),kind=menu('Field type',Object.entries(kinds));
  const boxList=menu('Placed fields',[]);
  const viewer=h('div',{class:'place-view'});
  const notice=h('p',{role:'status',class:'place-notice'});
  const badge=h('span',{class:'place-dot','aria-hidden':'true'});
  const details=h('p',{class:'stamp-help'});
  const undo=button('Undo',()=>history(false)),redo=button('Redo',()=>history(true));
  const auto=button('Place missing signatures on last page',()=>{
    if(!model.auto(count))return message('No clear space for another box. Move fields or add a signature on another page.');
    select(model.boxes.at(-1).id,true);
    message('Check that the suggested boxes leave the document text visible.');
  });
  const add=button('Add field',()=>{
    const i=reader.current,rect=pages[i].getBoundingClientRect(),area=paper.getBoundingClientRect();
    const x=(Math.max(area.left,rect.left)+Math.min(area.right,rect.right))/2;
    const y=(Math.max(area.top,rect.top)+Math.min(area.bottom,rect.bottom))/2;
    place(i,x,y);
  },'btn primary');
  const duplicate=button('Duplicate',()=>{
    const b=current();if(!b)return;
    select(model.duplicate(b),true);
  });
  const remove=button('Delete',()=>{model.remove(selected);selected=null;draw()});
  const target=menu('Copy to',[['last','Last page'],['all','All pages'],['custom','Selected pages']]);
  const range=h('input',{'aria-label':'Page numbers',placeholder:'e.g. 1, 3–5',hidden:true});
  target.onchange=()=>{range.hidden=target.value!=='custom'};
  const copy=button('Apply',()=>{
    const list=target.value==='last'?[count]:target.value==='all'?pages.map((_,i)=>i+1):pageList(range.value.replaceAll('–','-'),count);
    if(!list.length)return message('Choose valid pages from 1 to '+count+'. Example: 1, 3-5.');
    const n=model.copy(current(),list);
    draw();
    if(!n)message('Identical fields already exist on the selected pages.');
  });
  const value=h('input',{type:'text',maxlength:80,autocomplete:'off'});
  const caption=h('span');
  const editValue=h('label',{class:'field-row',hidden:true},caption,value);
  const checked=h('input',{type:'checkbox'});
  const editCheck=h('label',{class:'checkbox',hidden:true},checked,'Checked in preview PDF');
  function setValue(next){
    const box=current();
    if(!box||box.value===next)return;
    model.update({...box,value:next});draw();
  }
  value.onchange=()=>setValue(value.value.trim());
  checked.onchange=()=>setValue(checked.checked);
  const actions=h('div',{class:'edit-box'},boxList,details,editValue,editCheck,h('div',{class:'actions'},duplicate,remove),
    h('label',{class:'field-row'},h('span',{},'Copy position to'),target),range,copy);
  const review=button('Review invitation',()=>{
    const collision=conflicts(model.boxes);
    if(collision.size){select([...collision][0],true);return}
    const missing=model.missing();
    if(missing.length){
      owner.value=people.indexOf(missing[0]);kind.value='signature';selected=null;draw();
      owner.focus();return;
    }
    next();
  },'btn primary');
  const palette=h('div',{class:'palette'},
    h('label',{class:'field-row'},h('span',{},badge,'Signer'),owner),
    h('label',{class:'field-row'},h('span',{},'Add to page'),kind),add);
  const impact=guide('Placement preview','');
  impact.setAttribute('aria-live','polite');
  const tools=h('aside',{class:'field-tools'},palette,impact,
    h('p',{class:'stamp-help'},'Tap the PDF to place a field. Drag to move it or use the corner to resize.'),
    h('div',{class:'actions'},undo,redo),auto,actions,notice,
    h('div',{class:'actions'},button('Back',back),review));
  const layout=h('div',{class:'placement'},viewer,tools);
  let selected=null,gesture;
  const current=()=>model.boxes.find(b=>b.id===selected);
  const find=id=>paper.querySelector('[data-field="'+id+'"]');
  function message(text){notice.textContent=text}
  function history(forward){
    if(forward)model.redo();else model.undo();
    select(model.boxes.at(-1)?.id??null);
  }
  function select(id,reveal=false){
    selected=id;
    const b=current();
    if(b){owner.value=people.indexOf(b.owner);kind.value=b.kind}
    draw();
    if(reveal&&b){
      reader.jump(b.page-1);
      const rect=find(id).getBoundingClientRect(),area=paper.getBoundingClientRect();
      paper.scrollBy(rect.left+rect.width/2-area.left-area.width/2,rect.top+rect.height/2-area.top-area.height/2);
      if(matchMedia('(max-width:850px)').matches)viewer.scrollIntoView({block:'nearest'});
    }
  }
  boxList.onchange=()=>select(Number(boxList.value),true);
  owner.onchange=kind.onchange=()=>{selected=null;draw()};
  function place(index,x,y){
    const rect=pages[index].getBoundingClientRect();
    select(model.add(people[owner.value],kind.value,index+1,(x-rect.left)/rect.width,(y-rect.top)/rect.height));
  }
  function draw(){
    const collision=conflicts(model.boxes),missing=model.missing(),b=current();
    paper.querySelectorAll('.sign-box').forEach(node=>node.remove());
    const options=[h('option',{value:''},'Select a field ('+model.boxes.length+')')];
    for(const item of model.boxes){
      const slot=people.indexOf(item.owner);
      const label=kinds[item.kind]+' · '+(item.kind==='checkbox'?(item.value?'☑ ':'☐ ')+item.owner.name:item.value||item.owner.name);
      const node=h('div',{class:'sign-box','data-field':item.id,'data-slot':slot,
        tabindex:0,role:'button','aria-pressed':item.id===selected?'true':'false',
        'aria-label':label+' on page '+item.page,title:label},
        h('b',{},(slot+1)+' · '+label),h('i',{'aria-hidden':'true'}));
      node.classList.toggle('clash',collision.has(item.id));
      position(node,item);
      pages[item.page-1].append(node);
      options.push(h('option',{value:item.id},'p. '+item.page+' · '+label));
    }
    boxList.replaceChildren(...options);boxList.value=b?.id??'';
    const reason=kind.value==='signature'
      ? 'The local PDF shows a typed signature here. Leegality uses its saved position.'
      : 'This field appears in your local preview PDF after simulated signing. NOX does not send it to Leegality.';
    const title=kinds[kind.value]+' · Preview only';
    if(impact.firstChild.textContent!==title){
      impact.firstChild.textContent=title;
      impact.lastChild.textContent=reason;
    }
    badge.dataset.slot=owner.value;
    undo.disabled=!model.canUndo;redo.disabled=!model.canRedo;
    auto.hidden=!missing.length;
    actions.hidden=!model.boxes.length;
    editValue.hidden=!['text','seal'].includes(b?.kind);
    editCheck.hidden=b?.kind!=='checkbox';
    caption.textContent=b?.kind==='seal'?'Sample seal label':'Preview text';
    value.placeholder=b?.kind==='seal'?b.owner.name:'Sample text';
    value.value=typeof b?.value==='string'?b.value:'';
    checked.checked=b?.value===true;
    duplicate.disabled=remove.disabled=copy.disabled=target.disabled=range.disabled=!b;
    details.textContent=b?'Page '+b.page+' · '+Math.round(b.w*100)+'% wide · '+Math.round(b.h*100)+'% high':'Select a box to edit it.';
    notice.classList.toggle('problem',!!(missing.length||collision.size));
    message(collision.size?'Overlapping fields on page '+model.boxes.find(item=>collision.has(item.id)).page+'. Move or delete a highlighted box.':
      missing.length?'Signature needed for '+missing.map(p=>p.name).join(', ')+'.':model.boxes.length+' fields placed. All signers have a signature box.');
  }

  const controller=new AbortController();
  function listen(type,fn){paper.addEventListener(type,fn,{signal:controller.signal})}
  listen('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||gesture)return;
    const sheet=e.target.closest('.sp-sheet');
    if(!sheet)return;
    const node=e.target.closest('.sign-box');
    gesture={pointer:e.pointerId,x:e.clientX,y:e.clientY,sheet};
    if(!node)return;
    e.preventDefault();
    const box=model.boxes.find(b=>b.id===Number(node.dataset.field));
    Object.assign(gesture,{box,node,resize:e.target.tagName==='I',rect:sheet.getBoundingClientRect()});
    paper.setPointerCapture(e.pointerId);
    node.classList.add('moving');
  });
  listen('pointermove',e=>{
    if(gesture?.pointer!==e.pointerId||!gesture.box)return;
    const {box,rect,resize,node}=gesture;
    const x=(e.clientX-gesture.x)/rect.width,y=(e.clientY-gesture.y)/rect.height;
    const changed=resize?{w:Math.min(1-box.x,box.w+x),h:Math.min(1-box.y,box.h+y)}:{x:box.x+x,y:box.y+y};
    gesture.next=bounds({...box,...changed});
    position(node,gesture.next);
  });
  listen('pointerup',e=>{
    if(gesture?.pointer!==e.pointerId)return;
    const g=gesture;gesture=null;
    if(g.box){
      if(g.next)model.update(g.next);
      select(g.box.id);
    }else if(Math.hypot(g.x-e.clientX,g.y-e.clientY)<6&&g.sheet===e.target.closest('.sp-sheet')){
      place(pages.indexOf(g.sheet),e.clientX,e.clientY);
    }
  });
  function cancel(e){
    if(gesture?.pointer!==e.pointerId)return;
    gesture=null;draw();
  }
  listen('pointercancel',cancel);
  listen('lostpointercapture',cancel);
  listen('keydown',e=>{
    const id=Number(e.target.closest('.sign-box')?.dataset.field);
    const box=model.boxes.find(b=>b.id===id);
    if(!box)return;
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(dir){
      const [x,y]=dir.map(v=>v*.01);
      model.update({...box,...(e.shiftKey?{w:box.w+x,h:box.h+y}:{x:box.x+x,y:box.y+y})});
    }else if(e.key==='Delete'||e.key==='Backspace')model.remove(id);
    else if(!['Enter',' '].includes(e.key))return;
    e.preventDefault();select(id);(find(id)||paper).focus({preventScroll:true});
  });
  pages.forEach(page=>{if(page.getAttribute('role')==='img')page.setAttribute('role','group')});
  reader.borrow(viewer,()=>{
    controller.abort();
    paper.querySelectorAll('.sign-box').forEach(node=>node.remove());
    pages.forEach(page=>{if(page.getAttribute('role')==='group')page.setAttribute('role','img')});
  });
  draw();
  return layout;
}
