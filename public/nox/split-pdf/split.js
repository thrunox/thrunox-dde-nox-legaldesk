import { acknowledgeDocuments, showSecurity } from '../pdf-security/dialog.js';
import { permissionIssue } from '../pdf-security/permissions.js';
import { createSplitPlan, MAX_OUTPUTS, pageIndex, parseRange, pageList, safeFilename, safeStem, SplitError } from './plan.js';
import { DESKTOP_LIMIT, MOBILE_LIMIT, JOB_TIMEOUT, documentFeatureWarning, formatBytes } from './limits.js';

const $ = id => document.getElementById('sp-' + id);
const main = $('main');
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const command = (label, props = {}) => el('button', {type: 'button', textContent: label, className: 'thx-btn thx-btn--secondary', ...props});
const compact = matchMedia('(max-width: 767px), (pointer: coarse)');
const currentLimits = () => compact.matches ? MOBILE_LIMIT : DESKTOP_LIMIT;
const notes = {
  visual: 'Add a split boundary after any page except the last.',
  'custom-ranges': 'Each range becomes its own PDF. Use Move up or Move down to change the output order.',
  'fixed-count': 'The last output keeps any remaining pages.',
  extract: 'Select pages in the grid. Outputs keep the original page order.',
  'every-page': 'Every source page becomes a separate PDF.',
  'odd-even': 'Page positions start at one, regardless of the numbers printed on the PDF.',
};

let state = 'empty';
let feature, pageGrid, preview, source, settings, plan, summary;
let job, reopen, zipJob, archiveUrl, outputs, renameId, approve;
let edited = false;
let undo = [], redo = [];
const urls = new Set();

function initializeSettings() {
  edited = false;
  undo = [];
  redo = [];
  settings = {
    mode: 'visual', boundaries: new Set(), ranges: [{id: 'range-1', from: '1', to: String(Math.min(3, source.pageCount)), name: ''}],
    nextRange: 2, fixedSize: '5', selection: new Set(), individual: false, parity: 'both',
    prefix: '', naming: 'sequence', outputNames: Object.create(null), allowOverlap: false, review: false,
  };
  $('prefix').value = '';
  $('prefix').placeholder = safeStem(source.file.name) || 'Original filename';
  $('mode').value = settings.mode;
  $('fixed').value = settings.fixedSize;
  $('extract-format').value = 'combined';
  $('parity').value = 'both';
  $('naming-format').value = settings.naming;
  $('overlap-consent').checked = $('review-consent').checked = false;
  $('mode-settings').open = true;
  $('naming').open = $('output-details').open = false;
  $('jump-value').value = '';
  renderRanges();
}

function limitsText() {
  $('limits').textContent = 'One PDF · Up to ' + formatBytes(currentLimits().sourceBytes) + ' · 300 pages';
}

function setState(next) {
  state = next;
  main.dataset.state = state;
  const busy = state === 'validating' || state === 'processing';
  $('landing').hidden = Boolean(source);
  $('workspace').hidden = !source || state === 'success';
  $('results').hidden = state !== 'success';
  $('processing').hidden = state !== 'processing';
  $('pick').disabled = busy || !browserSupported;
  $('fields').setAttribute('aria-busy', String(busy));
  $('fields').disabled = busy;
  document.querySelectorAll('[data-lock]').forEach(button => { button.disabled = busy; });
  if (source) renderPlan();
}

function describe(message = '', error = false, focus = false) {
  $('error').textContent = error ? message : '';
  $('status').textContent = error ? '' : message;
  if (error && focus) $('error').focus();
}

function setSourceLabels() {
  $('source-name').textContent = source.file.name;
  $('source-meta').textContent = source.pageCount + (source.pageCount === 1 ? ' page' : ' pages') + ' · ' + formatBytes(source.file.size);
}

function requireChange(title, note, label, callback) {
  if (!edited && state !== 'success') {
    callback();
    return;
  }
  $('confirm-title').textContent = title;
  $('confirm-note').textContent = note;
  $('confirm-action').textContent = label;
  approve = callback;
  $('confirm').showModal();
}

$('confirm-action').addEventListener('click', event => {
  event.preventDefault();
  const callback = approve;
  approve = undefined;
  $('confirm').close();
  callback?.();
});
$('confirm').addEventListener('close', () => { approve = undefined; });

function disconnectViewer() {
  reopen?.abort();
  reopen = null;
  pageGrid?.setDocument(null);
  source?.viewer?.dispose();
  if (source) source.viewer = null;
}

function releaseOutputs() {
  zipJob?.abort();
  zipJob = null;
  for (const url of urls) URL.revokeObjectURL(url);
  urls.clear();
  archiveUrl = null;
  outputs = null;
  renderArchive();
  $('output-list').replaceChildren();
}

function clearWorkspace(focus = true) {
  job?.abort();
  job = null;
  if ($('preview').open) $('preview').close();
  preview?.close();
  releaseOutputs();
  disconnectViewer();
  pageGrid?.mount(0);
  source = settings = plan = summary = null;
  edited = false;
  $('file').value = '';
  describe();
  setState('empty');
  if (focus) $('pick').focus();
}

function newJob() {
  job = new AbortController();
  return job;
}

async function loadFeature() {
  // Carry the entry script version through to the lazily loaded PDF modules.
  const version = new URL(import.meta.url).search;
  try {
    const [processing, view] = await Promise.all([
      import('./processing.js' + version),
      import('./view.js' + version),
    ]);
    return {...processing, ...view};
  } catch {
    throw new SplitError('startup', 'The PDF workspace could not load. Reload this page and try again.');
  }
}

async function readFiles(files) {
  if (state === 'validating' || state === 'processing') return;
  if (files.length !== 1) {
    describe('Select exactly one source PDF.', true, true);
    return;
  }
  const controller = newJob();
  const file = files[0];
  const limits = currentLimits();
  describe('Checking your PDF on this device…');
  setState('validating');
  let viewer;
  try {
    feature ??= await loadFeature();
    controller.signal.throwIfAborted();
    viewer = await feature.inspectSource(file, limits, controller, 'split');
    if (job !== controller) return;
    releaseOutputs();
    disconnectViewer();
    source = {id: crypto.randomUUID(), file, workingFile: viewer.workingFile, security: viewer.security, pageCount: viewer.pageCount, geometry: viewer.geometry, review: viewer.review, limits, viewer};
    viewer = null;
    pageGrid ??= new feature.PageGrid($('grid'), {cut: toggleCut, pick: toggleSelection, preview: previewSource});
    preview ??= new feature.Preview({
      dialog: $('preview'), heading: $('preview-title'), page: $('preview-page'), status: $('preview-status'),
      paper: $('preview-paper'), next: $('next'), prev: $('prev'), zoomIn: $('zoom-in'), zoomOut: $('zoom-out'), fit: $('fit'),
    });
    pageGrid.mount(source.pageCount);
    pageGrid.setDocument(source.viewer.document);
    initializeSettings();
    setSourceLabels();
    showSecurity($('security'), source, checked => { source.manualStamp = checked; });
    setState('ready');
    describe();
    $('workspace-title').focus();
  } catch (error) {
    if (job !== controller) return;
    const cancelled = error.name === 'AbortError';
    setState(cancelled ? 'cancelled' : 'error');
    if (!cancelled) describe(error instanceof SplitError ? error.message : 'This PDF could not be opened by the local workspace.', true, true);
  } finally {
    viewer?.dispose();
    if (job === controller) job = null;
  }
}

function restoreViewer() {
  if (!source || source.viewer || reopen) return;
  const original = source;
  const controller = new AbortController();
  reopen = controller;
  void feature.openVerifiedPdf(original.workingFile, controller.signal, original.pageCount).then(viewer => {
    if (source !== original || reopen !== controller) {
      viewer.dispose();
      return;
    }
    original.viewer = viewer;
    pageGrid.setDocument(viewer.document);
  }).catch(() => {
    if (reopen === controller) $('page-status').textContent = 'Thumbnails could not be restored. Full page preview is still available.';
  }).finally(() => {
    if (reopen === controller) reopen = null;
  });
}

function previewSource(index = 0, output = null) {
  if (!source || ['processing', 'validating'].includes(state)) return;
  const {file, workingFile, viewer, pageCount} = source;
  const openDocument = async signal => viewer ? {document: viewer.document} : feature.openVerifiedPdf(workingFile, signal, pageCount);
  preview.open(output?.filename ?? file.name, index, openDocument, output?.sourcePageIndices);
}

function announcePages(message) {
  $('page-status').textContent = message;
}

function changed(message) {
  edited = true;
  if (state === 'error' || state === 'cancelled') {
    describe();
    setState('ready');
  } else renderPlan();
  if (message) announcePages(message);
}

function setCuts(cuts, record = true) {
  if (record) {
    undo.push(settings.boundaries);
    if (undo.length > 300) undo.shift();
    redo = [];
  }
  settings.boundaries = cuts;
  changed(cuts.size + (cuts.size === 1 ? ' split boundary.' : ' split boundaries.'));
}

function toggleCut(index) {
  const boundaries = new Set(settings.boundaries);
  if (boundaries.has(index)) boundaries.delete(index);
  else boundaries.add(index);
  setCuts(boundaries);
}

function setSelection(selection) {
  settings.selection = selection;
  changed(selection.size + (selection.size === 1 ? ' page selected.' : ' pages selected.'));
}

function toggleSelection(index) {
  const selection = new Set(settings.selection);
  if (selection.has(index)) selection.delete(index);
  else selection.add(index);
  setSelection(selection);
}

function renderRanges(focusId, action) {
  const items = settings.ranges.map((range, position) => {
    const number = position + 1;
    const group = el('div', {className: 'sp-range'});
    group.dataset.id = range.id;
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Range ' + number);
    const legend = el('strong', {textContent: 'Range ' + number});
    const fields = el('div', {className: 'sp-range-fields'});
    for (const [key, title] of [['from', 'From'], ['to', 'To'], ['name', 'Output name']]) {
      const label = el('label', {textContent: title});
      const input = el('input', {value: range[key], autocomplete: 'off', spellcheck: false});
      input.setAttribute('aria-label', title + ', range ' + number);
      input.inputMode = key === 'name' ? 'text' : 'numeric';
      input.maxLength = key === 'name' ? 140 : 8;
      input.dataset.rangeField = key;
      input.addEventListener('input', () => {
        range[key] = input.value;
        if (key !== 'name') settings.allowOverlap = false;
        changed();
      });
      label.append(input);
      (key === 'name' ? group : fields).append(label);
    }
    const actions = el('div', {className: 'sp-actions'});
    for (const [step, label, text] of [[-1, 'Move up', '↑'], [1, 'Move down', '↓'], [0, 'Remove', 'Remove']]) {
      const button = command(text);
      button.dataset.step = step;
      button.disabled = step === -1 && position === 0 || step === 1 && position === settings.ranges.length - 1;
      button.setAttribute('aria-label', label + ' range ' + number);
      button.onclick = () => {
        const [item] = settings.ranges.splice(position, 1);
        if (step) settings.ranges.splice(position + step, 0, item);
        else settings.allowOverlap = false;
        const target = step ? item : settings.ranges[Math.min(position, settings.ranges.length - 1)];
        renderRanges(target?.id, step);
        changed(step ? 'Range moved to position ' + (number + step) + '.' : 'Range ' + number + ' removed.');
      };
      actions.append(button);
    }
    group.prepend(legend, fields);
    group.append(actions);
    return group;
  });
  $('ranges').replaceChildren(...items);
  const target = items.find(item => item.dataset.id === focusId);
  if (focusId !== undefined || action !== undefined) {
    (target?.querySelector('button[data-step="' + action + '"]:enabled') || target?.querySelector('input') || $('add-range')).focus();
  }
}

function renderOutputPlan() {
  const host = $('output-plan');
  if (!$('output-details').open || !plan?.outputs.length) {
    host.replaceChildren();
    return;
  }
  const focusedId = document.activeElement?.dataset.outputId;
  host.replaceChildren(...plan.outputs.map(output => {
    const row = el('li');
    const detail = el('div');
    detail.append(el('strong', {textContent: output.filename}),
      el('small', {textContent: 'Pages ' + pageList(output.sourcePageIndices)}));
    const rename = command('Rename');
    rename.dataset.outputId = output.id;
    rename.setAttribute('aria-label', 'Rename ' + output.filename);
    rename.disabled = state === 'processing' || state === 'validating';
    rename.onclick = () => {
      renameId = output.id;
      $('rename-form').elements.filename.value = safeStem(output.filename);
      $('rename-dialog').showModal();
    };
    const actions = el('div', {className: 'sp-actions'});
    const preview = command('Preview');
    preview.setAttribute('aria-label', 'Preview planned ' + output.filename);
    preview.disabled = rename.disabled;
    preview.onclick = () => previewSource(0, output);
    actions.append(preview, rename);
    row.append(detail, actions);
    return row;
  }));
  if (focusedId) {
    [...host.querySelectorAll('button')].find(button => button.dataset.outputId === focusedId)?.focus({preventScroll: true});
  }
}

function renderPlan() {
  let advice = '';
  plan = summary = null;
  try {
    ({plan, summary} = createSplitPlan({...source, name: source.file.name}, settings.mode, {...settings, names: settings.outputNames[settings.mode]}));
  } catch (error) { advice = error.message; }
  const busy = state === 'processing' || state === 'validating';
  const visual = settings.mode === 'visual';
  const extract = settings.mode === 'extract';
  $('page-help').textContent = notes[settings.mode];
  $('mode-help').textContent = notes[settings.mode];
  $('mode-settings').hidden = visual || settings.mode === 'every-page';
  for (const panel of document.querySelectorAll('[data-settings]')) panel.hidden = panel.dataset.settings !== settings.mode;
  $('visual-actions').hidden = !visual;
  $('extract-actions').hidden = !extract;
  $('reset').hidden = !visual && !extract;
  $('undo').disabled = busy || !undo.length;
  $('redo').disabled = busy || !redo.length;
  $('reset').disabled = busy || !(visual ? settings.boundaries.size : settings.selection.size);
  $('add-range').disabled = settings.ranges.length >= MAX_OUTPUTS;
  for (const row of $('ranges').children) {
    const range = settings.ranges.find(range => range.id === row.dataset.id);
    const invalid = !parseRange(range.from, range.to, source.pageCount);
    row.classList.toggle('is-invalid', invalid);
    row.querySelectorAll('input[inputmode="numeric"]').forEach(input => input.setAttribute('aria-invalid', String(invalid)));
  }
  $('fixed').setAttribute('aria-invalid', String(settings.mode === 'fixed-count' && !plan));
  $('remainder').textContent = plan && settings.mode === 'fixed-count'
    ? 'Remainder pages in the final file: ' + (source.pageCount % Number(settings.fixedSize)) + '.' : '';
  $('count').textContent = summary?.files ?? 0;
  $('included').textContent = summary?.included ?? '—';
  $('excluded').textContent = summary?.excluded ?? '—';
  $('omitted').textContent = summary?.excluded ? 'Omitted pages: ' + pageList(summary.omitted) + '.' : '';
  $('review').hidden = !source.review;
  $('review-note').textContent = source.review ? documentFeatureWarning : '';
  $('overlap').hidden = !summary?.duplicates;
  $('overlap-consent').checked = settings.allowOverlap;
  $('overlap-note').textContent = summary?.duplicates
    ? 'Ranges repeat ' + summary.duplicates + (summary.duplicates === 1 ? ' page placement.' : ' page placements.') : '';
  $('plan-note').textContent = advice || (summary?.duplicates ? summary.generated + ' total generated pages with duplicates.' : '');
  $('submit-count').textContent = (summary?.files ?? 0) + (summary?.files === 1 ? ' PDF file' : ' PDF files');
  $('split').disabled = busy || !plan || Boolean(summary?.duplicates && !plan.allowOverlap) || source.review && !settings.review;
  $('output-details').hidden = !plan;
  $('jump-value').disabled = $('size').disabled = busy;
  $('jump').querySelector('button').disabled = busy;
  renderOutputPlan();
  pageGrid.update({...settings, outputs: plan?.outputs ?? [], busy});
}

function progress(message, count, total) {
  $('progress-text').textContent = message;
  if (total) {
    $('progress').max = total;
    $('progress').value = count;
  } else $('progress').removeAttribute('value');
}

async function process() {
  if ($('split').disabled || !plan) return;
  const controller = newJob();
  const activePlan = plan;
  const statistics = summary;
  const timeout = setTimeout(() => controller.abort(new SplitError('timeout', 'The split took too long. Try fewer or smaller outputs.')), JOB_TIMEOUT);
  describe();
  disconnectViewer();
  progress('Preparing your document…');
  setState('processing');
  $('cancel').focus();
  try {
    const issue = permissionIssue(source.security, 'split');
    if (issue) throw new SplitError('permissions', issue);
    if (!await acknowledgeDocuments([source], controller.signal)) throw new DOMException('Review cancelled.', 'AbortError');
    const result = await feature.generateSplit(source, activePlan, source.limits, controller.signal, progress);
    if (job !== controller) return;
    outputs = result.results;
    $('result-source').textContent = source.file.name;
    $('result-summary').textContent = statistics.files + (statistics.files === 1 ? ' PDF · ' : ' PDFs · ') +
      statistics.included + ' included source pages · ' + formatBytes(result.totalSize) +
      (statistics.duplicates ? ' · ' + statistics.generated + ' generated pages' : '');
    $('zip-name').value = (safeStem(settings.prefix) || safeStem(source.file.name) || 'Document') + '-Split';
    $('zip-status').textContent = '';
    $('zip').hidden = outputs.length < 2;
    renderArchive();
    renderResults();
    setState('success');
    $('results-title').focus();
  } catch (error) {
    if (job !== controller) return;
    const cancelled = error.name === 'AbortError';
    setState(cancelled ? 'cancelled' : 'error');
    describe(cancelled ? 'Processing cancelled. Your source and split settings are still here.' :
      error instanceof SplitError ? error.message : 'The split could not be completed.', !cancelled, !cancelled);
    if (cancelled) $('split').focus();
    restoreViewer();
  } finally {
    clearTimeout(timeout);
    if (job === controller) job = null;
  }
}

function downloadLink(blob, name, text) {
  const url = URL.createObjectURL(blob);
  urls.add(url);
  const link = el('a', {href: url, download: name, textContent: text, className: 'thx-btn thx-btn--navy'});
  link.setAttribute('aria-label', 'Download ' + name);
  return link;
}

function renderResults() {
  $('output-list').replaceChildren(...outputs.map(({filename, sourcePageIndices, blob}) => {
    const item = el('li');
    const detail = el('div');
    detail.append(el('strong', {textContent: filename, className: 'sp-filename'}),
      el('p', {textContent: sourcePageIndices.length + (sourcePageIndices.length === 1 ? ' page' : ' pages') + ' · ' + formatBytes(blob.size)}),
      el('p', {textContent: 'Original pages: ' + pageList(sourcePageIndices)}));
    const actions = el('div', {className: 'sp-actions'});
    const open = command('Preview');
    open.setAttribute('aria-label', 'Preview ' + filename);
    open.onclick = () => preview.open(filename, 0, signal => feature.openVerifiedPdf(blob, signal, sourcePageIndices.length));
    actions.append(open, downloadLink(blob, filename, 'Download PDF'));
    item.append(detail, actions);
    return item;
  }));
}

function renderArchive() {
  $('build-zip').hidden = Boolean(archiveUrl || zipJob);
  $('cancel-zip').hidden = !zipJob;
  $('download-zip').hidden = !archiveUrl;
  if (archiveUrl) {
    $('download-zip').href = archiveUrl;
    $('download-zip').download = safeFilename($('zip-name').value, 'zip', 'Split-PDFs');
  } else $('download-zip').removeAttribute('href');
}

async function prepareZip() {
  if (zipJob || archiveUrl || !outputs || outputs.length < 2) return;
  const controller = new AbortController();
  zipJob = controller;
  $('zip-status').textContent = 'Preparing and verifying the ZIP archive…';
  renderArchive();
  $('cancel-zip').focus();
  const timeout = setTimeout(() => controller.abort(new SplitError('timeout', 'ZIP preparation timed out. Download the PDFs individually.')), JOB_TIMEOUT);
  try {
    const archive = await feature.createZip(outputs, source.limits.zipBytes, controller.signal);
    if (zipJob !== controller) return;
    archiveUrl = URL.createObjectURL(archive);
    urls.add(archiveUrl);
    $('zip-status').textContent = 'ZIP ready · ' + formatBytes(archive.size);
  } catch (error) {
    if (zipJob !== controller) return;
    $('zip-status').textContent = error.name === 'AbortError' ? 'ZIP preparation cancelled.' :
      error instanceof SplitError ? error.message : 'The ZIP could not be prepared. Download the PDFs individually.';
  } finally {
    clearTimeout(timeout);
    if (zipJob === controller) {
      zipJob = null;
      renderArchive();
      $(archiveUrl ? 'download-zip' : 'build-zip').focus();
    }
  }
}

const browserSupported = Boolean(window.Worker && crypto.randomUUID && window.IntersectionObserver &&
  window.ResizeObserver && AbortSignal.any && Promise.withResolvers && $('confirm').showModal);
$('pick').disabled = !browserSupported;
$('local-claim').hidden = !browserSupported;
if (!browserSupported) describe('This browser cannot run the local PDF workspace. Use an up-to-date browser over HTTPS.', true);
limitsText();
compact.addEventListener('change', limitsText);
for (const input of document.querySelectorAll('input:not([type="file"], [type="checkbox"])')) {
  input.autocomplete = 'off';
  input.spellcheck = false;
}
$('pick').onclick = () => $('file').click();
$('replace').onclick = () => requireChange('Replace this PDF?', 'Your current split settings will be cleared when a new PDF opens.', 'Choose another PDF', () => $('file').click());
$('clear').onclick = () => requireChange('Clear this workspace?', 'The source and split settings will be removed from this workspace.', 'Clear workspace', clearWorkspace);
$('another').onclick = () => requireChange('Split another PDF?', 'Download any files you need before clearing this result.', 'Clear workspace', clearWorkspace);
$('file').onchange = () => {
  const files = [...$('file').files];
  $('file').value = '';
  if (files.length) void readFiles(files);
};
for (const type of ['dragenter', 'dragover', 'dragleave', 'drop']) {
  $('drop').addEventListener(type, event => {
    if (!browserSupported || !event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    const drop = $('drop');
    if (type === 'dragleave' && drop.contains(event.relatedTarget)) return;
    drop.classList.toggle('is-dragging', type === 'dragenter' || type === 'dragover');
    if (type === 'drop') void readFiles([...event.dataTransfer.files]);
  });
}
$('mode').onchange = () => { settings.mode = $('mode').value; changed(); };
$('source-preview').onclick = () => previewSource();
$('size').onchange = () => { $('grid').dataset.size = $('size').value; pageGrid.refresh(); };
$('jump').onsubmit = event => {
  event.preventDefault();
  const index = pageIndex($('jump-value').value, source.pageCount);
  if (index === null) {
    $('jump-value').setCustomValidity('Enter a page from 1 to ' + source.pageCount + '.');
    $('jump-value').reportValidity();
  } else pageGrid.jump(index);
};
$('jump-value').oninput = () => $('jump-value').setCustomValidity('');
$('undo').onclick = () => { redo.push(settings.boundaries); setCuts(undo.pop(), false); };
$('redo').onclick = () => { undo.push(settings.boundaries); setCuts(redo.pop(), false); };
$('reset').onclick = () => settings.mode === 'visual' ? setCuts(new Set()) : setSelection(new Set());
$('add-range').onclick = () => {
  const id = 'range-' + settings.nextRange++;
  settings.ranges.push({id, from: '', to: '', name: ''});
  renderRanges(id);
  changed();
};
for (const button of document.querySelectorAll('[data-pick-pages]')) {
  button.onclick = () => {
    const choice = button.dataset.pickPages;
    const indices = Array.from({length: source.pageCount}, (_, index) => index);
    setSelection(new Set(indices.filter(index => choice === 'all' || choice === 'invert' && !settings.selection.has(index) ||
      choice === 'odd' && index % 2 === 0 || choice === 'even' && index % 2 === 1)));
  };
}
$('select-range').onclick = () => {
  $('range-form').reset();
  $('range-error').textContent = '';
  $('range-dialog').showModal();
};
$('range-form').onsubmit = event => {
  event.preventDefault();
  const fields = event.currentTarget.elements;
  const selection = parseRange(fields.from.value, fields.to.value, source.pageCount);
  if (!selection) {
    $('range-error').textContent = 'Use whole page numbers from 1 to ' + source.pageCount + ', with From no greater than To.';
    return;
  }
  setSelection(new Set([...settings.selection, ...selection]));
  $('range-dialog').close();
};
$('range-cancel').onclick = () => $('range-dialog').close();
$('rename-form').onsubmit = event => {
  event.preventDefault();
  const value = event.currentTarget.elements.filename.value;
  const item = settings.ranges.find(range => range.id === renameId);
  if (item) {
    item.name = value;
    renderRanges();
  } else {
    const names = settings.outputNames[settings.mode] ??= Object.create(null);
    names[renameId] = value;
  }
  $('rename-dialog').close();
  changed();
};
$('rename-cancel').onclick = () => $('rename-dialog').close();
for (const [input, property, value] of [
  ['fixed', 'fixedSize'], ['prefix', 'prefix'], ['naming-format', 'naming'], ['parity', 'parity'],
  ['extract-format', 'individual', element => element.value === 'individual'],
  ['review-consent', 'review', element => element.checked],
  ['overlap-consent', 'allowOverlap', element => element.checked],
]) {
  $(input).oninput = () => { settings[property] = value ? value($(input)) : $(input).value; changed(); };
}
$('output-details').ontoggle = renderOutputPlan;
$('split').onclick = process;
$('cancel').onclick = () => job?.abort();
$('modify').onclick = () => {
  releaseOutputs();
  setState('ready');
  restoreViewer();
  $('workspace-title').focus();
};
$('zip-name').oninput = renderArchive;
$('build-zip').onclick = prepareZip;
$('cancel-zip').onclick = () => zipJob?.abort();
window.addEventListener('pagehide', () => clearWorkspace(false));
