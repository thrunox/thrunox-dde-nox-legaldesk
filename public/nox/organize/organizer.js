import { acknowledgeDocuments, showSecurity } from '../pdf-security/dialog.js';
import { permissionIssue } from '../pdf-security/permissions.js';
import {
  createPages, retained, finalRotation, History, selectPages, selectionRange, movePages,
  moveStep, reorder, rotatePages, setDeleted, outputPlan, MODES,
} from './model.js';
import {safeFilename, safeStem, positiveInteger, SplitError} from '../split-pdf/plan.js';
import {DESKTOP_LIMIT, MOBILE_LIMIT, JOB_TIMEOUT, formatBytes} from '../split-pdf/limits.js';

const $ = id => document.getElementById('org-' + id);
const main = $('main');
const version = new URL(import.meta.url).search;
const buttons = (selector) => [...main.querySelectorAll(selector)];
const write = (id, value) => { $(id).textContent = value; };
const node = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const button = (label, handler) => node('button', {type:'button', className:'thx-btn thx-btn--secondary', textContent:label, onclick:handler});
const modeLabels = {rearrange:'Rearrange', extract:'Extract Pages', delete:'Delete Pages', rotate:'Rotate Pages'};
const instructions = {
  rearrange:'Drag a page handle, or select pages and use the move controls.',
  extract:'Select the retained pages you want to save. They follow the order shown.',
  delete:'Delete pages individually or select a group. You can restore pages below.',
  rotate:'Rotate an individual page or apply a rotation to a group.',
};
const actions = {rearrange:'Save Rearranged PDF', extract:'Extract Selected Pages', delete:'Save Organized PDF', rotate:'Save Rotated PDF'};
const supported = typeof Worker === 'function' && typeof IntersectionObserver === 'function' &&
  typeof ResizeObserver === 'function' && typeof AbortSignal.any === 'function' &&
  typeof Promise.withResolvers === 'function' && typeof crypto.randomUUID === 'function' &&
  typeof $('preview').showModal === 'function';

let mode = main.dataset.mode;
let loaded, source, history, grid, preview, controller, selection = new Set(), anchor;
let screen = 'landing', job = '', pendingConfirmation;
const urls = new Set();

function showError(error) {
  const message = error instanceof SplitError ? error.message : 'The workspace could not complete this action. Try again.';
  write('error', message);
}

function clearMessages() {
  write('error', '');
  write('status', '');
}

function updateScreen() {
  for (const section of ['landing','workspace','results']) $(section).hidden = section !== screen;
  $('pick').disabled = !supported || Boolean(job);
  $('cancel').hidden = !job;
  const controls = buttons('#org-workspace button, #org-workspace input, #org-workspace select');
  for (const input of controls) {
    if (!job && input.dataset.locked === 'true') {
      input.disabled = false;
      delete input.dataset.locked;
    } else if (job && input !== $('cancel') && !input.disabled) {
      input.dataset.locked = 'true';
      input.disabled = true;
    }
  }
}

function selectionFor(target) {
  const pages = history.pages;
  return target === 'selected' ? selection : selectPages(pages, selection, target);
}

function selectedState() {
  const pages = retained(history.pages);
  selection = new Set(pages.filter(page => selection.has(page.id)).map(page => page.id));
  if (!pages.some(page => page.id === anchor)) anchor = null;
  return pages;
}

function currentPlan() {
  const name = safeFilename($('output-name').value, 'pdf', 'Organized document');
  return outputPlan(source.id, history.pages, mode, selection, $('format').value === 'individual', name,
    source.review ? [$('review-text').textContent] : []);
}

function refresh() {
  if (!history) {
    updateScreen();
    return;
  }
  const pages = selectedState();
  const removed = history.pages.filter(page => page.deleted);
  const rotated = pages.filter(page => page.adjustment !== 0).length;
  const reordered = pages.some((page, i) => i > 0 && page.sourceIndex < pages[i-1].sourceIndex);
  const changedKinds = [reordered, removed.length > 0, rotated > 0].filter(Boolean).length;

  $('mode').value = mode;
  main.dataset.mode = mode;
  write('crumb', modeLabels[mode]);
  write('instructions', instructions[mode]);
  write('meta', source.pageCount + ' original pages · ' + selection.size + ' selected · ' + formatBytes(source.file.size));
  for (const panel of buttons('[data-panel]')) panel.hidden = panel.dataset.panel !== mode;
  $('delete-range').hidden = mode !== 'delete';
  $('recovery').hidden = removed.length === 0;
  write('recovery-title', removed.length + ' deleted pages');
  $('deleted').replaceChildren(...removed.map(page => {
    const item = node('li');
    item.append(button('Restore original page ' + (page.sourceIndex + 1), () => mutate(() => setDeleted(history.pages, new Set([page.id]), false))));
    return item;
  }));
  grid.show(pages, selection, mode);

  let plan;
  try { plan = currentPlan(); }
  catch (error) { write('order', error instanceof SplitError ? error.message : 'Check the page selection.'); }
  const ready = Boolean(plan && (!source.review || $('review').checked));
  const expected = plan?.outputs.reduce((sum, output) => sum + output.expectedPageCount, 0) ?? 0;
  const stats = [
    ['Original pages', source.pageCount], ['Retained pages', pages.length], ['Deleted pages', removed.length],
    ['Selected pages', selection.size], ['Rotated pages', rotated], ['Expected output pages', expected],
    ['Output filename', plan ? plan.outputs.map(output => output.filename).slice(0,2).join(', ') +
      (plan.outputs.length > 2 ? ' and ' + (plan.outputs.length - 2) + ' more' : '') : '—'],
  ];
  $('summary').replaceChildren(...stats.map(([label, value]) => {
    const row = node('div');
    row.append(node('dt',{textContent:label}), node('dd',{textContent:value}));
    return row;
  }));
  if (plan) write('order', 'Original page sequence · ' + plan.outputs.flatMap(output =>
    output.pages.map(page => page.sourceIndex + 1)).join(', '));
  write('save', changedKinds > 1 && mode !== 'extract' ? 'Save Organized PDF' : actions[mode]);
  const files = plan?.outputs.length ?? 0;
  write('output-count', expected + (expected === 1 ? ' page · ' : ' pages · ') + files + (files === 1 ? ' PDF' : ' PDFs'));
  $('review-label').hidden = $('review-text').hidden = !source.review;

  updateScreen();
  if (job) return;
  for (const control of buttons('[data-action]')) {
    switch (control.dataset.action) {
      case 'undo': control.disabled = !history.past.length; break;
      case 'redo': control.disabled = !history.future.length; break;
      case 'earlier': case 'later': case 'first': case 'last':
        if (!grid.root.contains(control)) control.disabled = !selection.size || selection.size === pages.length;
        break;
      case 'delete-selected': control.disabled = !selection.size || selection.size === pages.length; break;
      case 'preview-plan': control.disabled = !plan; break;
    }
  }
  for (const control of buttons('[data-rotation]')) control.disabled = !selectionFor($('rotate-target').value).size;
  $('position').querySelector('button').disabled = !selection.size || selection.size === pages.length;
  $('range').querySelector('[value="delete"]').disabled = pages.length === 1;
  $('save').disabled = !ready;
}

function mutate(edit) {
  if (job) return;
  clearMessages();
  try { history.apply(edit()); }
  catch (error) { showError(error); }
  refresh();
}

function pick(id, checked, ranged) {
  if (job) return;
  const pages = retained(history.pages);
  const previous = pages.findIndex(page => page.id === anchor);
  const current = pages.findIndex(page => page.id === id);
  const affected = ranged && previous >= 0
    ? pages.slice(Math.min(current, previous), Math.max(current, previous) + 1).map(page => page.id) : [id];
  for (const pageId of affected) {
    if (checked) selection.add(pageId);
    else selection.delete(pageId);
  }
  anchor = id;
  refresh();
}

function drop(id, target, after) {
  const ids = selection.has(id) ? selection : new Set([id]);
  const others = retained(history.pages).filter(page => !ids.has(page.id));
  const destination = others.findIndex(page => page.id === target);
  if (destination >= 0) mutate(() => movePages(history.pages, ids, destination + Number(after)));
}

function confirm(text, label, callback) {
  pendingConfirmation = callback;
  write('confirm-text', text);
  write('confirm-action', label);
  $('confirm').returnValue = '';
  $('confirm').showModal();
}

$('confirm').addEventListener('close', () => {
  const callback = pendingConfirmation;
  pendingConfirmation = null;
  if ($('confirm').returnValue === 'confirm') callback?.();
});

function remove(ids) {
  const apply = () => mutate(() => setDeleted(history.pages, ids, true));
  if (ids.size >= 10 && ids.size < retained(history.pages).length) {
    confirm('Delete ' + ids.size + ' pages from this editing session? You can restore them before closing the workspace.', 'Delete pages', apply);
  } else apply();
}

function previewPages(title, pages, start = 0) {
  if (job || !pages.length || !source.viewer) return;
  preview.open(title, start, async () => ({document:source.viewer.document}), pages);
}

function rowAction(action, id) {
  if (job) return;
  const ids = new Set([id]);
  switch (action) {
    case 'earlier': case 'later': mutate(() => moveStep(history.pages, ids, action === 'earlier' ? -1 : 1)); break;
    case 'delete': remove(ids); break;
    case 'rotate': mutate(() => rotatePages(history.pages, ids, 90)); break;
  }
}

function previewOriginal(id) {
  const order = retained(history.pages).map(page => ({sourceIndex:page.sourceIndex, rotation:finalRotation(page)}));
  const index = retained(history.pages).findIndex(page => page.id === id);
  previewPages(source.file.name, order, Math.max(0, index));
}

function clearOutputs() {
  for (const url of urls) URL.revokeObjectURL(url);
  urls.clear();
  $('files').replaceChildren();
  $('zip').replaceChildren();
}

function disposeViewer() {
  grid?.setDocument(null);
  source?.viewer?.dispose();
  if (source) source.viewer = null;
}

function resetSession() {
  controller?.abort();
  if ($('preview').open) $('preview').close();
  preview?.close();
  clearOutputs();
  disposeViewer();
  grid?.reset();
  source = history = anchor = controller = null;
  selection.clear();
  $('file').value = '';
  screen = 'landing';
  job = '';
  clearMessages();
  updateScreen();
}

async function inspect(file) {
  if (!file || job || !supported) return;
  const active = controller = new AbortController();
  job = 'inspect';
  clearMessages();
  write('status','Checking PDF structure on this device…');
  updateScreen();
  let unclaimed;
  try {
    loaded ??= await Promise.all([
      import('../split-pdf/processing.js' + version),
      import('../split-pdf/view.js' + version),
      import('./grid.js' + version),
    ]).then(([processing, view, layout]) => ({...processing,...view,...layout}))
      .catch(() => { throw new SplitError('startup', 'The PDF workspace could not load. Reload the page and try again.'); });
    const limits = matchMedia('(max-width: 767px), (pointer: coarse)').matches ? MOBILE_LIMIT : DESKTOP_LIMIT;
    unclaimed = await loaded.inspectSource(file, limits, active, mode);
    active.signal.throwIfAborted();
    source = {id:crypto.randomUUID(), file, workingFile:unclaimed.workingFile, security:unclaimed.security, pageCount:unclaimed.pageCount, geometry:unclaimed.geometry,
      review:unclaimed.review, viewer:unclaimed, limits};
    unclaimed = null;
    history = new History(createPages(source.id, source.geometry));
    grid ??= new loaded.OrganizerGrid($('grid'), {preview:previewOriginal, select:pick, action:rowAction, drop});
    preview ??= new loaded.Preview({dialog:$('preview'),heading:$('preview-title'),status:$('preview-status'),
      page:$('preview-page'),prev:$('prev'),next:$('next'),zoomIn:$('zoom-in'),zoomOut:$('zoom-out'),fit:$('fit'),paper:$('paper')});
    grid.setDocument(source.viewer.document);
    $('review').checked = false;
    $('format').value = 'one';
    $('rotate-target').value = 'selected';
    $('output-details').open = !matchMedia('(max-width: 840px)').matches;
    $('output-name').value = safeStem(file.name) + '-organized.pdf';
    write('filename', file.name);
    showSecurity($('security'), source, checked => { source.manualStamp = checked; });
    screen = 'workspace';
    clearMessages();
  } catch (error) {
    if (error?.name !== 'AbortError') showError(error);
    else if (controller === active) write('status', 'PDF selection cancelled. Select a PDF to try again.');
  } finally {
    unclaimed?.dispose();
    if (controller === active) {
      controller = null;
      job = '';
      refresh();
      if (screen === 'workspace') $('work-title').focus();
    }
  }
}

function downloadLink(blob, filename, label) {
  const href = URL.createObjectURL(blob);
  urls.add(href);
  return node('a',{className:'thx-btn thx-btn--primary', href, download:filename, textContent:label});
}

async function verify(session, blob, output, signal) {
  const document = await session.open(await loaded.readFile(blob, signal));
  if (document.numPages !== output.expectedPageCount) {
    throw new SplitError('verification', 'The output page count did not match the preview. No files were published.');
  }
  for (const [index, entry] of output.pages.entries()) {
    signal.throwIfAborted();
    const actual = loaded.pageGeometry(await session.step(document.getPage(index + 1)));
    const expected = source.geometry[entry.sourceIndex];
    if (actual.some((value, key) => Math.abs(value - (key === 4 ? entry.rotation : expected[key])) > .001)) {
      throw new SplitError('verification', 'An output page did not match the preview. No files were published.');
    }
  }
  await session.close(document);
}

function publish(plan, blobs) {
  const outputs = plan.outputs.map((output, i) => ({...output, blob:blobs[i]}));
  const bytes = outputs.reduce((sum, output) => sum + output.blob.size, 0);
  write('result-meta', outputs.length + ' verified PDF files · ' + formatBytes(bytes));
  $('files').replaceChildren(...outputs.map(output => {
    const item = node('li');
    const caption = node('div');
    caption.append(node('strong',{className:'sp-filename',textContent:output.filename}),
      node('p',{textContent:output.expectedPageCount + ' pages · ' + formatBytes(output.blob.size)}));
    const choices = node('div',{className:'sp-actions'});
    choices.append(button('Preview output', () => preview.open(output.filename, 0, signal =>
      loaded.openVerifiedPdf(output.blob, signal, output.expectedPageCount))), downloadLink(output.blob, output.filename, 'Download PDF'));
    item.append(caption, choices);
    return item;
  }));
  $('zip').hidden = outputs.length < 2;
  if (outputs.length > 1) $('zip').append(button('Prepare ZIP', event => zip(outputs, event.currentTarget)));
  screen = 'results';
}

async function zip(outputs, target) {
  if (job) return;
  const active = controller = new AbortController();
  const signal = AbortSignal.any([active.signal, AbortSignal.timeout(JOB_TIMEOUT)]);
  const cancel = button('Cancel ZIP', () => active.abort());
  job = 'zip';
  target.disabled = true;
  $('zip').append(cancel);
  clearMessages();
  write('status','Creating and verifying ZIP…');
  try {
    const blob = await loaded.createZip(outputs, source.limits.zipBytes, signal);
    cancel.remove();
    target.replaceWith(downloadLink(blob, safeFilename(safeStem($('output-name').value) + '.zip', 'zip'), 'Download ZIP'));
    write('status','ZIP verified and ready.');
  } catch (error) {
    if (controller === active) {
      if (error?.name === 'AbortError') write('status','ZIP creation cancelled.');
      else showError(error);
    }
  } finally {
    cancel.remove();
    if (controller === active) {
      job = '';
      controller = null;
      target.disabled = false;
    }
  }
}

async function save() {
  if (job || $('save').disabled) return;
  const plan = currentPlan();
  const active = controller = new AbortController();
  const signal = AbortSignal.any([active.signal, AbortSignal.timeout(JOB_TIMEOUT)]);
  clearOutputs();
  clearMessages();
  write('status','Preparing the PDF on this device…');
  job = 'save';
  refresh();
  let verification;
  try {
    const issue = permissionIssue(source.security, mode);
    if (issue) throw new SplitError('permissions', issue);
    if (!await acknowledgeDocuments([source], signal)) throw new DOMException('Review cancelled.', 'AbortError');
    const bytes = await loaded.readFile(source.workingFile, signal);
    const blobs = await loaded.operateWorker({
      bytes, sourceId:source.id, count:source.pageCount, plan, byteLimit:source.limits.outputBytes,
    }, signal, [bytes.buffer], new URL('./worker.js' + version, import.meta.url), ({index}) => {
      write('status','Writing PDF ' + (index + 1) + ' of ' + plan.outputs.length + '…');
    });
    if (blobs.length !== plan.outputs.length) throw new SplitError('verification','The PDF output was incomplete.');
    verification = loaded.createSession(signal);
    for (const [index, blob] of blobs.entries()) {
      write('status','Verifying PDF ' + (index + 1) + ' of ' + blobs.length + '…');
      await verify(verification, blob, plan.outputs[index], signal);
    }
    signal.throwIfAborted();
    publish(plan, blobs);
    clearMessages();
  } catch (error) {
    if (controller !== active) return;
    if (error?.name === 'AbortError') write('status','Processing cancelled. Your edits are ready when you are.');
    else if (error?.name === 'TimeoutError') showError(new SplitError('timeout','The PDF job timed out. Try a smaller selection.'));
    else showError(error);
  } finally {
    verification?.dispose();
    if (controller === active) {
      job = '';
      controller = null;
      refresh();
      if (screen === 'results') $('results-title').focus();
    }
  }
}

$('pick').onclick = () => $('file').click();
$('file').onchange = event => { void inspect(event.target.files[0]); event.target.value = ''; };
for (const type of ['dragenter','dragover','dragleave','drop']) {
  $('drop').addEventListener(type, event => {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    $('drop').classList.toggle('is-dragging', type === 'dragenter' || type === 'dragover');
    if (type === 'drop') {
      if (event.dataTransfer.files.length !== 1) showError(new SplitError('count','Select one PDF at a time.'));
      else void inspect(event.dataTransfer.files[0]);
    }
  });
}

$('mode').onchange = event => { if (MODES.includes(event.target.value)) mode = event.target.value; clearMessages(); refresh(); };
$('size').onchange = event => { $('grid').dataset.size = event.target.value; grid.refresh(); };
for (const id of ['format','output-name','review','rotate-target']) $(id).addEventListener('input', refresh);
for (const control of buttons('[data-select]')) control.onclick = () => {
  selection = selectPages(history.pages, selection, control.dataset.select);
  anchor = null;
  refresh();
};
for (const control of buttons('[data-rotation]')) control.onclick = () => {
  const target = selectionFor($('rotate-target').value);
  mutate(() => rotatePages(history.pages, target, control.dataset.rotation === 'reset' ? null : Number(control.dataset.rotation)));
};
$('range').onsubmit = event => {
  event.preventDefault();
  const {from,to} = event.currentTarget.elements;
  const range = selectionRange(history.pages, from.value, to.value);
  if (!range) { showError(new SplitError('range','Enter a valid range of current retained positions.')); return; }
  const ids = selectPages(history.pages, selection, 'range', range);
  if (event.submitter?.value === 'delete') remove(ids);
  else { clearMessages(); selection = ids; anchor = null; refresh(); }
};
$('position').onsubmit = event => {
  event.preventDefault();
  const position = positiveInteger(event.currentTarget.elements.position.value);
  const max = retained(history.pages).length - selection.size + 1;
  if (!position || position > max) { showError(new SplitError('position','Enter a final starting position from 1 to ' + max + '.')); return; }
  mutate(() => movePages(history.pages, selection, position - 1));
};
const operations = {
  preview: () => previewOriginal(),
  'preview-plan': () => previewPages('Planned output', currentPlan().outputs.flatMap(output => output.pages)),
  reset: () => confirm('Reset the page order, restore deleted pages and clear rotation adjustments?', 'Reset document',
    () => mutate(() => createPages(source.id, source.geometry))),
  another: () => confirm('Clear the current document and its session edits?', 'Start another PDF', () => { resetSession(); $('pick').focus(); }),
  continue: () => { clearOutputs(); screen = 'workspace'; clearMessages(); refresh(); $('work-title').focus(); },
  undo: () => { clearMessages(); history.undo(); refresh(); },
  redo: () => { clearMessages(); history.redo(); refresh(); },
  earlier: () => mutate(() => moveStep(history.pages, selection, -1)),
  later: () => mutate(() => moveStep(history.pages, selection, 1)),
  first: () => mutate(() => movePages(history.pages, selection, 0)),
  last: () => mutate(() => movePages(history.pages, selection, retained(history.pages).length - selection.size)),
  reverse: () => mutate(() => reorder(history.pages, false)),
  original: () => mutate(() => reorder(history.pages, true)),
  'delete-selected': () => remove(selection),
  'restore-all': () => mutate(() => setDeleted(history.pages, new Set(history.pages.map(page => page.id)), false)),
  'reset-rotations': () => mutate(() => rotatePages(history.pages, selectionFor('all'), null)),
};
for (const control of buttons('[data-action]')) control.onclick = () => { if (!job) operations[control.dataset.action]?.(); };
document.addEventListener('keydown', event => {
  if (screen !== 'workspace' || job || document.querySelector('dialog[open]') ||
      event.target.closest('input,textarea,select') || !(event.ctrlKey || event.metaKey) || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key !== 'z' && key !== 'y') return;
  event.preventDefault();
  operations[key === 'y' || event.shiftKey ? 'redo' : 'undo']();
});
$('save').onclick = () => void save();
$('cancel').onclick = () => controller?.abort();
window.addEventListener('pagehide', resetSession);
if (!supported) showError(new SplitError('browser','Local PDF editing needs a recent browser over HTTPS.'));
updateScreen();
