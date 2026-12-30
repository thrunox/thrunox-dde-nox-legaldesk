const $=id=>document.getElementById(id);
const url='../api/admin_api.php?action=operations&archive=';
let items=[],found=[],index=0;
function el(tag,label,props={}){
 const item=document.createElement(tag);
 item.textContent=label;
 return Object.assign(item,props);
}
function open(title,...content){
 $('title').textContent=title;
 $('body').replaceChildren(...content);
 if(!$('viewer').open)$('viewer').showModal();
 $('viewer').scrollTop=0;
}
function display(i){
 index=i;
 const r=found[i];
 const controls=el('div','',{className:'bar'});
 controls.append(el('button','← Previous',{disabled:i===0,onclick:()=>display(i-1)}),el('small',(i+1)+' of '+found.length+' · PDF page '+r.page),el('a','Open original ↗',{href:url+r.hash,target:'_blank',rel:'noopener'}),el('button','Next →',{disabled:i+1===found.length,onclick:()=>display(i+1)}));
 open(r.title,controls,el('img','',{src:url+r.hash,alt:r.title}),el('p',r.caption),el('small','SHA-256 · '+r.hash));
}
function render(){
 const q=$('search').value.trim().toLowerCase(),g=$('filter').value;
 found=items.filter(r=>(!g||r.groups.includes(g))&&[r.title,r.caption,r.hash,...r.aliases].join(' ').toLowerCase().includes(q));
 $('count').textContent=found.length+' screenshots';
 $('evidence').replaceChildren(...found.map((r,i)=>{
   const button=el('button','',{onclick:()=>display(i)});
   button.append(el('img','',{loading:'lazy',src:url+r.hash,alt:r.title}),el('span',r.groups[0]+' · p. '+r.page,{className:'pill'}),el('b',r.title),el('small',r.caption));
   return button;
 }));
}
$('search').oninput=$('filter').onchange=render;
$('close').onclick=()=>$('viewer').close();
$('viewer').onclose=()=>$('body').replaceChildren();
$('viewer').onkeydown=e=>{
 if($('body').querySelector('iframe'))return;
 if(e.key==='ArrowLeft'&&index>0)display(index-1);
 if(e.key==='ArrowRight'&&index<found.length-1)display(index+1);
};
async function savedReports(){
 const base='../api/admin_api.php?action=operations&';
 const response=await fetch(base+'reports=1');
 if(!response.ok)throw Error();
 const rows=await response.json();
 if(!Array.isArray(rows)||!rows.length)return;
 $('savedReports').hidden=false;
 $('savedList').replaceChildren(...rows.map(row=>{
   const src=base+'saved='+row.hash;
   const pdf=row.name.endsWith('.pdf');
   return el('button',row.name,{onclick:()=>open(row.name,el(pdf?'iframe':'img','',{src,title:row.name,alt:row.name}),el('a','Download',{href:src,download:row.name.split('/').pop(),className:'button primary'}))});
 }));
}
savedReports().catch(()=>{
 $('savedReports').hidden=false;
 $('savedList').textContent='Could not load saved reports. Refresh to retry.';
});
try{
 const response=await fetch(url+'index');
 if(response.status===401)location.href='./';
 if(!response.ok)throw Error();
 const data=await response.json();
 items=data.images;
 $('info').textContent=data.commits+' historical commits · '+data.checks+' customer and admin checks · '+data.pages+' PDF pages';
 for(const group of new Set(items.flatMap(r=>r.groups)))$('filter').add(new Option(group,group));
 $('preview').disabled=false;
 $('preview').onclick=()=>open('Development audit',el('iframe','',{src:url+'pdf',title:'PDF preview'}),el('a','Download PDF ↓',{className:'button primary',href:url+'download'}),el('p','File checksum · '+data.pdf));
 render();
}catch{
 $('info').textContent='The archive did not load. Refresh to retry or check private storage availability.';
}
