// Hash one file at a time. Terminating this worker releases the input buffer.
self.onmessage=async({data:file})=>{
  try{
    const buffer=await file.arrayBuffer();
    const bytes=await crypto.subtle.digest('SHA-256',buffer);
    self.postMessage({hash:Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')});
  }catch{self.postMessage({error:'Cannot read or hash this file. Use HTTPS and try a smaller file.'})}
};
