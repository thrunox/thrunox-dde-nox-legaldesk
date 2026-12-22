import test from 'node:test';
import assert from 'node:assert/strict';

class Element {
  constructor(tag){this.tag=tag;this.children=[];this.attributes={};this.value='';}
  setAttribute(key,value){this.attributes[key]=value;}
  get isConnected(){return true;}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  focus(){}
  addEventListener(type,callback){this['on'+type]=callback;}
  get textContent(){return this.children.map(child=>child instanceof Element?child.textContent:String(child)).join(' ');}
  set textContent(value){this.children=[value];}
  querySelectorAll(selector){
    const found=[];
    for(const child of this.children)if(child instanceof Element){
      if(selector.split(',').includes(child.tag))found.push(child);
      found.push(...child.querySelectorAll(selector));
    }
    return found;
  }
  querySelector(selector){return this.querySelectorAll(selector)[0];}
}
globalThis.document={createElement:tag=>new Element(tag)};
globalThis.window={};
const store=new Map();
Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
  getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)
}});
const {sandbox}=await import('../public/nox/demo/sandbox.js');
const submit={preventDefault(){}};
const settle=()=>new Promise(resolve=>setImmediate(resolve));
function job(key){
  return {fields:{name:'Test.pdf'},fingerprint:key,blob:new Blob(['%PDF-1.7\n%%EOF'],{type:'application/pdf'})};
}
const signer={name:'Test Signer',email:'test@example.com',positions:[{page:'2',x1:10,y1:10,x2:100,y2:80}]};
const json=data=>new Response(JSON.stringify(data));
const unlock=async root=>{
  root.querySelector('input').value='fixture';
  root.querySelector('form').onsubmit(submit);
  await settle();
};
test('eSign only unlock and deliberate send then pending and signed-only completion',async()=>{
  const actions=[];
  globalThis.fetch=async (_url,{body})=>{
    const action=body.get('action');
    actions.push(action);
    if(action==='unlock'){
      assert.equal(body.has('pdf'),false);
      return json({status:'READY'});
    }
    if(action==='send'){
      assert.equal(body.get('consent'),'yes');
      assert.equal(body.has('stampSeries'),false);
      assert.equal(body.get('email'),'test@example.com');
      return json({status:'PENDING',id:'fixture-id',irn:'fixture-irn'});
    }
    assert.equal(body.get('expectedId'),'fixture-id');
    assert.equal(body.has('pdf'),false);
    return json({status:'COMPLETED',id:'fixture-id',artifacts:{signed:true,audit:false}});
  };
  const root=sandbox(job('sign'),()=>{},()=>{},signer);
  await unlock(root);
  root.querySelector('form').onsubmit(submit);
  assert.deepEqual(actions,['unlock']);
  root.querySelector('input').checked=true;
  root.querySelector('form').onsubmit(submit);
  root.querySelector('form').onsubmit(submit);
  await settle();
  assert.deepEqual(actions,['unlock','send']);
  assert.match(root.textContent,/Awaiting signature/);
  root.querySelectorAll('button').find(b=>b.textContent==='Refresh status').onclick();
  await settle();
  assert.match(root.textContent,/Download signed PDF/);
  assert.doesNotMatch(root.textContent,/Download audit trail/);
});
test('combined send requires both attestations and timeout locks resends even after reopen',async()=>{
  let sends=0,unlocks=0,attempt;
  globalThis.fetch=async (_url,{body})=>{
    if(body.get('action')==='unlock'){
      unlocks++;
      if(attempt)assert.equal(body.get('attempt'),attempt);
      return json({status:'READY',stampSeriesSupported:true});
    }
    sends++;attempt=body.get('attempt');
    assert.equal(body.get('stampSeries'),'01');
    assert.equal(body.get('stampConsent'),'reserve');
    assert.equal(body.get('manualStock'),'verified');
    assert.equal(JSON.parse(body.get('stampExpected')).state,'Karnataka');
    throw new Error('timeout');
  };
  const combined={...signer,stampSeries:'01',stampChoice:{expected:{state:'Karnataka'},manual:true}};
  const root=sandbox(job('combined'),()=>{},()=>{},combined);
  await unlock(root);
  const [consent,reserve]=root.querySelectorAll('input');
  consent.checked=true;
  root.querySelector('form').onsubmit(submit);
  assert.equal(sends,0);
  reserve.checked=true;
  root.querySelector('form').onsubmit(submit);
  await settle();
  assert.match(root.textContent,/Status unknown/);
  const opened=sandbox(job('combined'),()=>{},()=>{},combined);
  await unlock(opened);
  assert.match(opened.textContent,/Status unknown/);
  assert.equal(opened.querySelector('form'),undefined);
  assert.equal(sends,1);
  assert.equal(unlocks,2);
});
