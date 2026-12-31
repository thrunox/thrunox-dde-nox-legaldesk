import {styledWord} from './styled-word.js';
import {PDFDocument, StandardFonts, rgb} from '../split-pdf/vendor/pdf-lib-1.17.1.js';
import {makeWord} from '../convert/word.js';

export function createDraft(template) {
  return {template:template.id, kind:template.type, title:template.id==='NOX-T000'?'[Document title]':template.title,
    ...(template.source?{source:template.source,footer:''}:{}), heading:template.header||'', style:['Record','Letter'].includes(template.type)&&template.id!=='experience'?'Modern':'Classic', size:12,
    sections:template.blocks.map(text=>({text,bold:!!template.source&&/^(?:\d+\. [^.\[]+$|Signatures$|Statement and purpose$|Supporting records$|Authentication$|Schedule A —)/.test(text),align:'left'})),
    signature:template.signing, values:{}, notes:'', id:null};
}
const tags = /\[([^\[\]\n]+)\]/g;
export function fields(d) {
  const text=[d.heading,d.title,...d.sections.map(s=>s.text),d.signature,d.notes].join('\n');
  return [...new Set([...text.matchAll(tags)].map(m=>m[1]))];
}
export function fill(text,values) {
  return text.replace(tags,(match,key)=>Object.hasOwn(values,key) && values[key].trim() || match);
}
export function check(d) {
  if(d.footer&&/[\r\n\[\]]/.test(d.footer))return 'Use plain text in the footer.';
  if(!d.title.trim()) return 'Add a document title under Edit.';
  if(!d.sections.some(s=>s.text.trim())) return 'Add document text under Edit.';
  const missing=fields(d).filter(key=>!Object.hasOwn(d.values,key)||!d.values[key].trim());
  if(missing.length)return 'Complete '+missing.length+' field'+(missing.length===1?'':'s')+' starting with “'+missing[0]+'”.';
  const content=[d.title,d.heading,...d.sections.map(s=>s.text),d.signature,d.notes];
  if(content.some(s=>/[\[\]]/.test(s.replace(tags,''))))return 'Fix unmatched brackets in Edit. Use [Field name] for a field.';
  return '';
}

const width=595.28,height=841.89,margin=53,inner=width-2*margin;
const types={Classic:[StandardFonts.TimesRoman,StandardFonts.TimesRomanBold,'Times New Roman'],
  Modern:[StandardFonts.Helvetica,StandardFonts.HelveticaBold,'Arial']};
const reference=await PDFDocument.create();
const fonts={};
for(const [name,[plain,bold,family]] of Object.entries(types)){
  fonts[name]=[await reference.embedFont(plain),await reference.embedFont(bold),family];
}
const support=new Set(fonts.Classic[0].getCharacterSet());
const ctx=document.createElement('canvas').getContext('2d');
function native(text){return Array.from(text).every(c=>support.has(c.codePointAt(0)))}
function canvasFont(style,size,bold){
  return (bold?'bold ':'')+size+'px "'+fonts[style][2]+'",serif';
}
function measure(text,style,size,bold) {
  if(native(text))return fonts[style][Number(bold)].widthOfTextAtSize(text,size);
  ctx.font=canvasFont(style,size,bold);
  return ctx.measureText(text).width;
}
function wrap(text,style,size,bold,available=inner){
  const lines=[];
  const length=s=>measure(s,style,size,bold);
  for(const paragraph of text.split('\n')){
    let row='';
    for(const word of paragraph.match(/\S+\s*/gu)||[]){
      if(row && (row.length+word.length>300 || length(row+word.trimEnd())>available-3)){
        lines.push(row.trimEnd());row='';
      }
      if(word.length>200 || length(word.trimEnd())>available-3){
        for(const {segment} of new Intl.Segmenter().segment(word)){
          if(row && length(row+segment)>available-3){lines.push(row.trimEnd());row=''}
          row+=segment;
        }
      }else row+=word;
    }
    lines.push(row.trimEnd());
  }
  return lines;
}
// One layout description drives thumbnails, full previews and PDF exports.
const editions={
  rent:'Residential tenancy','rent-receipt':'Rental payments',handover:'Property management',
  vacate:'Residential tenancy',repair:'Property maintenance','owner-noc':'Property consent',
  nda:'Confidentiality',mou:'Business cooperation',vendor:'Procurement',services:'Professional services',
  resolution:'Corporate governance',proposal:'Business development',offer:'Recruitment',
  appointment:'Employment',resignation:'Employment',experience:'Certificate of service',
  leave:'Leave request',employment:'Terms of service',name:'Identity verification',
  residence:'Address verification',loss:'Statement of loss',income:'Financial disclosure',
  gap:'Academic history',authority:'Representation',noc:'Consent',correction:'Records administration',
  complaint:'Customer resolution',collection:'Limited authority',bonafide:'Student services',
  internship:'Early careers',scholarship:'Student funding','student-leave':'Attendance',
  loan:'Private lending',payment:'Payment record',bank:'Account services',repayment:'Loan servicing',
  freelance:'Independent services',creator:'Creative partnership',licence:'Content rights',
  scope:'Project planning','case-index':'Filing index',adjournment:'Application',
  notice:'Outstanding payment','case-note':'Counsel briefing',invoice:'Professional services',
  quote:'Commercial offer',purchase:'Procurement',delivery:'Goods received',
  'vehicle-sale':'Vehicle transfer','vehicle-delivery':'Vehicle transfer'
};
const ink='#152b45',muted='#52647a',gold='#ae792d',rule='#ced8e2';
export function layout(d){
  const pages=[[]],style=d.style;
  const kind=d.kind||'',id=d.template,formal=kind==='Court',certificate=id==='experience';
  const agreement=kind==='Agreement',letter=kind==='Letter',record=kind==='Record';
  const account=['invoice','quote','purchase','delivery','payment','rent-receipt'].includes(id);
  const accent=formal?'#303b46':account?'#146660':gold;
  const centered=certificate||formal||kind==='Declaration';
  let y=margin,chars=0,number=0;
  const put=item=>pages.at(-1).push({style,...item});
  function rect(x,top,w,h,color){put({rect:true,x,y:top,w,h,color})}
  function line(text,x,baseline,size,bold=false,color=ink,face=style){
    put({text,x,y:baseline,w:measure(text,face,size,bold),size,bold,color,style:face});
  }
  function start(){
    if(certificate){
      rect(28,28,width-56,1,accent);rect(28,height-29,width-56,1,accent);
      rect(28,28,1,height-56,accent);rect(width-29,28,1,height-56,accent);
    }
    if(formal)return;
    if(account){rect(margin,y,inner,4,accent);y+=19}
    else if(!centered){rect(margin,y,25,3,accent);y+=16}
    else {rect(width/2-20,y,40,2,accent);y+=18}
    const label=(Object.hasOwn(editions,id)?editions[id]:'').toUpperCase();
    if(label){
      line(label,centered?(width-measure(label,'Modern',9,true))/2:margin,y,9,true,account?accent:muted,'Modern');
      y+=14;
    }
  }
  function room(h){
    if(y+h<=height-73)return;
    if(pages.length>=20)throw Error('This document exceeds 20 pages. Shorten the content or reduce the font size.');
    pages.push([]);y=margin;start();
  }
  function resolve(text,literal=false){
    const value=(literal?text:fill(text,d.values)).replace(/\r\n?/g,'\n').replace(/\t/g,'    ').replace(/[\x00-\x09\x0b-\x1f]/g,'');
    chars+=value.length;
    if(chars>60000)throw Error('Document is too long. Limit the combined text to 60,000 characters.');
    return value;
  }
  function block(text,{size=d.size,bold=false,italic=false,underline=false,align='left',gap=14,indent=0,face=style,color=ink,literal=false,after=0}={}){
    const rows=wrap(resolve(text,literal),face,size,bold,inner-indent);
    const step=size*1.52;
    room(Math.min(2,rows.length)*step+after);
    for(const row of rows){
      room(step);
      const space=inner-indent-measure(row,face,size,bold);
      line(row,margin+indent+(align==='center'?space/2:align==='right'?space:0),y+size,size,bold,color,face);
      Object.assign(pages.at(-1).at(-1),{italic,underline});
      y+=step;
    }
    y+=gap;
  }
  start();
  if(d.brand){
    const {name,contact,logo}=d.brand;
    if(logo){put({logo,x:margin,y,w:inner,h:42});y+=50}
    if(name)block(name,{size:14,bold:true,align:'center',gap:3,literal:true});
    if(contact)block(contact,{size:10,align:'center',gap:12,literal:true,color:muted});
  }
  if(d.heading.trim())block(d.heading,{size:11,bold:true,align:'center',gap:10});
  const parts=d.sections.filter(p=>p.text.trim());
  if(formal&&parts[0]?.text.startsWith('Before ')){
    block(parts.shift().text,{size:14,bold:true,align:'center',gap:8});
    while(parts.length&&parts[0].text.match(/^\[(Case reference|Case type and number|Applicant)\]/))
      block(parts.shift().text,{align:'center',gap:6});
    y+=12;
  }
  block(d.title||'Untitled',{size:formal?18:certificate?27:account?26:23,bold:true,align:centered?'center':'left',gap:12,after:45});
  rect(margin,y,inner,formal?1:.7,formal?ink:rule);
  if(!formal&&!centered)rect(margin,y-1,55,2.5,accent);
  y+=20;
  for(const [i,p] of parts.entries()){
    const raw=p.text.trim();
    const meta=/^(Date|Place|Effective date): /.test(raw);
    const pair=!d.source&&(raw.match(/^([^\n\[\]]{1,65}?) (?:—) (.+)$/s)||
      (record&&raw.match(/^([^\n\[\]]{1,38}): (.+)$/s)));
    const total=account&&pair&&/^Total (payable|quoted|order value):/.test(raw);
    const caption=letter&&raw.startsWith('To\n');
    const verdict=kind==='Declaration'&&raw.startsWith('I confirm');
    const numbered=!d.source&&(agreement&&i>0&&!meta||kind==='Declaration'&&i>1&&!verdict);
    const indent=numbered?32:0;
    if(meta&&raw.includes('     ')){
      const fields=raw.split(/ {5,}/);
      const cells=fields.map(v=>fill(v,d.values));
      if(cells.length===2&&cells.every(v=>!/[\r\n\t]/.test(v)&&measure(v,'Modern',10.5,false)<inner/2-8)){
        room(32);
        line(cells[0],margin,y+11,10.5,false,muted,'Modern');
        line(cells[1],width-margin-measure(cells[1],'Modern',10.5,false),y+11,10.5,false,muted,'Modern');
        y+=32;continue;
      }
    }
    if(total){
      const rows=wrap(resolve(pair[2]),style,d.size+2,true,inner-24);
      room(56);
      for(const [j,row] of rows.entries()){
        room(j?25:48);rect(margin,y,inner,j?25:48,'#e4f2ef');
        if(!j)line(pair[1].toUpperCase(),margin+12,y+15,9,true,accent,'Modern');
        line(row,margin+12,y+(j?17:37),d.size+2,true,ink);y+=j?25:48;
      }
      y+=14;continue;
    }
    room(d.source&&p.bold?d.size*6:(pair?24:0)+d.size*3.1);
    if(numbered)line(String(++number).padStart(2,'0'),margin,y+10,9,true,'#835a22','Modern');
    if(pair){
      block(pair[1],{face:'Modern',size:10,bold:true,gap:2,color:account?accent:ink,indent,after:d.size*3.1});
    }
    if(verdict){rect(margin,y,inner,.7,rule);y+=12}
    if(caption){line('TO',margin,y+9,9,true,muted,'Modern');y+=15}
    block(pair?pair[2]:caption?raw.slice(3):raw,{
      size:meta?10.5:certificate?d.size+1:d.size,indent,bold:p.bold||(!pair&&raw==='Index of documents'),
      italic:p.italic,underline:p.underline,face:meta?'Modern':style,align:certificate&&p.align==='left'?'center':p.align,
      color:meta||verdict?muted:ink,gap:certificate?23:pair?11:15});
  }
  if(d.notes.trim())block(d.notes);
  if(d.signature.trim()){
    const sig=d.signature.trim(),dual=sig.split(/ {5,}/);
    const closing=sig.startsWith('Yours sincerely,\n');
    room(closing?94:73);
    if(closing)block('Yours sincerely,',{gap:0});
    y+=34;
    if(dual.length===2&&dual.every(v=>!v.includes('[')&&!v.includes('\n')&&measure(v,style,d.size,true)<inner/2-20)){
      dual.forEach((label,i)=>{
        const x=margin+i*(inner/2+14);
        rect(x,y,inner/2-14,.8,muted);line(label,x,y+18,d.size,true);
      });
    }else{
      rect(certificate?(width-184)/2:margin,y,184,.8,muted);y+=7;
      block(closing?sig.slice(17):sig,{bold:true,align:certificate?'center':'left',gap:0});
    }
  }
  pages.forEach((lines,i)=>{
    const text='Page '+(i+1)+' of '+pages.length;
    if(d.source||d.footer||d.drafting){
      const label=d.source?sourceFooter(d):d.footer||"";
      const w=measure(label,'Modern',9,false);
      if(w>inner-85)throw Error('Shorten the footer in Customize to fit the page.');
      lines.push({text:label,x:margin,y:height-40,size:9,bold:false,style:'Modern',w,color:muted,footer:true});
    }
    lines.push({rect:true,x:margin,y:height-56,w:inner,h:.6,color:rule,style});
    lines.push({text,x:width-margin-measure(text,'Modern',9,false),y:height-40,size:9,bold:false,style:'Modern',w:measure(text,'Modern',9,false),color:muted,footer:true});
  });
  return pages;
}
function drawLine(c,line,x,y) {
  c.font=(line.italic?'italic ':'')+canvasFont(line.style,line.size,line.bold);
  c.fillStyle=line.color||ink;
  if(line.underline)c.fillRect(x,y+2,line.w,.7);
  c.fillText(line.text,x,y,Math.max(1,line.w));
}
export function paper(lines,i,scale=1.6){
  const c=document.createElement('canvas');
  c.width=Math.ceil(width*scale);c.height=Math.ceil(height*scale);
  c.setAttribute('aria-label','Document preview, page '+(i+1));
  const context=c.getContext('2d');
  context.scale(scale,scale);
  context.fillStyle='white';context.fillRect(0,0,width,height);
  for(const line of lines){
    if(line.rect){context.fillStyle=line.color;context.fillRect(line.x,line.y,line.w,line.h);continue}
    if(!line.logo){drawLine(context,line,line.x,line.y);continue}
    const img=new Image();
    img.onload=()=>context.drawImage(img,...logoRect(line,img));
    img.src=line.logo;
  }
  return c;
}
function logoRect(line,img){
  const scale=Math.min(line.w/img.width,line.h/img.height);
  const w=img.width*scale,h=img.height*scale;
  return [line.x+(line.w-w)/2,line.y,w,h];
}
export async function exportPdf(pages){
  const doc=await PDFDocument.create();
  const faces={};
  for(const key of Object.keys(types))faces[key]=await Promise.all(types[key].slice(0,2).map(f=>doc.embedFont(f)));
  function color(hex){return rgb(...hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255))}
  for(const lines of pages){
    const page=doc.addPage([width,height]);
    for(const l of lines){
      if(l.rect){page.drawRectangle({x:l.x,y:height-l.y-l.h,width:l.w,height:l.h,color:color(l.color)});continue}
      if(l.logo){
        const image=await doc.embedPng(l.logo);
        const [x,y,w,h]=logoRect(l,image);
        page.drawImage(image,{x,y:height-y-h,width:w,height:h});
        continue;
      }
      if(!l.text)continue;
      if(native(l.text)&&!l.italic&&!l.underline){
        page.drawText(l.text,{x:l.x,y:height-l.y,font:faces[l.style][Number(l.bold)],size:l.size,
          color:color(l.color||ink)});
      }else{
        // Use browser shaping for text outside WinAnsi, including Indian scripts.
        const c=document.createElement('canvas');
        c.width=Math.ceil((l.w+6)*3);c.height=Math.ceil(l.size*2*3);
        const context=c.getContext('2d');context.scale(3,3);
        drawLine(context,l,3,l.size*1.35);
        const image=await doc.embedPng(c.toDataURL());
        page.drawImage(image,{x:l.x-3,y:height-l.y-l.size*.65,width:c.width/3,height:c.height/3});
      }
    }
  }
  return new Blob([await doc.save()],{type:'application/pdf'});
}
function sourceFooter(d){
  return [d.template,d.footer,d.template==='NOX-T000'?'Draft for legal review':''].filter(Boolean).join(' | ');
}
export function exportWord(d,brand=d.brand||{}){
  if(d.source||d.footer||d.drafting)return styledWord(layout({...d,brand}),{width,height,margin,logoRect});
  const items=[d.heading,d.title,...d.sections.map(s=>s.text),d.notes,d.signature?'\n\n'+d.signature:''];
  const body=items.filter(s=>s.trim()).map(s=>fill(s,d.values));
  return makeWord([[brand.name,brand.contact,...body].filter(Boolean).join('\n\n')]);
}

