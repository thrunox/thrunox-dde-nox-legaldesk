// Coordinates are fractions of the displayed page, after crop and rotation.
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export const kinds={signature:'Signature',initials:'Initials',date:'Date',name:'Name',text:'Text',seal:'Company seal',checkbox:'Checkbox'};
export function bounds(box){
  const w=clamp(box.w,.08,1),h=clamp(box.h,.04,1);
  return {...box,w,h,x:clamp(box.x,0,1-w),y:clamp(box.y,0,1-h)};
}
export function pageList(value,count){
  const pages=new Set();
  for(const token of value.split(',')){
    const match=token.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if(!match)return [];
    const first=Number(match[1]),last=Number(match[2]??match[1]);
    if(first<1||last<first||last>count)return [];
    for(let n=first;n<=last;n++)pages.add(n);
  }
  return [...pages];
}
export function conflicts(boxes){
  const pages=new Map(),ids=new Set();
  for(const b of boxes){
    const others=pages.get(b.page)||[];
    for(const a of others){
      if(a.x<b.x+b.w-1e-7&&b.x<a.x+a.w-1e-7&&a.y<b.y+b.h-1e-7&&b.y<a.y+a.h-1e-7){
        ids.add(a.id);ids.add(b.id);
      }
    }
    others.push(b);pages.set(b.page,others);
  }
  return ids;
}
export function fieldModel(){
  let boxes=[],undo=[],redo=[],serial=0,signers=[];
  function commit(next){
    undo.push(boxes);
    if(undo.length>50)undo.shift();
    redo=[];boxes=next;
  }
  function add(owner,kind,page,x,y){
    const [w,h]=({initials:[.16,.07],date:[.22,.06],name:[.28,.06],checkbox:[.08,.05],seal:[.19,.14]})[kind]||[.3,.09];
    const box=bounds({id:++serial,owner,kind,page,x:x-w/2,y:y-h/2,w,h});
    commit([...boxes,box]);
    return box.id;
  }
  return {
    get boxes(){return boxes},get canUndo(){return undo.length>0},get canRedo(){return redo.length>0},
    reset(){boxes=[];undo=[];redo=[];signers=[];serial=0},
    sync(people){
      const next=people.filter(p=>p.role==='signer');
      if(signers.length!==next.length||signers.some(p=>!next.includes(p))){
        boxes=boxes.filter(b=>next.includes(b.owner));
        undo=[];redo=[];
      }
      signers=next;
    },
    missing(){return signers.filter(p=>!boxes.some(b=>b.owner===p&&b.kind==='signature'))},
    add,
    duplicate(box){
      const y=box.y+2*box.h+.02<=1?box.y+box.h+.02:box.y-box.h-.02;
      const copy=bounds({...box,id:++serial,y});
      commit([...boxes,copy]);return copy.id;
    },
    update(box){commit(boxes.map(b=>b.id===box.id?bounds(box):b))},
    remove(id){commit(boxes.filter(b=>b.id!==id))},
    copy(box,pages){
      const copies=[];
      for(const page of pages){
        if(boxes.some(b=>b.owner===box.owner&&b.kind===box.kind&&b.page===page&&b.x===box.x&&b.y===box.y&&b.w===box.w&&b.h===box.h))continue;
        copies.push({...box,page,id:++serial});
      }
      if(copies.length)commit([...boxes,...copies]);
      return copies.length;
    },
    auto(page){
      const missing=this.missing(),added=[];
      for(const owner of missing){
        let available;
        for(const y of [.82,.69,.56,.43,.30,.17,.04]){
          for(const x of [.09,.56]){
            const b={x,y,w:.34,h:.09,page,kind:'signature',owner,id:++serial};
            if(!conflicts([...boxes.filter(item=>item.page===page),...added,b]).has(b.id)){available=b;break}
          }
          if(available)break;
        }
        if(!available)return false;
        added.push(available);
      }
      if(added.length)commit([...boxes,...added]);
      return true;
    },
    undo(){if(undo.length){redo.push(boxes);boxes=undo.pop()}},
    redo(){if(redo.length){undo.push(boxes);boxes=redo.pop()}},
    report(people){return boxes.map(({owner,id,...position})=>({...position,recipientIndex:people.indexOf(owner)}))}
  };
}
