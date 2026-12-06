import {test} from 'node:test';
import assert from 'node:assert/strict';
import {agreementBlocks, demoOrder, eligibility, freezeRevision, issues, makeQuote, payments, template} from '../public/nox/demo/model.js';
import {applySuggestion,reply} from '../public/nox/demo/assistant.js';

const details={jurisdiction:'Karnataka',type:'Service Agreement',currency:'INR',signed:'no',first:'Fictional A',second:'Fictional B',purchaser:'first',payer:'shared',amount:'50000'};
const revision = async text => freezeRevision(new Blob([text]),{name:'Sample.pdf'},1);

test('validation and commercial calculations reflect the editable draft',()=>{
 const draft=template.initial(true);
 assert.deepEqual(issues(draft),[]);
 assert.equal(payments(draft.values).advance,25000);
 draft.values.amount='60000';
 assert.equal(payments(draft.values).balance,30000);
 assert.match(agreementBlocks(draft).map(block=>block[1]).join(' '),/INR 60,000/);
 delete draft.values.clientName;
 assert(issues(draft).some(item=>item.id==='clientName'));
 draft.values.advance='-5';
 assert(issues(draft).some(item=>item.id==='advance'));
});

test('assistant suggests without editing and rejects stale replacements',()=>{
 const draft=template.initial(true);
 const response=reply('Suggest a payment condition', {draft});
 assert.equal(draft.values.remaining,response.actions[0].previous);
 draft.values.remaining='New manual wording.';
 assert.equal(applySuggestion(draft,response.actions[0]),false);
 assert.equal(draft.values.remaining,'New manual wording.');
 const [maintenance]=reply('Add maintenance', {draft}).actions;
 assert.equal(draft.clauses.maintenance,undefined);
 assert(applySuggestion(draft,maintenance));
 assert.equal(applySuggestion(draft,maintenance),false);
 assert.match(reply('what will the weather be',{draft}).text,/agreement template/);
});

test('revision fingerprints and quotes freeze the data used by the order',async()=>{
 const r=await revision('first');
 const other=await revision('changed');
 assert.notEqual(r.ref,other.ref);
 assert(eligibility({...details,signed:'yes'}));
 assert.equal(makeQuote(r,{...details,jurisdiction:'Delhi'}),null);
 const input={...details};
 const q=makeQuote(r,input);
 input.first='Changed';
 assert.equal(q.details.first,details.first);
 assert.equal(q.total,q.duty+q.fee+q.tax);
 assert.equal(q.revision,r);
 assert.throws(()=>{q.details.first='Not allowed';},TypeError);
});

test('payment retry and provider retry produce exactly one artifact',async()=>{
 const q=makeQuote(await revision('file'),details);
 const order=demoOrder(q,'NOX-DEMO-TEST',()=> '2026-12-06');
 assert.equal(order.issue('success'),undefined);
 assert(order.confirmPayment('failure'));
 assert(order.confirmPayment('success'));
 assert.equal(order.confirmPayment('success'),false);
 order.issue('failure');
 assert.equal(order.status,'provider-failed');
 order.issue('delay');
 assert.equal(order.status,'provider-delayed');
 const artifact=order.issue('success');
 assert.equal(order.issue('success'),artifact);
 assert.equal(order.progress.filter(item=>item==='Demo artifact generated').length,1);
 const cancelled=demoOrder(q,'NOX-DEMO-OTHER',()=> '2026-12-06');
 assert(cancelled.confirmPayment('cancel'));
 assert.equal(cancelled.confirmPayment('success'),false);
 assert.equal(cancelled.issue('success'),undefined);
});
