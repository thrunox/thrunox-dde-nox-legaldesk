import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  createSplitPlan, splitAtBoundaries, fixedGroups, extractGroups, individualGroups, parityGroups,
  parseRange, pageIndex, safeFilename, validateSplitPlan, MAX_PAGES, pageList, positiveInteger,
} from '../public/nox/split-pdf/plan.js';
import {buildArchive} from '../public/nox/split-pdf/archive.js';
import {unzipSync} from '../public/nox/split-pdf/vendor/fflate-0.8.3.js';

const source = {id: 'fixture', name: 'Agreement.pdf', pageCount: 12};
const indices = ({plan}) => plan.outputs.map(output => output.sourcePageIndices);
const opts = {prefix: '', naming: 'sequence'};
const group = (start, end) => Array.from({length: end - start + 1}, (_, index) => index + start);
const ranges = values => values.map(([from, to, name], index) => ({id: 'r' + index, from, to, name}));

test('visual boundaries are zero-based, sorted, distinct and internal', () => {
  assert.deepEqual(splitAtBoundaries(12, [7, 3, 7]), [group(0, 3), group(4, 7), group(8, 11)]);
  for (const cuts of [[], [-1], [11], [3.2], ['3']]) assert.throws(() => splitAtBoundaries(12, cuts));
  assert.throws(() => splitAtBoundaries(1, [0]), /one page/);
});

test('custom range parser rejects invalid, reversed, blank and out-of-range inputs', () => {
  assert.deepEqual(parseRange('01', '3', 12), [0, 1, 2]);
  assert.equal(pageIndex('12', 12), 11);
  for (const [from, to] of [['', '5'], ['0','5'], ['2.5','5'], ['6','5'], ['1','13'], ['-1','1'], [' 2','5'], ['1e0','5']]) {
    assert.equal(parseRange(from, to, 12), null);
  }
  assert.equal(positiveInteger('9007199254740992'), null);
  const result = createSplitPlan(source, 'custom-ranges', {...opts, ranges:ranges([[7,9], [1,3]])});
  assert.deepEqual(indices(result), [group(6,8), group(0,2)]);
  assert.equal(result.summary.excluded, 6);
  assert.equal(pageList(result.summary.omitted), '4–6, 10–12');
});

test('overlap requires explicit consent; unique source pages differ from generated pages', () => {
  const options = {...opts, ranges:ranges([[1, 3], [2, 4]])};
  const {plan, summary} = createSplitPlan(source, 'custom-ranges', options);
  assert.deepEqual(summary, {files:2, included:4, excluded:8, generated:6, duplicates:2, omitted:group(4,11)});
  assert.throws(() => validateSplitPlan(plan, source.id, 12), /overlapping ranges/);
  assert.deepEqual(validateSplitPlan({...plan, allowOverlap:true}, source.id, 12), summary);
  assert.throws(() => validateSplitPlan({...plan, mode:'extract', allowOverlap:true}, source.id, 12));
  assert.throws(() => validateSplitPlan(plan,'different',12));
});

test('fixed count keeps the remainder and rejects zero, fractional and missing values', () => {
  assert.deepEqual(fixedGroups(12, '5'), [group(0,4), group(5,9), [10,11]]);
  assert.deepEqual(fixedGroups(2, '5'), [[0,1]]);
  for (const size of ['0', '2.5', '', '-1', '1e1']) assert.throws(() => fixedGroups(12, size));
});

test('extract keeps the original order; every page and parity never make an empty file', () => {
  assert.deepEqual(extractGroups(12, [8,1,4], false), [[1,4,8]]);
  assert.deepEqual(extractGroups(12, [8,1,4], true), [[1],[4],[8]]);
  assert.throws(() => extractGroups(12, [], false));
  assert.throws(() => extractGroups(12, [12], false));
  assert.equal(individualGroups(12).length, 12);
  assert.deepEqual(parityGroups(11, 'both').map(entry => entry.sourcePageIndices), [[0,2,4,6,8,10],[1,3,5,7,9]]);
  assert.deepEqual(parityGroups(1, 'both').map(entry => entry.sourcePageIndices), [[0]]);
  assert.throws(() => parityGroups(1, 'even'), /no even/);
});

test('naming handles source prefixes, unsafe characters, Unicode and deterministic collisions', () => {
  assert.equal(safeFilename('../A\\B/\u0001'), '_A_B__.pdf');
  assert.equal(safeFilename('CON.PDF'), '_CON.pdf');
  assert.equal(safeFilename('अनुबंध.pdf'), 'अनुबंध.pdf');
  assert.equal(safeFilename('दस्तावेज़.zip','zip'), 'दस्तावेज़.zip');
  const output = createSplitPlan(source, 'custom-ranges', {...opts, ranges:ranges([[1,1,'अनुबंध'],[2,2,'अनुबंध'],[3,3,'A'],[4,4,'a']])}).plan.outputs;
  assert.deepEqual(output.map(part => part.filename), ['अनुबंध.pdf','अनुबंध-2.pdf','A.pdf','a-2.pdf']);
  const named = createSplitPlan(source, 'fixed-count', {...opts, naming:'pages', fixedSize:'5'}).plan;
  assert.deepEqual(named.outputs.map(part => part.filename), ['Agreement-Pages-01-05.pdf','Agreement-Pages-06-10.pdf','Agreement-Pages-11-12.pdf']);
  assert.throws(() => validateSplitPlan({...named,outputs:[{...named.outputs[0], filename:'../x.pdf'}]}, source.id,12));
  const longName = createSplitPlan({...source,name:'अनुबंध'.repeat(70)}, 'fixed-count', {...opts,fixedSize:'5'}).plan.outputs[0].filename;
  assert.match(longName, /-Part-01\.pdf$/);
  assert.equal(longName,safeFilename(longName));
});

test('source, plan and generated page budgets are enforced', () => {
  const max = {...source, pageCount:MAX_PAGES};
  const all = createSplitPlan(max, 'every-page', opts);
  assert.equal(all.summary.files, 300);
  assert.equal(all.plan.outputs.at(-1).sourcePageIndices[0], 299);
  assert.throws(() => createSplitPlan({...max, pageCount:301}, 'every-page', opts));
  assert.throws(() => createSplitPlan(max, 'custom-ranges', {...opts, ranges:ranges(Array(3).fill([1,300]))}), /limit/);
  assert.deepEqual(indices(createSplitPlan({...source, pageCount:1}, 'every-page', opts)), [[0]]);
});

test('archive checks the expected Unicode entry bytes, names and bound', async () => {
  const files = ['अनुबंध.pdf','Agreement.pdf'].map((filename,index) => ({filename, blob:new Blob([String(index)])}));
  const archive = await buildArchive(files, 20_000);
  const entries = unzipSync(new Uint8Array(await archive.arrayBuffer()));
  assert.deepEqual(Object.keys(entries), files.map(item => item.filename));
  assert.equal(new TextDecoder().decode(entries['अनुबंध.pdf']), '0');
  await assert.rejects(buildArchive(files, 12), /archive limit/);
  await assert.rejects(buildArchive([{...files[0],filename:'../out.pdf'},files[1]],20_000), /invalid/);
  await assert.rejects(buildArchive([files[0],files[0]],20_000), /invalid/);
});
