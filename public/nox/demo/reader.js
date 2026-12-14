import {PreviewPages} from '../split-pdf/view.js';

export function createReader(el){
  const paper=el('page-view'), rail=el('thumbs'), reader=el('reader');
  const sheets=new PreviewPages(paper,true), thumbs=new PreviewPages(rail,false);
  const dialog=el('fullscreen-dialog'), toggle=el('toggle-pages');
  const narrow=matchMedia('(max-width: 680px)');
  let host=el('reader-slot'),release;
  function restore(){
    if(!release)return;
    release();release=null;
    host=el('reader-slot');host.append(reader);
  }
  function borrow(node,cleanup){
    restore();host=node;host.append(reader);release=cleanup;
  }
  let current=0, scale=1, source, jumpTop;
  function select(index){
    rail.children[current]?.removeAttribute('aria-current');
    current=index;
    const item=rail.children[index];
    el('page-indicator').textContent=item?'Page '+(index+1)+' of '+rail.children.length:'No PDF loaded';
    if(!item)return;
    item.setAttribute('aria-current','page');
    if(item.offsetTop<rail.scrollTop||item.offsetTop+item.offsetHeight>rail.scrollTop+rail.clientHeight)
      rail.scrollTop=item.offsetTop-rail.clientHeight/2;
  }
  function jump(index){
    const target=paper.children[index];
    if(!target)return;
    paper.scrollTop=target.offsetTop-14;
    jumpTop=paper.scrollTop;
    select(index);
  }
  function track(){
    if(!paper.children.length||paper.scrollTop===jumpTop)return;
    jumpTop=null;
    const edge=paper.scrollTop+Math.min(85,paper.clientHeight*.2);
    let i=current;
    while(i>0&&paper.children[i].offsetTop>edge)i--;
    while(paper.children[i+1]?.offsetTop<=edge)i++;
    if(paper.scrollTop>0&&paper.scrollTop+paper.clientHeight>=paper.scrollHeight-2)i=paper.children.length-1;
    if(i!==current)select(i);
  }
  sheets.onLayout=before=>{if(before===jumpTop)jumpTop=paper.scrollTop;else track()};
  paper.onscroll=track;
  function resize(change){
    const index=current, target=paper.children[index];
    const fraction=target?(paper.scrollTop-target.offsetTop+14)/Math.max(1,target.offsetHeight):0;
    change();
    if(target){
      paper.scrollTop=target.offsetTop-14+fraction*target.offsetHeight;
      jumpTop=paper.scrollTop;
    }
    sheets.refresh();thumbs.refresh();
  }
  function zoom(next){
    scale=Math.max(.5,Math.min(2.5,next));
    paper.style.setProperty('--width',scale*100+'%');
    el('zoom-level').textContent=Math.round(scale*100)+'%';
    el('zoom-in').disabled=scale===2.5;el('zoom-out').disabled=scale===.5;
    if(scale<=1)paper.scrollLeft=0;
  }
  function showRail(show){
    rail.hidden=!show;
    toggle.setAttribute('aria-expanded',String(show));
  }
  toggle.onclick=()=>resize(()=>showRail(rail.hidden));
  narrow.onchange=()=>resize(()=>showRail(!narrow.matches));
  showRail(!narrow.matches);
  el('zoom-in').onclick=()=>resize(()=>zoom(scale+.25));
  el('zoom-out').onclick=()=>resize(()=>zoom(scale-.25));
  el('fit').onclick=()=>resize(()=>zoom(1));
  el('fullscreen').onclick=()=>resize(()=>{
    if(narrow.matches)showRail(false);
    dialog.showModal();dialog.append(reader);el('fullscreen').hidden=true;
  });
  dialog.onclose=()=>{
    host.append(reader);el('fullscreen').hidden=false;
    jump(current);el('fullscreen').focus();
  };
  function clear(){
    restore();
    source=undefined;current=0;jumpTop=null;
    sheets.reset();thumbs.reset();zoom(1);select(0);
    reader.hidden=true;el('preview-empty').hidden=false;
  }
  function mount(doc,canvases){
    const next=doc||canvases;
    if(source===next)return;
    const index=doc?0:current;
    const oldZoom=scale,oldTop=paper.scrollTop;
    clear();
    if(!doc&&!canvases?.length)return;
    source=next;
    reader.hidden=false;el('preview-empty').hidden=true;
    if(doc){
      sheets.mount(doc);thumbs.mount(doc,null,jump);
    }else{
      // Agreement pages already exist as canvases. Only copy small thumbnails.
      canvases.forEach((canvas,i)=>{
        const sheet=document.createElement('div'),btn=document.createElement('button');
        sheet.className='sp-sheet';sheet.append(canvas);paper.append(sheet);
        const mini=document.createElement('canvas');
        mini.width=90;mini.height=Math.round(90*canvas.height/canvas.width);
        mini.getContext('2d').drawImage(canvas,0,0,mini.width,mini.height);
        btn.className='sp-jump';btn.type='button';btn.setAttribute('aria-label','Go to page '+(i+1));
        btn.append(mini,String(i+1));btn.onclick=()=>jump(i);rail.append(btn);
      });
      zoom(oldZoom);
    }
    jump(Math.min(index,paper.children.length-1));
    if(!doc&&oldTop){paper.scrollTop=oldTop;jumpTop=null;track()}
  }
  return {clear,mount,restore,borrow,jump,paper,get current(){return current}};
}
