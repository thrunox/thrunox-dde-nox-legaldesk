import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPages, retained, movePages, moveStep, setDeleted, reorder, rotatePages, selectionRange, selectPages,
  finalRotation, History, outputPlan, validatePlan} from '../public/nox/organize/model.js';
const pages = () => createPages('source', Array.from({length:10},(_, i) => [0,0,500,800,i === 4 ? 90 : 0,1]));
const ids = (...numbers) => new Set(numbers.map(n => 'source/' + (n-1)));
const order = list => retained(list).map(page => page.sourceIndex + 1);

test('group moves retain visual order and stable IDs', () => {
  const initial = movePages(pages(), ids(5), 1);
  assert.deepEqual(order(initial).slice(0,5), [1,5,2,3,4]);
  const moved = movePages(initial, ids(5,3), 5);
  assert.deepEqual(order(moved).slice(5,7), [5,3]);
  assert.deepEqual(order(moveStep(initial,ids(5,2),-1)).slice(0,3),[5,2,1]);
  assert.deepEqual(order(moveStep(initial,ids(5,2),1)).slice(0,4),[1,3,5,2]);
});

test('deletion retains rotation at recovery and original order keeps deletions', () => {
  const initial=rotatePages(pages(),ids(5),-90);
  const removed=setDeleted(initial,ids(2,5),true);
  assert.deepEqual(order(reorder(reorder(removed,false),true)),[1,3,4,6,7,8,9,10]);
  assert.equal(finalRotation(setDeleted(removed,ids(5),false)[4]),0);
  assert.throws(()=>setDeleted(pages(),ids(1,2,3,4,5,6,7,8,9,10),true),/at least one/);
  assert.throws(()=>setDeleted(pages().slice(0,1),ids(1),true),/at least one/);
});

test('selection follows retained position and retains stable identity when reordered', () => {
  const list=movePages(setDeleted(pages(),ids(2),true),ids(10),0);
  assert.deepEqual(selectPages(list,ids(), 'range', selectionRange(list,'1','2')),ids(10,1));
  assert.deepEqual(selectPages(list,ids(),'odd'),ids(10,3,5,7,9));
  assert.equal(selectionRange(list,'3','2'),null);
  assert.equal(selectionRange(list,'0','3'),null);
});

test('history spans combined operations, resets redo, and respects its bound', () => {
  const history = new History(pages(),2);
  history.apply(movePages(history.pages,ids(10),0));
  history.apply(setDeleted(history.pages,ids(2,4),true));
  history.apply(rotatePages(history.pages,ids(5),90));
  assert.equal(history.past.length,2);
  history.undo();
  assert.equal(finalRotation(history.pages.find(page=>page.id==='source/4')),90);
  history.redo();
  assert.equal(finalRotation(history.pages.find(page=>page.id==='source/4')),180);
  history.undo();
  history.apply(rotatePages(history.pages,ids(5),180));
  assert.equal(history.future.length,0);
});

test('combined plan saves exact order, rotations and selected physical pages', () => {
  let list=movePages(pages(),ids(10),0);
  list=setDeleted(list,ids(2,4),true);
  list=rotatePages(rotatePages(list,ids(5),90),ids(8),180);
  const organized=outputPlan('source',list,'delete',ids(),false,'organized.pdf');
  assert.deepEqual(organized.outputs[0].pages.map(page=>page.sourceIndex+1),[10,1,3,5,6,7,8,9]);
  const extracted=outputPlan('source',list,'extract',ids(8,2,5,10),true,'हिन्दी.pdf');
  assert.deepEqual(extracted.outputs.map(result=>result.pages.map(page=>[page.sourceIndex+1,page.rotation])),[[[10,0]],[[5,180]],[[8,180]]]);
  assert.throws(()=>outputPlan('source',list,'extract',ids(2),false,'organized.pdf'));
  const invalid=structuredClone(organized);
  invalid.outputs[0].pages[2].sourceIndex=9;
  assert.throws(()=>validatePlan(invalid,'source',10));
  assert.throws(()=>outputPlan('source',list,'rotate',ids(),false,'../escape.pdf'));
});
