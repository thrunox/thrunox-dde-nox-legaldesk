export const paths = {
  stamp: {title:'eStamp only', stamp:true, signer:false, send:false},
  sign: {title:'eSign only', stamp:false, signer:true, send:true},
  both: {title:'eStamp + eSign', stamp:true, signer:true, send:true}
};
export const stampFields = [
  ['state','State'], ['document','Document type'], ['purpose','Purpose'],
  ['denomination','Stamp face value (INR)'], ['firstPartyName','First party'], ['secondPartyName','Second party']
];
const normalized = value => String(value ?? '').trim().replace(/\s+/g,' ').toLowerCase();
export function checkSeries(rows, id, expected) {
  if (!Array.isArray(rows)) return {state:'unavailable'};
  const matches=rows.filter(row=>row.seriesNumber===id);
  if (matches.length!==1) return {state:matches.length?'unavailable':'missing'};
  const [row]=matches;
  const checks=stampFields.filter(([key])=>key!=='document');
  const mismatch=checks.filter(([key])=>normalized(row[key]) && (key==='denomination' ?
    Number(row[key])!==Number(expected[key]) : normalized(row[key])!==normalized(expected[key])));
  if(mismatch.length)return {state:'mismatch',row,fields:mismatch.map(([,label])=>label)};
  if(row.unused===0)return {state:'empty',row};
  if(!Number.isSafeInteger(row.unused)||row.unused<1)return {state:'unknown stock',row};
  const missing=checks.filter(([key])=>!normalized(row[key])).map(([,label])=>label);
  return {state:missing.length?'incomplete':'available',row,fields:missing};
}
export function testSigner(name,email,positions) {
  return Boolean(name?.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email||'') &&
    Array.isArray(positions)&&positions.length&&positions.every(box=>
      /^[1-9]\d{0,2}$/.test(box.page)&&Number(box.page)<=300 &&
      ['x1','x2','y1','y2'].every(key=>Number.isInteger(box[key])&&box[key]>=0&&box[key]<=14400) &&
      box.x1<box.x2&&box.y1<box.y2));
}
export function requestLedger(storage, digest, newId) {
  const key='nox-test-request:'+digest;
  let memory;
  function get(){
    try{memory=JSON.parse(storage.getItem(key));}catch{}
    return memory;
  }
  function set(value){
    // Keep only an opaque attempt and send marker in this tab. Never store the PDF, PIN or recipient here.
    storage.setItem(key,JSON.stringify(value));
    memory=value;
  }
  const attempt=get()?.attempt||newId();
  return {
    attempt,
    blocked:()=>Boolean(get()?.sent),
    reserve(){
      if(get()?.sent)return false;
      try{set({attempt,sent:true});return true}catch{return false}
    },
    clear(){
      try{set({attempt,sent:false})}catch{}
    }
  };
}
export function statusView(job) {
  const states={
    PENDING:['Awaiting signature','Use the test signing window, or refresh after signing.'],
    COMPLETED:['Completed','Leegality reports the request as completed. File availability is shown separately.'],
    REJECTED:['Rejected','The request was rejected. Review the provider record before starting again.'],
    DECLINED:['Rejected','The signer declined this request.'],
    EXPIRED:['Expired','The test signing request has expired.'],
    CANCELLED:['Cancelled','The test request was cancelled.'],
    FAILED:['Failed','Leegality reports a failure. Review the existing request before starting again.'],
    UNKNOWN:['Status unknown','The request may have reached Leegality. Check its reference before taking any further action.']
  };
  const [title,message]=states[job.status]||states.UNKNOWN;
  return {title,message,refresh:Boolean(job.id),
    signed:job.status==='COMPLETED'&&job.artifacts?.signed===true,
    audit:job.status==='COMPLETED'&&job.artifacts?.audit===true};
}
export async function stampLookup(values,{fetcher=fetch,signal=AbortSignal.timeout(15000)}={}) {
  const body=new FormData();
  body.set('action','stampInventory');
  for(const [key,value] of Object.entries(values))body.set(key,value);
  const response=await fetcher('/api/nox-sign.php',{method:'POST',body,cache:'no-store',
    headers:{'X-NOX-Sandbox':'1'},redirect:'error',signal});
  const data=await response.json();
  if(!response.ok || !Array.isArray(data.series))throw new Error(data.error||'inventory');
  return data.series;
}
