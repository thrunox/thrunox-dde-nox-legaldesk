import {catalog as builtins,featured} from './catalog.js';
import {gunzipSync} from '../split-pdf/vendor/fflate-0.8.3.js';

// Only public template text is fetched. User entries stay in the editor.
const endpoint='https://dmhfqyisovemzfvqeyry.supabase.co/rest/v1/nox_editor_packs';
const cache=new Map();
async function fetchPack(code){
  if(cache.has(code))return cache.get(code);
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  try{
    const query=new URLSearchParams({select:'gzip_base64,template_count',release_id:'eq.v1',language_code:'eq.'+code});
    const res=await fetch(endpoint+'?'+query,{headers:{apikey:'sb_publishable_xctHFkj3Urt6b_MpMrsP1g_oYfrAAjN'},signal:controller.signal,credentials:'omit'});
    if(!res.ok)throw Error('Template service unavailable');
    const [pack]=await res.json();
    const bytes=Uint8Array.from(atob(pack.gzip_base64),c=>c.charCodeAt(0));
    const rows=JSON.parse(new TextDecoder().decode(gunzipSync(bytes)));
    if(rows.length!==pack.template_count||rows.length!==(code==='en'?161:288))throw Error('Incomplete pack');
    cache.set(code,rows);
    return rows;
  }finally{clearTimeout(timeout)}
}
const extra=await fetchPack('en').catch(()=>[]);
export const limited=!extra.length;

export {featured};
export const languages={
  en:'English',as:'অসমীয়া (Assamese)',bn:'বাংলা (Bengali)',gu:'ગુજરાતી (Gujarati)',
  hi:'हिन्दी (Hindi)',kn:'ಕನ್ನಡ (Kannada)',ml:'മലയാളം (Malayalam)',mr:'मराठी (Marathi)',
  or:'ଓଡ଼ିଆ (Odia)',pa:'ਪੰਜਾਬੀ (Punjabi)',ta:'தமிழ் (Tamil)',te:'తెలుగు (Telugu)'
};
export const catalog=[...builtins,...extra];
export const categories=[...new Set(catalog.map(t=>t.group))];
const english=new Map(catalog.map(t=>[t.id,t]));
export async function loadLanguage(code){
  if(!Object.hasOwn(languages,code))throw Error('Unknown language');
  if(code==='en')return english;
  const rows=await fetchPack(code);
  const result=new Map();
  for(const row of rows){
    const base=english.get(row.id);
    if(!base&&limited)continue;
    if(!base)throw Error('Unknown template');
    result.set(row.id,{...base,...row,language:code,englishTitle:base.title});
  }
  if(result.size!==english.size)throw Error('Incomplete translation');
  return result;
}
