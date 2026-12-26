export function profileRecords(scope,method,value){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open('nox-template-drafts'+scope,2);
    open.onupgradeneeded=()=>{
      const db=open.result;
      for(const name of ['drafts','templates','clauses','brand'])
        if(!db.objectStoreNames.contains(name))db.createObjectStore(name,{keyPath:'id'});
    };
    open.onerror=open.onblocked=()=>reject(Error('Storage unavailable'));
    open.onsuccess=()=>{
      const db=open.result;
      const store=typeof value==='object'&&value?.store?value.store:'drafts';
      const payload=store==='drafts'?value:value?.value;
      const tx=db.transaction(store,['get','getAll','count'].includes(method)?'readonly':'readwrite');
      const request=tx.objectStore(store)[method](...(payload===undefined?[]:[payload]));
      tx.oncomplete=()=>{db.close();resolve(request.result)};
      tx.onabort=()=>{db.close();reject(tx.error)};
    };
  });
}
