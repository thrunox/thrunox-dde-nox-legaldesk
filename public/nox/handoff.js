// Only the tab with the random fragment can request the PDF. No server or storage.
const message='Open the PDF in the execution workspace by downloading it and selecting it there.';
export function sendPdf(blob,name,flow=''){
  if(!blob)return;
  if(blob.size>40000000)return alert('Execution preview accepts one PDF up to 40 MB. Reduce the file size first.');
  if(!window.BroadcastChannel||!crypto.randomUUID)return alert(message);
  const id=crypto.randomUUID();
  const channel=new BroadcastChannel('nox-execution-'+id);
  const timer=setTimeout(()=>{channel.close();alert('The preview did not open. Allow pop-ups or download your PDF.')},30000);
  channel.onmessage=({data})=>{
    if(data==='ready')channel.postMessage(new File([blob],name,{type:'application/pdf'}));
    if(data==='received'){clearTimeout(timer);channel.close()}
  };
  window.open('/nox/demo/?mode=upload&flow='+encodeURIComponent(flow)+'#pdf='+id,'_blank','noopener,noreferrer');
}
export function receivePdf(onFile,onError){
  const id=location.hash.match(/^#pdf=([a-f0-9-]{36})$/)?.[1];
  if(!id)return;
  history.replaceState(null,'',location.pathname+location.search);
  if(!window.BroadcastChannel)return onError(message);
  const channel=new BroadcastChannel('nox-execution-'+id);
  const timer=setTimeout(()=>{channel.close();onError('Transfer expired. Return to the PDF tool and try again.')},20000);
  channel.onmessage=({data})=>{
    if(!(data instanceof File))return;
    clearTimeout(timer);channel.postMessage('received');channel.close();
    onFile(data);
  };
  channel.postMessage('ready');
}
