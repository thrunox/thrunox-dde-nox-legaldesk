import {zipSync} from '../split-pdf/vendor/fflate-0.8.3.js';

const office='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const ns='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="'+office+'" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const xml=s=>s.replace(/[\x00-\x08\x0b-\x1f\ufffe\uffff]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const tw=v=>Math.round(v*20),emu=v=>Math.round(v*12700);
const rel=(id,type,target)=>`<Relationship Id="${id}" Type="${office}/${type}" Target="${target}"/>`;
const links=s=>`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${s}</Relationships>`;
function run(l,text=l.text){
  const font=l.style==='Classic'?'Times New Roman':'Arial';
  return `<w:r><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}"/>${l.italic?'<w:i/>':''}${l.underline?'<w:u w:val="single"/>':''}${l.bold?'<w:b/>':''}<w:color w:val="${l.color.slice(1)}"/><w:sz w:val="${Math.round(l.size*2)}"/></w:rPr><w:t xml:space="preserve">${xml(text)}</w:t></w:r>`;
}

// Keep decorative elements behind the native Word paragraphs.
export function styledWord(pages,{width,height,margin,logoRect}){
  const files={},enc=new TextEncoder(),images=new Map();
  const write=(path,s)=>files[path]=enc.encode(s);
  let refs=rel('footer','footer','footer1.xml'),seq=0;
  function drawing(l){
    let {x,y,w,h}=l;
    const key=l.logo||l.color;
    if(!images.has(key)){
      let data=l.logo;
      if(!data){
        const c=document.createElement('canvas');c.width=c.height=2;
        const ctx=c.getContext('2d');ctx.fillStyle=l.color;ctx.fillRect(0,0,2,2);
        data=c.toDataURL('image/png');
      }
      const bytes=Uint8Array.from(atob(data.split(',')[1]),ch=>ch.charCodeAt(0));
      const view=new DataView(bytes.buffer),id='img'+(images.size+1);
      const path='media/'+id+'.png';
      files['word/'+path]=bytes;
      refs+=rel(id,'image',path);
      images.set(key,{id,width:view.getUint32(16),height:view.getUint32(20)});
    }
    const img=images.get(key);
    if(l.logo)[x,y,w,h]=logoRect(l,img);
    const extent=`cx="${emu(w)}" cy="${emu(h)}"`,name=l.logo?'Company logo':'Accent rule';
    return `<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="${++seq}" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1">
      <wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>${emu(x)}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>${emu(y)}</wp:posOffset></wp:positionV>
      <wp:extent ${extent}/><wp:wrapNone/><wp:docPr id="${seq}" name="${name} ${seq}"/>
      <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic>
      <pic:nvPicPr><pic:cNvPr id="${seq}" name="${name}"/><pic:cNvPicPr/></pic:nvPicPr>
      <pic:blipFill><a:blip r:embed="${img.id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
      <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${extent}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>
      </pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>`;
  }
  const rightTab=`<w:tabs><w:tab w:val="right" w:pos="${tw(width-2*margin)}"/></w:tabs>`;
  const tab='<w:r><w:tab/></w:r>';
  const foot=pages[0].find(l=>l.footer);
  const field=(name,n)=>`<w:fldSimple w:instr="${name}">${run(foot,String(n))}</w:fldSimple>`;
  write('word/footer1.xml',`<w:ftr ${ns}><w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="5" w:space="5" w:color="CED8E2"/></w:pBdr>${rightTab}<w:spacing w:after="0"/></w:pPr>${run(foot)+tab+run(foot,'Page ')+field('PAGE',1)+run(foot,' of ')+field('NUMPAGES',pages.length)}</w:p></w:ftr>`);
  const body=pages.map((page,i)=>{
    const art=page.filter(l=>l.logo||l.rect&&l.y<height-60).map(drawing).join('');
    const rows=[];
    for(const l of page){
      if(l.footer||l.text===undefined)continue;
      if(rows.at(-1)?.y===l.y)rows.at(-1).second=l;
      else rows.push({...l});
    }
    let bottom=margin;
    return rows.map((l,j)=>{
      const line=l.size*1.23,top=l.y-l.size;
      const gap=Math.max(0,top-bottom);
      bottom=top+line;
      const align=Math.abs(2*l.x+l.w-width)<.1?'center':Math.abs(l.x+l.w-width+margin)<.1?'right':'left';
      const pad=!j&&gap>1?`<w:p><w:pPr>${i?'<w:pageBreakBefore/>':''}<w:spacing w:before="0" w:after="0" w:line="${tw(gap)}" w:lineRule="exact"/></w:pPr>${art}</w:p>`:"";
      return pad+`<w:p><w:pPr>${!pad&&!j&&i?'<w:pageBreakBefore/>':''}<w:widowControl w:val="0"/>${l.second?rightTab:''}<w:spacing w:before="${tw(pad?0:gap)}" w:after="0" w:line="${tw(line)}" w:lineRule="exact"/><w:jc w:val="${align}"/></w:pPr>${j||pad?'':art}${run(l)}${l.second?tab+run(l.second):''}</w:p>`;
    }).join('');
  }).join('');
  write('word/document.xml',`<w:document ${ns}><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="footer"/><w:pgSz w:w="${tw(width)}" w:h="${tw(height)}"/><w:pgMar w:top="${tw(margin)}" w:right="${tw(margin)}" w:bottom="1200" w:left="${tw(margin)}" w:header="0" w:footer="740" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  write('word/_rels/document.xml.rels',links(refs));
  write('_rels/.rels',links(rel('main','officeDocument','word/document.xml')));
  write('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>');
  return new Blob([zipSync(files)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
