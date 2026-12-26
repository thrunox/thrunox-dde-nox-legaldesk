// Copies are deliberately separate from editable template drafts.
export async function copies(method,key){
  // Keep finished PDFs with the same demo profile as the editable drafts.
  const scope=['localhost','127.0.0.1','thrunox-website-staging.onrender.com'].includes(location.hostname)
    ? (await import('./plans.js?v=desk3')).scope : '';
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('nox-finished-copies'+scope,1);
    req.onupgradeneeded=()=>req.result.createObjectStore('copies',{keyPath:'id'});
    req.onerror=req.onblocked=()=>reject(Error('Browser storage unavailable.'));
    req.onsuccess=()=>{
      const db=req.result;
      const tx=db.transaction('copies',method.startsWith('get')?'readonly':'readwrite');
      const op=tx.objectStore('copies')[method](...(key===undefined?[]:[key]));
      tx.oncomplete=()=>{db.close();resolve(op.result)};
      tx.onabort=()=>{db.close();reject(tx.error)};
    };
  });
}
export async function saveCopy(blob,name){
  const id=crypto.randomUUID();
  await copies('put',{id,blob,name,updated:Date.now()});
  return id;
}
export async function returnCopy(blob,name){
  if(!confirm('Save a separate PDF in My Documents on this browser and open it in NOX Templates? Anyone using this browser profile can open it.'))return;
  try{
    const id=await saveCopy(blob,name);
    location.assign('/nox/templates/#copy='+id);
  }catch{alert('Could not save on this device. Download the PDF before leaving.')}
}
