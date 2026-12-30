// The preview and the PDF share the same page images, including Unicode labels.
export async function preview(snapshot,date,modal,back,log,cloud=false){
  const {PDFDocument}=await import('/nox/split-pdf/vendor/pdf-lib-1.17.1.js');
  const pdf=await PDFDocument.create();
  const {opts,site,filter,metrics,lists}=snapshot;
  const pages=[];
  const canvas=document.createElement('canvas');
  canvas.width=1190;canvas.height=1684;
  const ctx=canvas.getContext('2d');
  let y=0;
  function start(){
    ctx.fillStyle='white';ctx.fillRect(0,0,1190,1684);
    ctx.fillStyle='#10243d';ctx.fillRect(0,0,1190,132);
    ctx.fillStyle='white';ctx.font='bold 35px Manrope, sans-serif';
    ctx.fillText('Thrunox Systems   /   '+site,66,58);
    ctx.font='22px Manrope, sans-serif';ctx.fillText(filter,66,102);
    ctx.fillStyle='#58697b';ctx.fillText('Confidential    /    Admin activity report',66,1635);
    ctx.fillText(String(pages.length+1),1090,1635);
    y=186;
  }
  function finish(){pages.push(canvas.toDataURL('image/jpeg',.91))}
  function space(height){if(y+height>1580){finish();start()}}
  function text(value,heading=false){
    const font=(heading?'bold 28':'22')+'px Manrope, sans-serif';
    ctx.font=font;
    let line='';
    function flush(){
      space(heading?90:36);
      ctx.font=font;ctx.fillStyle=heading?'#006d62':'#14283c';
      ctx.fillText(line,66,y);y+=heading?48:33;line='';
    }
    for(const word of value.split(' ')){
      if(ctx.measureText(line+word).width>1050) flush();
      for(const c of word){
        if(ctx.measureText(line+c).width>1050)flush();
        line+=c;
      }
      line+=' ';
    }
    flush();
  }
  start();
  if(opts.metrics){text('Site overview',true);text(metrics);y+=32}
  if(opts.review)for(const [title,...lines] of snapshot.review){
    text(title,true);
    for(const line of lines){text(line);y+=10}
    y+=15;
  }
  for(const [key,label,rows] of lists){
    if(!opts[key]) continue;
    text(label+' · '+rows.length,true);
    for(const r of rows){
      space(95);
      text(date(r.time)+'   /   '+r.feature+'   /   '+(r.actor||r.visitor||''));
      text((r.label||r.action)+' · '+r.source);
      if(opts.ip&&(r.hash||r.ip))text((r.hash?'Admin-supplied IP':'Server peer IP')+' · '+(r.ip||'Not recorded'));
      if(opts.files&&r.paths)for(const path of r.paths) text(path);
      if(opts.images&&r.images)for(const shot of r.images){
        const image=new Image();image.src=shot.url;
        await image.decode();
        const scale=Math.min(1050/image.width,660/image.height);
        const height=image.height*scale;
        space(height+100);
        ctx.drawImage(image,66,y,image.width*scale,height);y+=height+34;
        text(shot.caption);
      }
      y+=20;
    }
    y+=24;
  }
  finish();
  for(const page of pages){
    const image=await pdf.embedJpg(page);
    pdf.addPage([595,842]).drawImage(image,{x:0,y:0,width:595,height:842});
  }
  const bytes=await pdf.save();
  modal('PDF preview · '+pages.length+' pages','<div class="actions"><button id="edit">Edit selection</button><button id="prev">Previous</button><span id="page"></span><button id="next">Next</button><a id="download" class="button primary">Download PDF ↓</a></div><img id="sheet" alt="Report preview">',true);
  const $=id=>document.getElementById(id);
  let i=0;
  function show(){
    $('page').textContent=(i+1)+' / '+pages.length;
    $('prev').disabled=i===0;$('next').disabled=i===pages.length-1;
    $('sheet').src=pages[i];
  }
  $('prev').onclick=()=>{i--;show()};
  $('next').onclick=()=>{i++;show()};
  show();
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  $('download').href=url;
  $('download').download=site+'-activity.pdf';
  const status=document.createElement('p');
  status.setAttribute('role','status');
  $('download').parentNode.after(status);
  $('download').onclick=async()=>{
    status.textContent='Recording download…';
    try{await log(bytes);status.textContent=cloud?'Saved to private reports.':'Download recorded.'}
    catch{status.textContent='Downloaded locally. Archive save failed. Retry the download to save a copy.'}
  };
  $('modal').addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
  $('edit').onclick=()=>{URL.revokeObjectURL(url);back();for(const input of $('options').querySelectorAll('input'))input.checked=!!opts[input.name]};
}
