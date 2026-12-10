import { inspectFile, classifyPreview } from './pdf-security/inspection.js';
import { acknowledgeDocuments, showSecurity } from './pdf-security/dialog.js';
import { permissionIssue } from './pdf-security/permissions.js';
import { SplitError } from './split-pdf/plan.js';
import { openVerifiedPdf } from './split-pdf/processing.js';
import { MOBILE_BREAKPOINT, MOBILE_LIMITS, DESKTOP_LIMITS, loadLocalPdf } from './pdf-local.js';

const isMobile = matchMedia(MOBILE_BREAKPOINT);
const isDesktop = matchMedia('(min-width: 1024px)');
const el = id => document.getElementById('noxMobile' + id);
const getLimits = () => isMobile.matches ? MOBILE_LIMITS : DESKTOP_LIMITS;
const workspace = document.querySelector('.noxm');
const screens = [...workspace.querySelectorAll('[data-nox-screen]')];
const steps = [...workspace.querySelectorAll('.noxm-steps li')];
const groups = [...workspace.querySelectorAll('[data-nox-group]')];
const categories = [...workspace.querySelectorAll('[data-nox-category]')];

const files = [];
const mergeReady = () => files.length >= 2 && files.every(item => item.workingFile && !permissionIssue(item.security, 'merge'));
let category = 'All';
let busy = '';
let outputUrl;
let drag;

function route(focus = false) {
  const hash = location.hash;
  if (hash === '#tool-rearrange') {
    location.replace('/nox/organize/?mode=rearrange');
    return;
  }
  if (hash === '#tool-split') {
    location.replace('/nox/split-pdf/');
    return;
  }
  const routes = {'#nox-tools': 'toolkit', '#tool-merge': 'merge', '#document-ready': 'ready'};
  let active = routes[hash] ?? (hash.startsWith('#tool-') ? 'toolkit' : 'home');
  if (active === 'ready' && !outputUrl) {
    history.replaceState(null, '', '#tool-merge');
    active = 'merge';
  }
  const home = active === 'home';
  const desktop = home && isDesktop.matches;
  const execute = home && (hash === '#execute' || hash === '#services');
  const current = screens.find(screen => screen.dataset.noxScreen === active);
  const overview = el('Overview');
  const destination = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
  const details = document.getElementById('nox-details');
  if (desktop && destination === faq) {
    if (faq.parentNode !== desktopFaqContent) desktopFaqContent.append(faq);
  } else if (faq.parentNode === desktopFaqContent) faqOrigin.insertBefore(faq, faqNext);
  const showDetails = desktop && destination && details.contains(destination);
  const heroMode = desktop && execute ? (hash === '#services' ? 'explore' : 'workflow') : 'home';
  const showOverview = home && !desktop && destination && overview.contains(destination);
  if (showOverview) overview.open = true;
  screens.forEach(screen => { screen.hidden = screen !== current; });
  details.hidden = !showDetails;
  document.getElementById('noxDesktopHero').hidden = Boolean(showDetails);
  workspace.dispatchEvent(new CustomEvent('nox:hero-route', {detail: {mode: heroMode, focus: focus && heroMode !== 'home'}}));

  el('Menu').hidden = !home;
  el('Back').hidden = home;
  el('Back').href = {toolkit: '#home', merge: '#nox-tools', ready: '#tool-merge'}[active] || '#home';
  el('Account').hidden = !home;
  el('Help').hidden = home;
  el('Title').innerHTML = active === 'merge' ? 'Merge PDF' : 'NOX <b>LegalDesk</b>';
  el('Subtitle').textContent = home ? 'Digital Document Execution' : 'PDF & Legal Toolkit';

  workspace.querySelectorAll('[data-nox-tab]').forEach(link => {
    const selected = home ? (execute ? 'execute' : 'home') : 'toolkit';
    if (link.dataset.noxTab === selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  if (showOverview || showDetails) {
    if (focus && destination === faq) faq.focus({preventScroll: true});
    destination.scrollIntoView({block: 'start'});
  }
  else if (desktop && execute) return;
  else if (focus || execute) {
    const target = execute
      ? el('Services')
      : ([...current.querySelectorAll('h1')].find(h => h.offsetParent !== null) || current.querySelector('h1'));
    target?.focus({preventScroll: true});
    if (execute) target?.scrollIntoView({block: 'start'});
    else window.scrollTo(0, 0);
  }
}

workspace.addEventListener('nox:hero-home', () => {
  if (isDesktop.matches && ['#execute', '#services'].includes(location.hash)) {
    history.replaceState(history.state, '', '#home');
    route();
  }
});

const menu = el('MenuDialog');
const faqDialog = el('FaqDialog');
const faq = document.getElementById('faq');
const desktopFaqContent = document.getElementById('noxDesktopFaqContent');
const faqOrigin = faq.parentNode;
const faqNext = faq.nextSibling;

function syncFaq() {
  const show = !isDesktop.matches && location.hash === '#faq';
  if (show && !faqDialog.open) {
    menu.close();
    el('FaqContent').append(faq);
    faqDialog.showModal();
    faqDialog.scrollTop = 0;
  } else if (!show && faqDialog.open) {
    faqDialog.close();
    faqOrigin.insertBefore(faq, faqNext);
  }
  return show;
}

function closeFaq() {
  if (history.state?.noxFaq) history.back();
  else {
    history.replaceState(history.state, '', '#home');
    syncFaq();
  }
}

window.addEventListener('hashchange', () => {
  const leavingFaq = faqDialog.open;
  if (!syncFaq()) route(!leavingFaq);
});
isDesktop.addEventListener('change', () => {
  if (!syncFaq() && document.getElementById('noxDesktopHero').dataset.heroMode === 'home') route();
});
isMobile.addEventListener('change', updateLimits);
workspace.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link !== el('FaqLink') && link.hash === location.hash) {
    event.preventDefault();
    route(true);
  }
});

el('Menu').addEventListener('click', () => menu.showModal());
el('FaqLink').addEventListener('click', event => {
  event.preventDefault();
  history.pushState({noxFaq: true}, '', '#faq');
  syncFaq();
});
menu.addEventListener('click', event => {
  if (event.target === menu || event.target.closest('a')) menu.close();
});
el('FaqBack').addEventListener('click', closeFaq);
faqDialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeFaq();
});
faqDialog.addEventListener('close', () => {
  if (!isDesktop.matches && !el('Menu').hidden) el('Menu').focus({preventScroll: true});
});

const mobileHero = workspace.querySelector('.noxm-hero');
const showcaseHero = document.getElementById('noxDesktopHero');
const mobileMotion = matchMedia('(max-width: 1023px) and (prefers-reduced-motion: no-preference)');
const motionButton = el('Motion');
const visibleHeroes = new Set();
let motionPaused = false;

function syncMobileMotion() {
  const enabled = mobileMotion.matches && 'IntersectionObserver' in window;
  mobileHero.toggleAttribute('data-motion-ready', enabled);
  showcaseHero.toggleAttribute('data-mobile-motion-ready', enabled);
  const playing = enabled && !document.hidden && !motionPaused && !menu.open && !faqDialog.open;
  mobileHero.toggleAttribute('data-playing', playing && visibleHeroes.has(mobileHero));
  showcaseHero.toggleAttribute('data-mobile-playing', playing && visibleHeroes.has(showcaseHero));
  motionButton.hidden = !enabled;
  motionButton.textContent = motionPaused ? 'Resume background animation' : 'Pause background animation';
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) visibleHeroes.add(target);
      else visibleHeroes.delete(target);
    }
    syncMobileMotion();
  });
  observer.observe(mobileHero);
  observer.observe(showcaseHero);
}
motionButton.addEventListener('click', () => { motionPaused = !motionPaused; syncMobileMotion(); });
for (const dialog of [menu, faqDialog]) dialog.addEventListener('close', syncMobileMotion);
el('Menu').addEventListener('click', syncMobileMotion);
el('FaqLink').addEventListener('click', syncMobileMotion);
window.addEventListener('hashchange', syncMobileMotion);
document.addEventListener('visibilitychange', syncMobileMotion);
mobileMotion.addEventListener('change', syncMobileMotion);
function filterTools() {
  const terms = el('Search').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let results = 0;
  for (const group of groups) {
    const inCategory = category === 'All' || category === group.dataset.noxGroup;
    let count = 0;
    for (const tool of group.querySelectorAll('[data-nox-tool-search]')) {
      const search = tool.dataset.noxToolSearch.toLowerCase();
      const visible = inCategory && terms.every(term => search.includes(term));
      tool.hidden = !visible;
      if (visible) count++;
    }
    group.hidden = count === 0;
    results += count;
  }
  el('Empty').hidden = results > 0;
}

el('Search').addEventListener('input', filterTools);
categories.forEach(button => {
  button.addEventListener('click', () => {
    category = button.dataset.noxCategory;
    categories.forEach(chip => chip.setAttribute('aria-pressed', String(chip === button)));
    filterTools();
  });
});

function formatBytes(bytes) {
  if (bytes < 1_000) return bytes + ' B';
  return bytes < 1_000_000 ? (bytes / 1_000).toFixed(1) + ' KB' : (bytes / 1_000_000).toFixed(2) + ' MB';
}

function totals(list = files) {
  return list.reduce(({bytes, pages}, item) => ({bytes: bytes + item.file.size, pages: pages + item.pages}), {bytes: 0, pages: 0});
}

function setStatus(message = '', error = false) {
  const status = el('Status');
  status.hidden = !message;
  status.toggleAttribute('data-error', error);
  status.textContent = message;
}

function discardOutput() {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = undefined;
  el('Download').removeAttribute('href');
}

function filename() {
  const name = el('Filename').value.trim().replace(/\.pdf$/i, '').trim();
  return name ? name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_') + '.pdf' : '';
}

function syncForm() {
  const stepIndex = busy === 'generate' ? 2 : Number(files.length > 0);
  steps.forEach((step, index) => {
    if (index === stepIndex) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
    step.classList.toggle('is-complete', index < stepIndex);
    step.firstElementChild.textContent = index < stepIndex ? '✓' : String(index + 1);
  });
  el('Pick').disabled = Boolean(busy);
  el('Filename').disabled = Boolean(busy);
  el('Generate').disabled = Boolean(busy) || !mergeReady() || !filename() || exceedsCurrentLimits();
  el('MergeForm').setAttribute('aria-busy', String(Boolean(busy)));
  el('Files').querySelectorAll('button').forEach(button => {
    button.disabled = Boolean(busy) || button.dataset.disabled === 'true';
  });
}

function renderFiles(focusIndex = -1, preferredAction = '') {
  const { bytes } = totals();
  el('FilesPanel').hidden = files.length === 0;
  el('FilesSummary').textContent = `${files.length} ${files.length === 1 ? 'file' : 'files'} · ${formatBytes(bytes)}`;
  el('Files').replaceChildren(...files.map((item, index) => {
    const row = document.createElement('li');
    row.dataset.index = index;
    const grip = document.createElement('span');
    grip.className = 'noxm-grip';
    grip.textContent = '⠿';
    grip.setAttribute('aria-hidden', 'true');
    const description = document.createElement('span');
    const name = document.createElement('strong');
    name.textContent = item.file.name;
    const meta = document.createElement('small');
    meta.textContent = `${item.pages} ${item.pages === 1 ? 'page' : 'pages'} · ${formatBytes(item.file.size)}`;
    if (!item.pages) meta.textContent = formatBytes(item.file.size);
    const badge = document.createElement('span');
    showSecurity(badge, item, item.workingFile ? checked => { item.manualStamp = checked; } : null);
    description.append(name, meta, badge);
    const controls = document.createElement('span');
    controls.className = 'noxm-file-controls';
    for (const [action, symbol, unavailable] of [
      ['Move up', '↑', index === 0],
      ['Move down', '↓', index === files.length - 1],
      ['Remove', '×', false],
    ]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = symbol;
      button.dataset.action = action;
      button.dataset.index = index;
      button.dataset.disabled = unavailable;
      button.setAttribute('aria-label', `${action}: ${item.file.name}`);
      controls.append(button);
    }
    if (item.passwordRequired || (item.issue && item.security?.encrypted && item.security.mdpKnown && !item.security.certified && !item.security.fieldRestricted)) {
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'thx-btn thx-btn--secondary nox-pdf-retry';
      retry.textContent = 'Unlock PDF';
      retry.dataset.action = 'Unlock PDF';
      retry.dataset.index = index;
      retry.setAttribute('aria-label', 'Unlock PDF: ' + item.file.name);
      badge.append(retry);
    }
    row.append(grip, description, controls);
    return row;
  }));
  syncForm();
  if (focusIndex >= 0) {
    const available = [...(el('Files').children[Math.min(focusIndex, files.length - 1)]?.querySelectorAll('button:enabled') || [])];
    (available.find(button => button.dataset.action === preferredAction) || available[0] || el('Pick')).focus();
  }
}

function changeFileOrder(index, destination, action, focusControls = true) {
  const [item] = files.splice(index, 1);
  if (action !== 'Remove') files.splice(destination, 0, item);
  discardOutput();
  renderFiles(focusControls ? destination : -1, action);
  setStatus(action === 'Remove' ? `Removed ${item.file.name}.` : `Moved ${item.file.name} to position ${destination + 1}.`);
  updateLimits();
}

el('Files').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || busy) return;
  const index = Number(button.dataset.index);
  const action = button.dataset.action;
  if (action === 'Unlock PDF') {
    void retryFile(index);
    return;
  }
  const destination = action === 'Remove' ? index : index + (action === 'Move up' ? -1 : 1);
  changeFileOrder(index, destination, action);
});

el('Files').addEventListener('pointerdown', event => {
  const grip = event.target.closest('.noxm-grip');
  if (!grip || !event.isPrimary || event.button !== 0 || busy || files.length < 2) return;
  const row = grip.closest('li');
  drag = {pointer: event.pointerId, from: Number(row.dataset.index), to: row};
  grip.setPointerCapture(event.pointerId);
});

el('Files').addEventListener('pointermove', event => {
  if (drag?.pointer !== event.pointerId) return;
  const row = [...el('Files').children].find(item => {
    const bounds = item.getBoundingClientRect();
    return event.clientY >= bounds.top && event.clientY <= bounds.bottom;
  });
  if (row && row !== drag.to) {
    drag.to.classList.remove('is-drop-target');
    drag.to = row;
    row.classList.add('is-drop-target');
  }
});

function endDrag(event) {
  if (drag?.pointer !== event.pointerId) return;
  const {from, to} = drag;
  drag = undefined;
  to.classList.remove('is-drop-target');
  const destination = Number(to.dataset.index);
  if (event.type === 'pointerup' && !busy && from !== destination) {
    changeFileOrder(from, destination, '', false);
  }
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  el('Files').addEventListener(type, endDrag);
}

el('Filename').addEventListener('input', () => {
  discardOutput();
  syncForm();
});
el('Pick').addEventListener('click', () => el('File').click());

async function validate(file) {
  let viewer;
  try {
    const checked = await inspectFile(file, 'merge', getLimits().maxFileBytes);
    const item = {file, pages: 0, ...checked};
    if (!item.workingFile) return item;
    const deadline = AbortSignal.timeout(25_000);
    viewer = await openVerifiedPdf(item.workingFile, deadline, item.pageCount);
    if (await viewer.document.hasJSActions()) throw new SplitError('active', 'This PDF contains unsupported document actions.');
    await classifyPreview(viewer.document, item.security);
    return {...item, pages: item.pageCount};
  } catch (error) {
    return {file, pages: 0, error: error instanceof SplitError ? error.message : 'Unable to read PDF pages. Select another file.'};
  } finally {
    viewer?.dispose();
  }
}

async function retryFile(index) {
  busy = 'select';
  syncForm();
  try {
    files[index] = await validate(files[index].file);
  } finally {
    busy = '';
    renderFiles(index, 'Unlock PDF');
    updateLimits();
  }
}

el('File').addEventListener('change', async () => {
  const incoming = [...el('File').files];
  el('File').value = '';
  if (!incoming.length || busy) return;
  busy = 'select';
  syncForm();
  setStatus('Checking selected files locally…');
  try {
    const limits = getLimits();
    const {bytes} = totals();
    if (files.length + incoming.length > limits.maxFiles) throw new Error(`Select up to ${limits.maxFiles} PDFs.`);
    const large = incoming.find(file => file.size > limits.maxFileBytes);
    if (large) throw new Error(`${large.name} exceeds the ${limits.maxFileBytes / 1_000_000} MB file limit.`);
    if (bytes + incoming.reduce((sum, file) => sum + file.size, 0) > limits.maxJobBytes) {
      throw new Error(`The selected files exceed the ${limits.maxJobBytes / 1_000_000} MB combined limit.`);
    }
    const accepted = [];
    for (const file of incoming) {
      accepted.push(await validate(file));
    }
    files.push(...accepted);
    discardOutput();
    setStatus(files.length < 2 ? 'Add at least two PDFs to merge.' : '');
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    busy = '';
    renderFiles();
    updateLimits();
  }
});

el('MergeForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (busy || !mergeReady() || !filename() || exceedsCurrentLimits()) return;
  const name = filename();
  const {pages} = totals();
  busy = 'generate';
  syncForm();
  setStatus('Generating your PDF on this device…');
  let first;
  let merged;
  try {
    if (!await acknowledgeDocuments(files)) {
      setStatus('Review cancelled. Your selected documents are ready for another attempt.');
      return;
    }
    first = await loadLocalPdf(new Uint8Array(await files[0].workingFile.arrayBuffer()));
    const pageInfos = [{document: null}];
    for (const item of files.slice(1)) {
      pageInfos.push({document: new Uint8Array(await item.workingFile.arrayBuffer())});
    }
    const data = await first.extractPages(pageInfos);
    if (!data?.length) throw new Error('No generated data');
    merged = await loadLocalPdf(data.slice());
    if (merged.numPages !== pages) throw new Error('Incomplete output');
    const result = new Blob([data], {type: 'application/pdf'});
    discardOutput();
    outputUrl = URL.createObjectURL(result);
    el('ResultName').textContent = name;
    el('ResultMeta').textContent = `${merged.numPages} pages · ${formatBytes(result.size)}`;
    el('Download').href = outputUrl;
    el('Download').download = name;
    setStatus('Processing completed.');
    if (location.hash === '#tool-merge') location.hash = '#document-ready';
  } catch {
    setStatus('Could not generate a complete PDF. Try removing a file or choosing a different PDF.', true);
  } finally {
    await Promise.all([first, merged].map(doc => doc?.loadingTask.destroy().catch(() => {})));
    busy = '';
    syncForm();
  }
});

function exceedsCurrentLimits() {
  const limits = getLimits();
  const {bytes, pages} = totals();
  return files.length > limits.maxFiles || bytes > limits.maxJobBytes || pages > limits.maxPages
    || files.some(item => item.file.size > limits.maxFileBytes);
}

function updateLimits() {
  const limits = getLimits();
  el('Limits').textContent = `${limits.maxFileBytes / 1_000_000} MB per file · ${limits.maxJobBytes / 1_000_000} MB combined · ${limits.maxFiles} PDFs · ${limits.maxPages} pages`;
  if (exceedsCurrentLimits()) setStatus('Remove files to fit the limits at this screen size.', true);
  else if (el('Status').textContent === 'Remove files to fit the limits at this screen size.') setStatus();
  syncForm();
}
updateLimits();
syncFaq();
route();
syncMobileMotion();
