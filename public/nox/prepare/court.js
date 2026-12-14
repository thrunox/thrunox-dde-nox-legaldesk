const $=id=>document.getElementById(id);
const sizes=geometry=>geometry.map(([x,y,r,t,rotation,unit])=>{
  const mm=unit*25.4/72;
  return rotation%180?[(t-y)*mm,(r-x)*mm]:[(r-x)*mm,(t-y)*mm];
});

export function filingReview(jump,readOutline){
  let active,dimensions=[];
  function guides(){
    $('paper').querySelectorAll('.guide').forEach(node=>node.remove());
    $('guideError').textContent='';
    if($('checks').hidden||!$('guides').checked)return;
    const inputs=['left','right','top','bottom'].map(side=>$(side+'Guide'));
    const [l,r,t,b]=inputs.map(input=>input.valueAsNumber);
    if(inputs.some(input=>!input.value||!input.checkValidity())){
      $('guideError').textContent='Enter whole millimetres from 0 to 200.';return;
    }
    const invalid=dimensions.findIndex(([w,h])=>l+r>=w||t+b>=h);
    if(invalid>=0){
      $('guideError').textContent='Guides hidden. Reduce margins to fit page '+(invalid+1)+'.';return;
    }
    dimensions.forEach(([w,h],i)=>{
      const box=document.createElement('div');
      box.className='guide';
      box.style.inset=[t/h,r/w,b/h,l/w].map(n=>n*100+'%').join(' ');
      $('paper').children[i].append(box);
    });
  }
  $('checks').oninput=guides;
  function result(kind,title,detail,pages=[]){
    const row=document.createElement('article'),heading=document.createElement('strong'),body=document.createElement('p');
    row.className=kind;
    heading.textContent=({pass:'Passed',review:'Review',unknown:'Not checked'})[kind]+' · '+title;
    body.textContent=detail;
    row.append(heading,body);
    if(pages.length){
      const targets=document.createElement('div');targets.className='targets';
      for(const i of pages){
        const button=document.createElement('button');
        button.textContent='Page '+(i+1);
        button.onclick=()=>{jump(i);$('review').click()};
        targets.append(button);
      }
      row.append(targets);
    }
    $('results').append(row);
  }
  function reset(){
    active=null;dimensions=[];
    $('manual').querySelectorAll('input').forEach(box=>box.checked=false);
    $('results').replaceChildren();
    $('progress').textContent='';
    guides();
  }
  async function scan(doc,geometry,bytes,label){
    $('snapshot').textContent=label+' · '+geometry.length+' pages · '+bytes.toLocaleString('en-US')+' bytes ('+(bytes/1e6).toFixed(2)+' MB)';
    if(active===doc){guides();return}
    reset();active=doc;dimensions=sizes(geometry);guides();
    const groups=new Map(),rotated=[],sparse=[],unread=[];
    dimensions.forEach(([w,h],i)=>{
      const key=Math.round(w)+' × '+Math.round(h)+' mm';
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(i);
      if(geometry[i][4]%360)rotated.push(i);
    });
    const mixed=groups.size>1;
    for(const [size,pages] of groups)result(mixed?'review':'pass',mixed?'Mixed sizes':'Uniform size',size+' · '+pages.length+' pages',mixed?pages:[]);
    result(rotated.length?'review':'pass','Page rotation',rotated.length?rotated.length+ (rotated.length===1?' page':' pages')+' with rotation. Check reading direction.':'No PDF rotation flags.',rotated);
    try{
      const outline=await readOutline(doc);
      if(active!==doc)return;
      result(outline.length?'pass':'review','Bookmark targets',outline.length?outline.length+' valid page destinations.':'No bookmarks found.');
    }catch{
      if(active!==doc)return;
      result('unknown','Bookmark targets','Unsupported outline or unresolved destinations. Review manually.');
    }
    for(let i=0;i<geometry.length;i++){
      $('progress').textContent='Checking text on page '+(i+1)+' of '+geometry.length+'…';
      try{
        const page=await doc.getPage(i+1);
        const {items}=await page.getTextContent();
        if(items.reduce((n,item)=>n+(item.str||'').replace(/\s/g,'').length,0)<20)sparse.push(i);
      }catch{unread.push(i)}
      if(active!==doc)return;
    }
    if(sparse.length)result('review','Limited text','Fewer than 20 non-space characters. Check scans and intentional blank pages.',sparse);
    if(unread.length)result('unknown','Text extraction','Unable to inspect these pages.',unread);
    if(!sparse.length&&!unread.length)result('pass','Text detected','At least 20 non-space characters per page.');
    $('progress').textContent='Review complete · OCR accuracy and court rules are unchecked.';
  }
  return {scan,reset,guides};
}
