import {plan} from '../plans.js';
import {zipSync,unzipSync} from '../split-pdf/vendor/fflate-0.8.3.js';

const encoder=new TextEncoder();
const decoder=new TextDecoder('utf-8',{fatal:true});
export const MAX_ROWS=plan?.batch??100;
const MAX_COLUMNS=100;
function requireThat(condition,message){if(!condition)throw Error(message)}
const xml=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const sheetNS='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relNS='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const rels=body=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+body+'</Relationships>';
function column(n){
  let s='';
  for(;n>0;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;
  return s;
}
export function validateHeaders(keys){
  requireThat(keys.length,'Add at least one [Field name] in Edit to generate multiple documents.');
  requireThat(keys.length<=MAX_COLUMNS,'Use at most 100 different fields.');
  for(const key of keys)requireThat(key===key.trim()&&key.length<=120&&!/^[=+@-]|[\x00-\x1f]/.test(key),
    'Check the field names in Edit. Use 1–120 characters, no outer spaces and no leading =, +, - or @.');
}
export function workbook(keys){
  validateHeaders(keys);
  const files={};
  const put=(path,s)=>{files[path]=encoder.encode(s)};
  put('[Content_Types].xml',`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
    <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
    <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
    <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
    <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`);
  put('_rels/.rels',rels(`<Relationship Id="rId1" Type="${relNS}/officeDocument" Target="xl/workbook.xml"/>`));
  put('xl/workbook.xml',`<workbook xmlns="${sheetNS}" xmlns:r="${relNS}"><sheets><sheet name="Documents" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  put('xl/_rels/workbook.xml.rels',rels(`<Relationship Id="rId1" Type="${relNS}/worksheet" Target="worksheets/sheet1.xml"/>
    <Relationship Id="rId2" Type="${relNS}/styles" Target="styles.xml"/>`));
  put('xl/styles.xml',`<styleSheet xmlns="${sheetNS}">
    <fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFF2CA81"/><name val="Calibri"/></font></fonts>
    <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/><bgColor indexed="64"/></patternFill></fill></fills>
    <borders count="1"><border/></borders>
    <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
    <cellXfs count="3">
      <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
      <xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
      <xf numFmtId="49" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
    </cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
  const cols=keys.map((key,i)=>`<col min="${i+1}" max="${i+1}" width="${Math.min(60,Math.max(24,key.length+6))}" customWidth="1" style="1"/>`).join('');
  const header=keys.map((key,i)=>`<c r="${column(i+1)}1" t="inlineStr" s="2"><is><t>${xml(key)}</t></is></c>`).join('');
  put('xl/worksheets/sheet1.xml',`<worksheet xmlns="${sheetNS}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
    <cols>${cols}</cols><sheetData><row r="1" ht="26" customHeight="1">${header}</row></sheetData></worksheet>`);
  return new Blob([zipSync(files)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
export function csvHeader(keys){
  validateHeaders(keys);
  return new Blob(['\ufeff',keys.map(k=>'"'+k.replaceAll('"','""')+'"').join(','),'\r\n'],{type:'text/csv;charset=utf-8'});
}
function csvRows(text){
  const rows=[];
  let cells=[],value='',quoted=false,closed=false;
  for(let i=0;i<=text.length;i++){
    const c=text[i];
    if(quoted){
      if(c===undefined)throw Error('Unclosed CSV quote. Check record '+(rows.length+1)+'.');
      if(c!=='"')value+=c;
      else if(text[i+1]==='"'){value+='"';i++}
      else{quoted=false;closed=true}
    }else if(c===','||c==='\n'||c==='\r'||c===undefined){
      cells.push(value);value='';closed=false;
      requireThat(cells.length<=MAX_COLUMNS,'Too many columns. Use the downloaded header.');
      if(c!==','){
        rows.push({number:rows.length+1,cells});cells=[];
        if(c==='\r'&&text[i+1]==='\n')i++;
        requireThat(rows.length<=2000,'Remove extra blank rows from the spreadsheet.');
      }
    }else if(c==='"'&&!value&&!closed)quoted=true;
    else{
      requireThat(!closed&&c!=='"','Invalid quoting in CSV record '+(rows.length+1)+'.');
      value+=c;
    }
  }
  return rows;
}
const elements=(doc,name)=>Array.from(doc.getElementsByTagNameNS('*',name));
const richText=el=>elements(el,'t').map(t=>t.textContent).join('');
function excelRows(bytes){
  const paths=['xl/workbook.xml','xl/worksheets/sheet1.xml','xl/sharedStrings.xml','xl/styles.xml'];
  let total=0,parts=0;
  const data=unzipSync(bytes,{filter:entry=>{
    requireThat(++parts<=250,'The workbook has too many parts. Export it as CSV.');
    if(!paths.includes(entry.name))return false;
    total+=entry.originalSize;
    requireThat(total<=6000000,'Workbook is too large. Export just the entries as CSV.');
    return true;
  }});
  function parse(path){
    requireThat(data[path],'Use the downloaded Excel sheet or save as CSV.');
    const s=decoder.decode(data[path]);
    requireThat(!/<!DOCTYPE/i.test(s),'Unsupported workbook XML.');
    const doc=new DOMParser().parseFromString(s,'application/xml');
    requireThat(!elements(doc,'parsererror').length,'Invalid workbook XML.');
    return doc;
  }
  requireThat(elements(parse(paths[0]),'sheet').length===1,'Keep one worksheet or export the desired sheet as CSV.');
  const strings=data[paths[2]]?elements(parse(paths[2]),'si').map(richText):[];
  const styles=data[paths[3]]?elements(parse(paths[3]),'cellXfs')[0]?.children:[];
  const rows=elements(parse(paths[1]),'row');
  requireThat(rows.length<=2000,'Remove unused rows or export as CSV.');
  let previous=0;
  return rows.map((row,i)=>{
    const number=Number(row.getAttribute('r')||i+1);
    requireThat(Number.isSafeInteger(number)&&number>previous&&number<=1048576,'Rows are missing or out of sequence. Export the sheet as CSV.');
    previous=number;
    const cells=[];
    for(const cell of elements(row,'c')){
      const address=cell.getAttribute('r')||'';
      const letters=address.match(/^([A-Z]+)\d+$/)?.[1];
      requireThat(letters&&Number(address.slice(letters.length))===number,'Use an Excel worksheet with standard cell references.');
      const col=[...letters].reduce((n,c)=>26*n+c.charCodeAt(0)-64,0)-1;
      const type=cell.getAttribute('t')||'n';
      requireThat(!elements(cell,'f').length, 'Cell '+address+' contains a formula. Paste values only.');
      const raw=elements(cell,'v')[0]?.textContent;
      if(raw===undefined&&type!=='inlineStr')continue;
      requireThat(col<MAX_COLUMNS && cells[col]===undefined,'Unexpected column at '+address+'.');
      let value;
      if(type==='inlineStr')value=richText(cell);
      else if(type==='s')value=strings[Number(raw)];
      else if(type==='str'||type==='d')value=raw;
      else if(type==='n'){
        const fmt=styles?.[Number(cell.getAttribute('s')||0)]?.getAttribute('numFmtId')||'0';
        requireThat(['0','49','1'].includes(fmt)&&!/e[+-]?\d+$/i.test(raw),'Use text for formatted numbers or dates at '+address+', or export as CSV.');
        value=raw;
      }
      requireThat(typeof value==='string','Use plain text in cell '+address+'.');
      cells[col]=value;
    }
    return {number,cells};
  });
}
export async function importRows(file,keys){
  validateHeaders(keys);
  requireThat(file.size>0&&file.size<=2000000,'Choose a non-empty file up to 2 MB.');
  const bytes=new Uint8Array(await file.arrayBuffer());
  let rows;
  if(/\.xlsx$/i.test(file.name)){
    requireThat(bytes.length>30&&bytes[0]===80&&bytes[1]===75,'Invalid Excel file. Use XLSX or UTF-8 CSV.');
    rows=excelRows(bytes);
  }else{
    requireThat(/\.csv$/i.test(file.name),'Choose an XLSX or UTF-8 CSV file.');
    rows=csvRows(decoder.decode(bytes));
  }
  const header=Array.from(rows.shift()?.cells||[],v=>(v||'').trim());
  requireThat(header.length===keys.length && keys.every(k=>header.includes(k)),
    'Headers do not match the current template. Download a fresh sheet and keep the original field names.');
  const entries=[];
  let chars=0;
  for(const {number,cells} of rows){
    if(!cells.some(c=>c.trim()))continue;
    requireThat(cells.length<=header.length,'Extra data in row '+number+'.');
    requireThat(entries.length<MAX_ROWS,'Split the file into batches of up to '+MAX_ROWS+' documents.');
    const values=Object.create(null);
    for(let i=0;i<header.length;i++){
      const value=(cells[i]||'').trim();
      const field='Row '+number+', '+header[i]+': ';
      requireThat(value,field+'enter a value.');
      requireThat(value.length<=4000&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value),field+'use up to 4,000 plain text characters.');
      chars+=value.length;
      requireThat(chars<=1000000,'Reduce the total text to 1 million characters.');
      values[header[i]]=value;
    }
    entries.push({number,values});
  }
  requireThat(entries.length,'Enter one document per row below the headers.');
  return entries;
}
