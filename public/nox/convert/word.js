import {zipSync,unzipSync} from '../split-pdf/vendor/fflate-0.8.3.js';

const enc = new TextEncoder();
const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const word = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const xml = s => s.replace(/[\x00-\x08\x0b-\x1f\ufffe\uffff]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const rels = rows => enc.encode('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rows+'</Relationships>');

export function makeWord(pages) {
  const files = {};
  files['[Content_Types].xml'] = enc.encode(
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
    '<Default Extension="jpg" ContentType="image/jpeg"/>'+
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  files['_rels/.rels'] = rels(`<Relationship Id="rId1" Type="${office}/officeDocument" Target="word/document.xml"/>`);
  let links = '';
  function picture({data,width,height},id) {
    const file = 'media/page'+id+'.jpg';
    files['word/'+file] = data;
    links += `<Relationship Id="p${id}" Type="${office}/image" Target="${file}"/>`;
    const scale = Math.min(6.5/width,9/height)*914400;
    const size = `cx="${Math.round(width*scale)}" cy="${Math.round(height*scale)}"`;
    return `<w:drawing><wp:inline><wp:extent ${size}/><wp:docPr id="${id}" name="Page ${id}"/>
      <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
      <pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="Page ${id}"/><pic:cNvPicPr/></pic:nvPicPr>
      <pic:blipFill><a:blip r:embed="p${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
      <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${size}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>
      </pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>`;
  }
  const body = pages.map((page,i)=>{
    const content = typeof page==='string'
      ? page.split('\n').map(line=>'<w:t xml:space="preserve">'+xml(line)+'</w:t>').join('<w:br/>')
      : picture(page,i+1);
    return '<w:p><w:pPr>'+(i?'<w:pageBreakBefore/>':'')+'<w:spacing w:after="0"/></w:pPr><w:r>'+content+'</w:r></w:p>';
  }).join('');
  if(links) files['word/_rels/document.xml.rels'] = rels(links);
  files['word/document.xml'] = enc.encode(`<w:document xmlns:w="${word}" xmlns:r="${office}"
    xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
    xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
    xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
    <w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/>
    <w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="360" w:footer="360" w:gutter="0"/>
    </w:sectPr></w:body></w:document>`);
  return new Blob([zipSync(files,{level:0})],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}

export function readWord(bytes) {
  if(bytes[0]===0xd0) return readBinaryWord(bytes);
  const part = 'word/document.xml';
  let seen = false;
  const parts = unzipSync(bytes,{filter(entry){
    if(entry.name!==part)return false;
    if(seen || Math.max(entry.originalSize,entry.size)>6000000) throw Error('Word document too large.');
    return seen=true;
  }});
  if(!parts[part])throw Error('Missing Word document.');
  const source = new TextDecoder().decode(parts[part]);
  if(/<!DOCTYPE/i.test(source))throw Error('Unsupported XML.');
  const doc = new DOMParser().parseFromString(source,'application/xml');
  if(doc.documentElement.localName!=='document')throw Error('Invalid Word document.');
  const blocks = [];
  for(const para of doc.getElementsByTagNameNS('*','p')){
    if(para.namespaceURI!==doc.documentElement.namespaceURI)continue;
    let text='';
    for(const node of para.getElementsByTagNameNS(para.namespaceURI,'*')){
      if(node.localName==='t')text+=node.textContent;
      if(node.localName==='tab')text+='    ';
      if(node.localName==='br')text+=node.getAttributeNS(para.namespaceURI,'type')==='page'?'\f':'\n';
      if(node.localName==='pageBreakBefore')text+='\f';
    }
    blocks.push(text);
  }
  return blocks.join('\n');
}

// Word 97–2003: read the main story through the compound file allocation
// tables and the CLX piece table. Never execute embedded objects or fields.
function readBinaryWord(bytes){
  function check(ok){if(!ok)throw Error('Unsupported or encrypted DOC. Save as DOCX and try again.')}
  function view(b){return new DataView(b.buffer,b.byteOffset,b.length)}
  const header=view(bytes), size=2**header.getUint16(30,true);
  check(header.getUint32(0)===0xd0cf11e0 && [512,4096].includes(size));
  const count=header.getUint32(44,true);
  check(count<=109);
  function sector(id){
    check((id+2)*size<=bytes.length);
    return bytes.subarray((id+1)*size,(id+2)*size);
  }
  const fat=Array.from({length:count},(_,i)=>view(sector(header.getUint32(76+4*i,true))));
  function chain(id,len=bytes.length,mini=false){
    const unit=mini?64:size, seen=new Set(), chunks=[];
    check(len<=bytes.length);
    while(id!==0xfffffffe && chunks.length*unit<len){
      check(!seen.has(id));
      seen.add(id);
      chunks.push(mini?pool.subarray(id*64,id*64+64):sector(id));
      id=mini?miniFat.getUint32(id*4,true):fat[Math.floor(id*4/size)].getUint32(id*4%size,true);
    }
    const result=new Uint8Array(chunks.length*unit);
    chunks.forEach((b,i)=>result.set(b,i*unit));
    return result.subarray(0,len);
  }
  const directory=chain(header.getUint32(48,true)), entries=new Map();
  const unicode=new TextDecoder('utf-16le'), narrow=new TextDecoder('windows-1252');
  for(let i=0;i+128<=directory.length;i+=128){
    const e=view(directory.subarray(i,i+128)), n=e.getUint16(64,true);
    if(n>=2 && n<=64)entries.set(unicode.decode(directory.subarray(i,i+n-2)),[e.getUint32(116,true),e.getUint32(120,true)]);
  }
  const pool=chain(...entries.get('Root Entry'));
  const miniFat=view(chain(header.getUint32(60,true),header.getUint32(64,true)*size));
  function stream(name){
    const [id,len]=entries.get(name);
    return chain(id,len,len<4096);
  }
  const data=stream('WordDocument'), fib=view(data), flags=fib.getUint16(10,true);
  check(fib.getUint16(0,true)===0xa5ec && !(flags&0x8100));
  const table=stream(flags&512?'1Table':'0Table');
  const clx=view(table.subarray(fib.getUint32(418,true)));
  let pos=0;
  while(clx.getUint8(pos)===1)pos+=3+clx.getUint16(pos+1,true);
  check(clx.getUint8(pos)===2);
  const pieces=(clx.getUint32(pos+1,true)-4)/12;
  check(Number.isInteger(pieces)&&pieces>0&&pieces<=50000);
  const end=fib.getUint32(76,true);
  check(end<=250000);
  pos+=5;
  let text='';
  for(let i=0;i<pieces;i++){
    const start=clx.getUint32(pos+i*4,true);
    if(start>=end)break;
    const length=Math.min(end,clx.getUint32(pos+i*4+4,true))-start;
    const fc=clx.getUint32(pos+4*(pieces+1)+8*i+2,true);
    const compressed=fc&0x40000000;
    const offset=compressed?(fc&0x3fffffff)/2:fc;
    const stop=offset+length*(compressed?1:2);
    check(start===text.length && length>=0 && stop<=data.length);
    text+=(compressed?narrow:unicode).decode(data.subarray(offset,stop));
  }
  check(text.length===end);
  return text.replace(/\x13[^\x14\x15]*[\x14\x15]/g,'').replace(/[\r\x07\x0b]/g,'\n').replace(/[\x00-\x08\x0e-\x1f]/g,'');
}
