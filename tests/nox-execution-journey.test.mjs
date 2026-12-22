import test from 'node:test';
import assert from 'node:assert/strict';
import {paths,checkSeries,stampLookup,requestLedger,testSigner,statusView} from '../public/nox/demo/journey.js';
import {fieldModel} from '../public/nox/demo/fields.js';

const expected={state:'Karnataka',document:'Service Agreement',purpose:'Design services',
  denomination:'100',firstPartyName:'Asha Rao',secondPartyName:'Ravi Sen'};
const stock={...expected,seriesNumber:'01',denomination:100,unused:2,legend:'Test legend'};
const box={page:'2',x1:10,y1:20,x2:120,y2:80};
test('eStamp only is an inventory read and carries no PDF or payment',async()=>{
  assert.equal(paths.stamp.send,false);
  const rows=await stampLookup({pin:'fixture'},{fetcher:async (url,options)=>{
    assert.equal(url,'/api/nox-sign.php');
    assert.equal(options.body.get('action'),'stampInventory');
    assert.deepEqual([...options.body.keys()],['action','pin']);
    return new Response(JSON.stringify({series:[stock]}));
  }});
  assert.deepEqual(checkSeries(rows,'01',expected),{state:'available',row:stock,fields:[]});
});
test('combined route requires both a stock match and signature placement',()=>{
  assert.equal(paths.both.stamp&&paths.both.signer&&paths.both.send,true);
  assert.equal(checkSeries([stock],'01',expected).state,'available');
  assert.equal(testSigner('Test Signer','signer@example.com',[box]),true);
});
test('Karnataka agreement is blocked against Delhi, even with unused stock',()=>{
  const mismatch=checkSeries([{...stock,state:'Delhi',denomination:500,firstPartyName:'Other'}],'01',expected);
  assert.equal(mismatch.state,'mismatch');
  assert.deepEqual(mismatch.fields,['State','Stamp face value (INR)','First party']);
});
test('missing, depleted, unknown, incomplete and unavailable stock are distinct',async()=>{
  assert.equal(checkSeries([],'01',expected).state,'missing');
  assert.equal(checkSeries([{...stock,unused:0}],'01',expected).state,'empty');
  assert.equal(checkSeries([{...stock,unused:null}],'01',expected).state,'unknown stock');
  assert.equal(checkSeries([{...stock,purpose:''}],'01',expected).state,'incomplete');
  assert.equal(checkSeries(null,'01',expected).state,'unavailable');
  await assert.rejects(stampLookup({pin:'fixture'},{fetcher:async()=>new Response('{"error":"inventory"}',{status:502})}),/inventory/);
});
test('eSign only validates email, signer name and actual page-specific boxes',()=>{
  assert.equal(paths.sign.stamp,false);
  assert.equal(paths.sign.send,true);
  assert.equal(testSigner('Sample','demo@example.com',[box]),true);
  for(const invalid of [[],[{...box,page:'0'}],[{...box,page:'301'}],[{...box,x2:5}],[{...box,y1:-1}]])
    assert.equal(testSigner('Sample','demo@example.com',invalid),false);
  assert.equal(testSigner('Sample','wrong',[box]),false);
  assert.equal(testSigner(' ','demo@example.com',[box]),false);
  const model=fieldModel();
  const signer={name:'Sample',role:'signer'};
  model.sync([signer]);
  const id=model.add(signer,'signature',2,.2,.2);
  assert.equal(model.boxes.find(box=>box.id===id)?.page,2);
});
test('uncertain send stays blocked after reopening, without storing signer details',()=>{
  const memory=new Map();
  const storage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)};
  const ledger=requestLedger(storage,'demo-digest',()=> 'first');
  const second=requestLedger(storage,'demo-digest',()=> 'second');
  assert.equal(ledger.reserve(),true);
  assert.equal(second.reserve(),false);
  assert.equal(ledger.reserve(),false);
  const recovered=requestLedger(storage,'demo-digest',()=> 'third');
  assert.equal(recovered.attempt,'first');
  assert.equal(recovered.blocked(),true);
  assert.deepEqual(JSON.parse([...memory.values()][0]),{attempt:'first',sent:true});
  recovered.clear(); // Only after a definite preflight rejection, before a provider send.
  assert.equal(recovered.reserve(),true);
  assert.equal(requestLedger(undefined,'another',()=> 'id').reserve(),false);
});
test('request state is separate from verified artifact availability',()=>{
  for(const [status,title] of Object.entries({PENDING:'Awaiting signature',REJECTED:'Rejected',
    EXPIRED:'Expired',FAILED:'Failed',UNKNOWN:'Status unknown'})){
    assert.deepEqual([statusView({status,artifacts:{signed:true,audit:true}}).title,
      statusView({status,artifacts:{signed:true,audit:true}}).signed],[title,false]);
  }
  const completed=statusView({status:'COMPLETED',id:'fixture',artifacts:{signed:true,audit:false}});
  assert.equal(completed.refresh,true);
  assert.equal(completed.signed,true);
  assert.equal(completed.audit,false);
  assert.equal(statusView({status:'COMPLETED'}).signed,false);
});
