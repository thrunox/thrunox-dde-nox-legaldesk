import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeQuote, demoOrder, seriesFor} from '../public/nox/demo/model.js';

const revision=Object.freeze({ref:'TEST-1'});
const sample={jurisdiction:'Delhi',type:'Rental Agreement',signed:'no',currency:'INR',
  first:'Test A',second:'Test B',firstType:'Company',secondType:'Individual',
  amount:'12500',purchaser:'first',payer:'shared',value:'500',quantity:'2'};

test('stamp face value is independent of consideration and fees apply once',()=>{
  const input={...sample};
  const quote=makeQuote(revision,input);
  input.quantity='12';
  assert.equal(quote.details.quantity,'2');
  assert.equal(quote.duty,100000);
  assert.equal(quote.total,103540);
  assert.equal(quote.total,makeQuote(revision,{...sample,amount:'1'}).total);
});

test('sample inventory and agreement validation',()=>{
  for(const state of ['Karnataka','Delhi','Maharashtra']){
    for(const {available,value} of seriesFor(state)){
      const input={...sample,jurisdiction:state,value};
      assert.equal(Boolean(makeQuote(revision,{...input,quantity:available})),available>0);
      assert.equal(makeQuote(revision,{...input,quantity:available+1}),null);
    }
  }
  for(const change of [{quantity:'0'},{quantity:'1.5'},{value:'250'},{jurisdiction:'Other'},
    {firstPin:'123'},{amount:'-1'},{signed:'yes'},{currency:'USD'},{payer:''},{first:'  '}]){
    assert.equal(makeQuote(revision,{...sample,...change}),null);
  }
});

test('retry preserves one simulated order and issuance is idempotent',()=>{
  const order=demoOrder(makeQuote(revision,sample),'DEMO',()=> '2026-12-14');
  assert.equal(order.issue('success'),undefined);
  assert.ok(order.confirmPayment('failure'));
  assert.ok(order.confirmPayment('success'));
  assert.equal(order.confirmPayment('success'),false);
  order.issue('delay');
  order.issue('failure');
  const result=order.issue('success');
  assert.equal(result.ref,'DEMO');
  assert.equal(result.quote.revision,revision);
  assert.equal(order.issue('success'),result);
});
