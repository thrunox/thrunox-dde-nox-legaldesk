import test from 'node:test';
import assert from 'node:assert/strict';
import {recipient,validate,invitation,progress,act} from '../public/nox/demo/routing.js';

function setup(routing='sequential'){
  const people=[
    {...recipient('A','a@example.com'),role:'reviewer'},
    {...recipient('B','b@example.com'),role:'cc'},
    {...recipient('C','c@example.com'),channel:'phone',phone:'1234567890'}
  ];
  return invitation(people,{routing,message:'Test',days:1},0);
}
test('only the active invitee can act and a reminder does not count as approval',()=>{
  const run=setup();
  assert.deepEqual(progress(run,0).rows,['Ready','Copy on completion','Waiting']);
  assert.equal(act(run,2,'accept',1),false);
  assert.equal(act(run,0,'remind',2),true);
  assert.equal(progress(run,3).done,0);
  assert.ok(act(run,0,'accept',4));
  assert.equal(act(run,0,'accept',5),false);
  assert.equal(act(run,1,'accept',6),false);
  assert.ok(act(run,2,'accept',7));
  assert.deepEqual(progress(run,86400001).rows,['Approved','Copy simulated','Signed']);
  assert.equal(run.recipients[2].email,undefined);
});
test('deadline closes pending invitations and preserves completed actions',()=>{
  const run=setup('parallel');
  assert.ok(act(run,2,'accept',86399999));
  assert.equal(act(run,0,'accept',86400000),false);
  assert.deepEqual(progress(run,86400000).rows,['Expired','No copy','Signed']);
});
test('decline cancels outstanding requests',()=>{
  const run=setup('parallel');
  assert.ok(act(run,2,'decline',1));
  assert.deepEqual(progress(run,2).rows,['Cancelled','No copy','Declined']);
  assert.equal(act(run,0,'accept',2),false);
});
test('a signer is required and contacts must be distinct',()=>{
  const p=recipient('Test','a@example.com');
  assert.equal(validate([{...p,role:'cc'}]).key,'role');
  assert.equal(validate([p,recipient('B','A@example.com')]).key,'email');
  assert.equal(validate([p]),undefined);
});
