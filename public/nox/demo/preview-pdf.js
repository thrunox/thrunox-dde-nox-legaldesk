import {h,button} from './dom.js';
import {layout,summaryPages} from './document.js';

const mark='PREVIEW - NOT LEGALLY SIGNED';

// Placement coordinates use the visible, rotated crop box. PDF drawing uses
// the unrotated user space, measured from the bottom left.
function geometry(page){
  const crop=page.getCropBox(),media=page.getMediaBox();
  const left=Math.max(crop.x,media.x),bottom=Math.max(crop.y,media.y);
  const w=Math.min(crop.x+crop.width,media.x+media.width)-left;
  const h=Math.min(crop.y+crop.height,media.y+media.height)-bottom;
  const angle=(page.getRotation().angle%360+360)%360;
  function point(x,y){
    switch(angle){
      case 90:return {x:left+w-y,y:bottom+x};
      case 180:return {x:left+w-x,y:bottom+h-y};
      case 270:return {x:left+y,y:bottom+h-x};
      default:return {x:left+x,y:bottom+y};
    }
  }
  return {width:angle%180?h:w,height:angle%180?w:h,point,angle};
}

function stampImage(box,name,time,aspect){
  // A small transparent image supports names outside the built-in PDF fonts.
  const canvas=document.createElement('canvas');
  const w=canvas.width=Math.min(1400,Math.max(180,Math.round(170*aspect)));
  const h=canvas.height=Math.min(700,Math.max(60,Math.round(w/aspect)));
  const ctx=canvas.getContext('2d');
  const ink=box.kind==='seal'?'#804021':'#154c77';
  ctx.fillStyle='rgba(255,255,255,.85)';
  ctx.fillRect(0,0,w,h);
  ctx.strokeStyle=ctx.fillStyle=ink;
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=Math.max(2,h*.018);
  function line(text,y,size,font='Arial, sans-serif'){
    ctx.font=Math.round(h*size)+'px '+font;
    ctx.fillText(text,w/2,y*h,w*.92);
  }
  if(box.kind==='checkbox'){
    const s=Math.min(w,h)*.78;
    ctx.lineWidth=s*.055;
    ctx.strokeRect((w-s)/2,(h-s)/2,s,s);
    if(box.value===true){
      ctx.beginPath();ctx.moveTo(w/2-s*.3,h/2);ctx.lineTo(w/2-s*.07,h/2+s*.26);
      ctx.lineTo(w/2+s*.32,h/2-s*.28);ctx.stroke();
    }
  }else if(box.kind==='seal'){
    ctx.strokeRect(3,3,w-6,h-6);
    line('SAMPLE SEAL',.3,.23);line(box.value||name,.64,.25);
  }else if(box.kind==='signature'||box.kind==='initials'){
    const initials=name.trim().split(/\s+/).map(part=>Array.from(part)[0]).join('').toUpperCase();
    ctx.font='italic '+Math.round(h*.51)+'px Georgia, serif';
    ctx.fillText(box.kind==='signature'?name:initials,w/2,h*.36,w*.94);
    line('SIMULATED',.81,.17);
  }else{
    line(box.kind==='date'?time.slice(0,10):box.kind==='name'?name:box.value||'Sample text',.5,.42);
  }
  return canvas.toDataURL('image/png');
}

function executionPages(revision,request,run,status,rows){
  const blocks=[
    ['warning',mark],['title','Execution summary'],
    ['text',revision.fields.name+'\n'+request+' · '+status.toUpperCase()+' · '+revision.ref],
    ['text','Created '+run.createdAt+'\nExpiry '+run.expiresAt+'\nInvitation order: '+run.routing],
    ['heading','Participants']
  ];
  run.recipients.forEach((person,i)=>{
    const event=run.events.find(e=>e.index===i);
    const count=run.placements.filter(b=>b.recipientIndex===i).length;
    blocks.push(['text',(i+1)+'. '+person.name+' · '+person.role+' · '+rows[i]+
      (event?'\n'+event.time:'')+(count?'\nFields placed: '+count:'')]);
  });
  if(run.message)blocks.push(['heading','Invitation message'],['text',run.message]);
  blocks.push(['note','Only simulated signers marked Signed have visible fields. Dates use UTC. No digital certificate or stamp was issued.']);
  return layout(blocks);
}

function stampSheets(quote){
  const d=quote.details;
  const amount=value=>'INR '+Number(value).toLocaleString('en-IN',{maximumFractionDigits:2});
  return layout([
    ['warning','LOCAL PREVIEW ONLY  /  NO STAMP ISSUED'],
    ['title','eStamp preview'],
    ['text',quote.revision.fields.name],
    ['heading',d.jurisdiction+'  /  '+d.type],
    ['text','Sample stamp value: '+amount(quote.duty/100)+' ('+d.quantity+' × '+amount(d.value)+')'],
    ['text','Consideration: '+amount(d.amount)],
    ...[d.article&&'Article (unverified): '+d.article,d.purpose&&'Purpose: '+d.purpose,d.date&&'Execution date: '+d.date]
      .filter(Boolean).map(line=>['text',line]),
    ['heading','Parties'],
    ['text','First party: '+d.first+' ('+d.firstType+')'],
    ['text','Second party: '+d.second+' ('+d.secondType+')'],
    ['text','Purchased by: '+d[d.purchaser]],
    ['text','Duty payer: '+(d.payer==='shared'?'Shared by both':d[d.payer])],
    ['note','Sample values only. No payment, stamp duty or signature has been processed.']
  ]);
}

export async function previewPdf({revision,stamp,stampQuote,series,run,request,status,rows}){
  const watermark=stampQuote||series?'PREVIEW - NO STAMP ISSUED':mark;
  const {PDFDocument,StandardFonts,degrees,rgb}=await import('../split-pdf/vendor/pdf-lib-1.17.1.js');
  const pdf=await PDFDocument.load(await revision.blob.arrayBuffer(),{updateMetadata:false});
  pdf.setTitle('NOX preview - '+revision.fields.name);
  const font=await pdf.embedFont(StandardFonts.HelveticaBold);
  const images=new Map();
  if(run){
    for(const box of run.placements){
      const event=run.events.find(e=>e.index===box.recipientIndex&&e.outcome==='Signed');
      if(!event)continue;
      const page=pdf.getPage(box.page-1);
      const g=geometry(page),width=g.width*box.w,height=g.height*box.h;
      const key=JSON.stringify([box.recipientIndex,box.kind,box.value,width/height]);
      if(!images.has(key)){
        const name=run.recipients[box.recipientIndex].name;
        images.set(key,await pdf.embedPng(stampImage(box,name,event.time,width/height)));
      }
      page.drawImage(images.get(key),{...g.point(box.x*g.width,(1-box.y-box.h)*g.height),width,height,rotate:degrees(g.angle)});
    }
  }
  // Keep original page indices stable for all placement and copy operations.
  const appendices=stamp?summaryPages(stamp):[];
  if(run)appendices.push(...executionPages(revision,request,run,status,rows));
  for(const canvas of appendices){
    const image=await pdf.embedJpg(canvas.toDataURL('image/jpeg',.94));
    pdf.addPage([595,842]).drawImage(image,{x:0,y:0,width:595,height:842});
    canvas.width=canvas.height=0;
  }
  if(stampQuote||series){
    const sheets=series?layout([
      ['warning','SANDBOX PREVIEW ONLY / NO STAMP ISSUED'],
      ['title','Leegality stamp series '+series.seriesNumber],
      ['text',revision.fields.name],
      ['heading',series.state+' / INR '+series.denomination],
      ['text','Purpose: '+(series.purpose||'Not supplied')],
      ['text','First party: '+(series.firstPartyName||'Not supplied')],
      ['text','Second party: '+(series.secondPartyName||'Not supplied')],
      ['heading','Series wording'],
      ['text',series.legend||'Not supplied'],
      ['note','Inventory preview only. No stamp has been purchased, reserved or issued.']
    ]):stampSheets(stampQuote);
    let index=0;
    for(const canvas of sheets){
      const image=await pdf.embedJpg(canvas.toDataURL('image/jpeg',.94));
      pdf.insertPage(index++,[595,842]).drawImage(image,{x:0,y:0,width:595,height:842});
      canvas.width=canvas.height=0;
    }
  }
  for(const page of pdf.getPages()){
    const g=geometry(page);
    const size=Math.min(g.width*.83/font.widthOfTextAtSize(watermark,1),g.height*.09);
    const length=font.widthOfTextAtSize(watermark,size);
    const theta=Math.atan2(g.height,g.width)*.58;
    const origin=g.point((g.width-length*Math.cos(theta))/2,(g.height-length*Math.sin(theta))/2);
    page.drawText(watermark,{...origin,font,size,rotate:degrees(g.angle+theta*180/Math.PI),color:rgb(.68,.13,.09),opacity:.22});
  }
  return new Blob([await pdf.save({updateFieldAppearances:false})],{type:'application/pdf'});
}

export function previewButton(options,download){
  const label='Download Preview PDF';
  const feedback=h('small',{role:'status'});
  const control=button(label,async()=>{
    if(control.disabled)return;
    control.disabled=true;control.textContent='Preparing preview…';feedback.textContent='';
    try{
      const blob=await previewPdf(options);
      if(control.isConnected)download(blob,options.revision.fields.name.replace(/\.pdf$/i,'')+(options.stampQuote||options.series?'-estamp-preview.pdf':'-preview.pdf'));
    }catch{
      feedback.textContent='Could not create this preview. Try again with a smaller, unencrypted PDF.';
    }finally{
      control.disabled=false;control.textContent=label;
    }
  },'btn primary');
  return h('div',{class:'preview-export'},control,feedback);
}
