import {PDFDocument, StandardFonts, rgb} from '../split-pdf/vendor/pdf-lib-1.17.1.js';
import {makeWord} from '../convert/word.js';

export function createDraft(template) {
  return {template:template.id, title:template.title, heading:'', style:'Classic', size:12,
    sections:template.blocks.map(text=>({text,bold:false,align:'left'})),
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
function wrap(text,style,size,bold){
  const lines=[];
  const length=s=>measure(s,style,size,bold);
  for(const paragraph of text.split('\n')){
    let row='';
    for(const word of paragraph.match(/\S+\s*/gu)||[]){
      if(row && (row.length+word.length>300 || length(row+word.trimEnd())>inner-3)){
        lines.push(row.trimEnd());row='';
      }
      if(word.length>200 || length(word.trimEnd())>inner-3){
        for(const {segment} of new Intl.Segmenter().segment(word)){
          if(row && length(row+segment)>inner-3){lines.push(row.trimEnd());row=''}
          row+=segment;
        }
      }else row+=word;
    }
    lines.push(row.trimEnd());
  }
  return lines;
}
export function layout(d){
  const pages=[[]],style=d.style;
  let y=margin,chars=0;
  function page(){
    if(pages.length>=20)throw Error('This document exceeds 20 pages. Shorten the content or reduce the font size.');
    pages.push([]);y=margin;
  }
  function block(text,size,bold=false,align='left',gap=12,keep=false){
    const resolved=fill(text,d.values).replace(/\r\n?/g,'\n').replace(/\t/g,'    ').replace(/[\x00-\x09\x0b-\x1f]/g,'');
    chars+=resolved.length;
    if(chars>60000)throw Error('Document is too long. Limit the combined text to 60,000 characters.');
    const rows=wrap(resolved,style,size,bold);
    const step=size*1.5;
    if(y+Math.min(keep?rows.length:2,rows.length)*step>height-68 && y>margin)page();
    for(const row of rows){
      if(y+step>height-68)page();
      const w=measure(row,style,size,bold);
      const x=margin+(align==='center'?(inner-w)/2:align==='right'?inner-w:0);
      pages.at(-1).push({x,y:y+size,size,bold,text:row,style,w});
      y+=step;
    }
    y+=gap;
  }
  if(d.heading.trim())block(d.heading,11,true,'center',8);
  block(d.title || 'Untitled',19,true,'center',20);
  for(const part of d.sections)if(part.text.trim())block(part.text,d.size,part.bold,part.align);
  if(d.notes.trim())block(d.notes,d.size);
  if(d.signature.trim()){
    y+=28;
    block(d.signature,d.size,true,'left',0,true);
  }
  pages.forEach((lines,i)=>lines.push({x:margin,y:height-35,size:9,bold:false,style,text:'Page '+(i+1)+' of '+pages.length,w:65,footer:true}));
  return pages;
}
function drawLine(c,line,x,y) {
  c.font=canvasFont(line.style,line.size,line.bold);
  c.fillStyle=line.footer?'#536173':'#142235';
  c.fillText(line.text,x,y,Math.max(1,line.w));
}
export function paper(lines,i,scale=1.6){
  const c=document.createElement('canvas');
  c.width=Math.ceil(width*scale);c.height=Math.ceil(height*scale);
  c.setAttribute('aria-label','Document preview, page '+(i+1));
  const context=c.getContext('2d');
  context.scale(scale,scale);
  context.fillStyle='white';context.fillRect(0,0,width,height);
  for(const line of lines)drawLine(context,line,line.x,line.y);
  return c;
}
export async function exportPdf(pages,brand={}){
  const doc=await PDFDocument.create();
  const type=pages[0][0].style;
  const faces=await Promise.all(types[type].slice(0,2).map(f=>doc.embedFont(f)));
  let logo=null;
  if(brand.logo?.startsWith('data:image/png;base64,')){
    const raw=atob(brand.logo.split(',')[1]);
    logo=await doc.embedPng(Uint8Array.from(raw,c=>c.charCodeAt(0)));
  }
  const branded=Boolean(brand.name||brand.contact||logo),offset=branded?42:0;
  for(const lines of pages){
    const page=doc.addPage([width,height]);
    if(branded){
      if(brand.name)page.drawText(brand.name.slice(0,100),{x:margin,y:height-31,font:faces[1],size:12,color:rgb(.078,.133,.208),maxWidth:inner-145});
      if(brand.contact)page.drawText(brand.contact.replace(/\s*\n\s*/g,' · ').slice(0,150),{x:margin,y:height-47,font:faces[0],size:8,color:rgb(.33,.38,.45),maxWidth:inner-145});
      if(logo){const scale=Math.min(120/logo.width,36/logo.height,1);page.drawImage(logo,{x:width-margin-logo.width*scale,y:height-48-logo.height*scale,width:logo.width*scale,height:logo.height*scale});}
      page.drawLine({start:{x:margin,y:height-58},end:{x:width-margin,y:height-58},thickness:.6,color:rgb(.82,.86,.9)});
    }
    for(const l of lines){
      if(!l.text)continue;
      if(native(l.text)){
        page.drawText(l.text,{x:l.x,y:height-l.y-(l.footer?0:offset),font:faces[Number(l.bold)],size:l.size,
          color:l.footer?rgb(.33,.38,.45):rgb(.078,.133,.208)});
      }else{
        // Use browser shaping for text outside WinAnsi, including Indian scripts.
        const c=document.createElement('canvas');
        c.width=Math.ceil((l.w+6)*3);c.height=Math.ceil(l.size*2*3);
        const context=c.getContext('2d');context.scale(3,3);
        drawLine(context,l,3,l.size*1.35);
        const image=await doc.embedPng(c.toDataURL());
        page.drawImage(image,{x:l.x-3,y:height-l.y-l.size*.65-(l.footer?0:offset),width:c.width/3,height:c.height/3});
      }
    }
  }
  return new Blob([await doc.save()],{type:'application/pdf'});
}
export function exportWord(d,brand={}){
  const items=[brand.name,brand.contact,d.heading,d.title,...d.sections.map(s=>s.text),d.notes,d.signature?'\n\n'+d.signature:''];
  return makeWord([items.filter(s=>s.trim()).map(s=>fill(s,d.values)).join('\n\n')]);
}

