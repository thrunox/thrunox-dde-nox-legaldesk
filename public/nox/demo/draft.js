// One explicit, device-local snapshot. No processing state or invitation history.
function access(mode,action){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open('nox-preview-drafts',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('documents');
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{
      const db=open.result;
      try{
        const tx=db.transaction('documents',mode);
        const request=action(tx.objectStore('documents'));
        tx.oncomplete=()=>resolve(request.result);
        tx.onabort=()=>reject(tx.error);
      }catch(error){reject(error)}
      finally{db.close()}
    };
  });
}
export function localDraft(el,restore){
  const bar=el('saved-bar');
  const show=label=>{
    bar.hidden=!label;
    el('saved-label').textContent=label?'On this device · '+label:'';
  };
  access('readonly',s=>s.get('label')).then(show).catch(()=>{});
  el('resume').onclick=async()=>{
    try{
      const saved=await access('readonly',s=>s.get('snapshot'));
      if(saved)await restore(saved);
      else show('');
    }catch{alert('Could not open the saved draft on this device.')}
  };
  el('forget').onclick=async()=>{
    if(!confirm('Delete the saved copy on this device? The open document will stay in this tab.'))return;
    try{await access('readwrite',s=>s.clear());show('')}
    catch{alert('Could not delete this draft. Check browser storage.')}
  };
  return async snapshot=>{
    if(!confirm('Save the document and selected route in this browser? This replaces the previous draft. Anyone using this browser profile can open it. Signer details and execution progress are excluded.'))return false;
    const label=new Date().toLocaleString();
    try{
      await access('readwrite',s=>{s.put(snapshot,'snapshot');return s.put(label,'label')});
      show(label);return true;
    }catch{alert('Could not save the draft. Check browser storage or download a copy.');return false}
  };
}
