// Only the staging PHP service holds the matching random 256-bit credential.
const digest = "6edf095ac433ab1de69b193ebd6c7c35e0b73cee8452f6f908c722de7842762e";
const bucket = "thrunox-staging-private";
const base = Deno.env.get("SUPABASE_URL")!;
const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const auth = {apikey:key, Authorization:"Bearer "+key};
const kinds = new Set(["activity","admin","evidence","improvement","inquiry","telemetry","report","control"]);
const fail = (status:number)=>new Response(null,{status});
Deno.serve(async req=>{
 try {
  const token=req.headers.get("x-audit-key")||"";
  if(token.length!==64)return fail(401);
  const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
  if(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,"0")).join("")!==digest)return fail(403);
  const q=new URL(req.url).searchParams;
  const file=q.get("file"), kind=q.get("kind");
  let r:Response;
  if(q.get("setup")==="bucket" && req.method==="POST"){
   r=await fetch(base+"/storage/v1/bucket",{method:"POST",headers:{...auth,"Content-Type":"application/json"},body:JSON.stringify({id:bucket,name:bucket,public:false,file_size_limit:6000000})});
  }else if(file){
   if(!/^(archive|images|reports|backup)\/[a-zA-Z0-9_-]{1,100}\.(bin|png|pdf|json)$/.test(file))return fail(400);
   const path=base+"/storage/v1/object/"+bucket+"/"+file;
   if(req.method==="GET")r=await fetch(path,{headers:auth});
   else if(req.method==="POST"){
    const body=await req.arrayBuffer();
    if(body.byteLength>6000000)return fail(413);
    r=await fetch(path,{method:"POST",headers:{...auth,"Content-Type":"application/octet-stream"},body});
   }else return fail(405);
  }else if(kind && kinds.has(kind)){
   const url=new URL(base+"/rest/v1/staging_records");
   if(req.method==="POST"){
    const {event_id,payload}=await req.json();
    if(!/^[a-f0-9]{32,64}$/.test(event_id)||!payload||typeof payload!=="object")return fail(400);
    url.searchParams.set("on_conflict","event_id");
    r=await fetch(url,{method:"POST",headers:{...auth,"Content-Type":"application/json",Prefer:"resolution=ignore-duplicates,return=minimal"},body:JSON.stringify({kind,event_id,payload})});
   }else if(req.method==="GET"){
    url.searchParams.set("kind","eq."+kind);
    url.searchParams.set("select","seq,payload,recorded_at");
    url.searchParams.set("order","seq.desc");
    url.searchParams.set("limit",String(Math.min(1000,Number(q.get("limit")||500))));
    for(const [p,col,op] of [["before","seq","lt"],["since","recorded_at","gte"],["visitor","payload->>visitor","eq"],["id","event_id","eq"]]){
      const value=q.get(p);
      if(value)url.searchParams.set(col,op+"."+value);
    }
    r=await fetch(url,{headers:auth});
   }else return fail(405);
  }else return fail(400);
  if(!r.ok)return fail(r.status);
  return new Response(r.body,{status:r.status,headers:{"Cache-Control":"private,no-store","Content-Type":file?"application/octet-stream":"application/json"}});
 }catch{return fail(502)}
});
