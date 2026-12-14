import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldModel, pageList, conflicts, bounds} from '../public/nox/demo/fields.js';

test('ranges reject invalid input and copy each destination once',()=>{
  assert.deepEqual(pageList('1, 2-4, 3',4),[1,2,3,4]);
  for(const invalid of ['0','3-2','2,5','1,','-2']) assert.deepEqual(pageList(invalid,4),[]);
  const model=fieldModel(), signer={role:'signer'};
  model.sync([signer]);
  model.add(signer,'initials',1,0,1);
  assert.equal(model.copy(model.boxes[0],[1,2,3]),2);
  assert.equal(model.copy(model.boxes[0],[2,3]),0);
  assert.deepEqual(model.missing(),[signer]);
  model.undo();
  assert.equal(model.boxes.length,1);
  model.redo();
  assert.equal(model.boxes.length,3);
});

test('fields stay inside pages and touching edges are allowed',()=>{
  const a=bounds({id:1,page:1,x:-1,y:1,w:.25,h:.25});
  assert.equal(a.x,0);
  assert.equal(a.y,.75);
  const b={...a,id:2,x:.25};
  assert.equal(conflicts([a,b,{...a,id:3,page:2}]).size,0);
  assert.deepEqual([...conflicts([a,{...b,x:.24}])],[1,2]);
});

test('automatic placement respects existing fields and signer identity',()=>{
  const model=fieldModel(), a={role:'signer'}, b={role:'signer'}, viewer={role:'viewer'};
  model.sync([a,viewer,b]);
  model.add(b,'date',3,.25,.85);
  assert.ok(model.auto(3));
  assert.equal(conflicts(model.boxes).size,0);
  assert.equal(model.boxes.length,3);
  assert.deepEqual(model.missing(),[]);
  model.sync([b,viewer,a]);
  assert.deepEqual(model.report([b,viewer,a]).map(f=>f.recipientIndex),[0,2,0]);
  model.sync([a,viewer]);
  model.undo();
  assert.equal(model.boxes.length,1);
  assert.equal(model.boxes[0].owner,a);
});
