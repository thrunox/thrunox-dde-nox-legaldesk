import {sendPdf} from './handoff.js';
import {enabled as demoPlansEnabled} from './plans.js';
import { MOBILE_BREAKPOINT, MOBILE_LIMITS, DESKTOP_LIMITS, checkMagicPdfHeader, hasPdfSignatureMarker, loadLocalPdf } from './pdf-local.js';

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
let category = 'All';
let busy = '';
let outputUrl,mergedFile;
for(const btn of document.querySelectorAll('[data-merge-flow]')){
  btn.onclick=()=>sendPdf(mergedFile,el('Download').download,btn.dataset.mergeFlow);
}
let drag;

function route(focus = false) {
  const hash = location.hash;
  if (hash === '#tool-regenerate') {
    location.replace('/nox/prepare/?tool=rebuild');
    return;
  }
  if (hash === '#tool-legal-index' || hash === '#tool-annexures') {
    location.replace('/nox/prepare/?tool=' + (hash === '#tool-annexures' ? 'annexures' : 'index'));
    return;
  }
  if (hash === '#tool-pagination' || hash === '#tool-bookmarks') {
    location.replace('/nox/prepare/?tool=' + hash.slice(6));
    return;
  }
  if (hash === '#tool-rearrange') {
    location.replace('/nox/organize/?mode=rearrange');
    return;
  }
  if (hash === '#tool-split') {
    location.replace('/nox/split-pdf/');
    return;
  }
  const routes = {'#manage': 'manage', '#nox-tools': 'toolkit', '#tool-merge': 'merge', '#document-ready': 'ready'};
  if (demoPlansEnabled) routes['#account'] = 'account';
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
  el('Help').hidden = home || active === 'manage' || active === 'account';
  el('Title').innerHTML = active === 'merge' ? 'Merge PDF' : 'NOX <b>LegalDesk</b>';
  el('Subtitle').textContent = home || active === 'manage' || active === 'account' ? 'Digital Document Execution' : 'PDF & Legal Toolkit';

  workspace.querySelectorAll('[data-nox-tab]').forEach(link => {
    const selected = active === 'manage' || active === 'account' ? active : home ? (execute ? 'execute' : 'home') : 'toolkit';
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
const kit = workspace.querySelector('[data-nox-screen="toolkit"]');
const guide = el('KitHelp');
const search = el('Search');
const available = el('Available');
const reset = el('Reset');
const catalog = groups.map(group => ({
  group,
  tools: [...group.querySelectorAll('[data-nox-tool-search]')].map(slot => ({
    slot,
    ready: Boolean(slot.querySelector('a.noxm-tool')),
    keywords: (slot.dataset.noxToolSearch + ' ' + group.dataset.noxGroup).toLowerCase()
  }))
}));
function filterTools() {
  const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let results = 0, ready = 0;
  for (const {group, tools} of catalog) {
    const inCategory = category === 'All' || category === group.dataset.noxGroup;
    let count = 0;
    for (const tool of tools) {
      const visible = inCategory && (!available.checked || tool.ready)
        && terms.every(term => tool.keywords.includes(term));
      tool.slot.hidden = !visible;
      if (visible) {
        count++;
        if (tool.ready) ready++;
      }
    }
    group.hidden = count === 0;
    group.querySelector('.kit-total').textContent = String(count);
    results += count;
  }
  el('Count').textContent = results
    ? results + (results === 1 ? ' tool' : ' tools') + (ready < results ? ' · ' + ready + ' available' : '')
    : 'No matching tools';
  el('Empty').hidden = results > 0;
  reset.hidden = !terms.length && category === 'All' && !available.checked;
}
function selectCategory(value) {
  category = value;
  categories.forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.noxCategory === category)));
  const chip = categories.find(button => button.dataset.noxCategory === category);
  if (chip && chip.parentElement.scrollWidth > chip.parentElement.clientWidth) {
    const rail = chip.parentElement;
    rail.scrollLeft += chip.getBoundingClientRect().left - rail.getBoundingClientRect().left
      - (rail.clientWidth - chip.offsetWidth) / 2;
  }
  filterTools();
}
search.addEventListener('input', filterTools);
available.addEventListener('change', filterTools);
categories.forEach(button => button.addEventListener('click', () => selectCategory(button.dataset.noxCategory)));
reset.addEventListener('click', () => {
  search.value = '';
  available.checked = false;
  selectCategory('All');
  if (matchMedia('(pointer: coarse)').matches) categories[0].focus({preventScroll:true});
  else search.focus();
});
el('Guide').addEventListener('click', () => guide.showModal());
el('Help').addEventListener('click', () => {
  if (!kit.hidden && !guide.open) guide.showModal();
});
document.addEventListener('keydown', event => {
  if (event.key !== '/' || event.ctrlKey || event.altKey || event.metaKey || kit.hidden ||
      document.querySelector('dialog[open]') || event.target.closest('input,textarea,select,[contenteditable]')) return;
  event.preventDefault();
  search.focus();
  search.select();
});
filterTools();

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
  outputUrl = mergedFile = undefined;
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
  el('Generate').disabled = Boolean(busy) || files.length < 2 || !filename() || exceedsCurrentLimits();
  el('MergeForm').setAttribute('aria-busy', String(Boolean(busy)));
  el('Files').querySelectorAll('button').forEach(button => {
    button.disabled = Boolean(busy) || button.dataset.disabled === 'true';
  });
}

function renderFiles(focusIndex = -1, preferredAction = '') {
  const { bytes } = totals();
  el('FilesPanel').hidden = files.length === 0;
  el('FilesSummary').textContent = `${files.length} ${files.length === 1 ? 'file' : 'files'} · ${formatBytes(bytes)}`;
  el('Signature').hidden = !files.some(file => file.signed);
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
    description.append(name, meta);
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
  const data = new Uint8Array(await file.arrayBuffer());
  if (!checkMagicPdfHeader(data)) throw new Error(`${file.name} is not a valid PDF.`);
  const signed = hasPdfSignatureMarker(data);
  let doc;
  try {
    doc = await loadLocalPdf(data);
    if ((await doc.getMetadata()).info?.EncryptFilterName) {
      throw new DOMException('Encrypted PDF', 'PasswordException');
    }
    return {file, pages: doc.numPages, signed};
  } catch (error) {
    throw new Error(error.name === 'PasswordException'
      ? `${file.name} is encrypted. Choose an unencrypted PDF.`
      : `Could not read ${file.name}. Choose a readable PDF.`);
  } finally {
    await doc?.loadingTask.destroy().catch(() => {});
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
    const {bytes, pages} = totals();
    if (files.length + incoming.length > limits.maxFiles) throw new Error(`Select up to ${limits.maxFiles} PDFs.`);
    const large = incoming.find(file => file.size > limits.maxFileBytes);
    if (large) throw new Error(`${large.name} exceeds the ${limits.maxFileBytes / 1_000_000} MB file limit.`);
    if (bytes + incoming.reduce((sum, file) => sum + file.size, 0) > limits.maxJobBytes) {
      throw new Error(`The selected files exceed the ${limits.maxJobBytes / 1_000_000} MB combined limit.`);
    }
    const accepted = [];
    let runningPages = pages;
    for (const file of incoming) {
      const item = await validate(file);
      runningPages += item.pages;
      if (runningPages > limits.maxPages) throw new Error(`The selected files exceed ${limits.maxPages} total pages.`);
      accepted.push(item);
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
  if (busy || files.length < 2 || !filename() || exceedsCurrentLimits()) return;
  const name = filename();
  const {pages} = totals();
  busy = 'generate';
  syncForm();
  setStatus('Generating your PDF on this device…');
  let first;
  let merged;
  try {
    first = await loadLocalPdf(new Uint8Array(await files[0].file.arrayBuffer()));
    const pageInfos = [{document: null}];
    for (const item of files.slice(1)) {
      pageInfos.push({document: new Uint8Array(await item.file.arrayBuffer())});
    }
    const data = await first.extractPages(pageInfos);
    if (!data?.length) throw new Error('No generated data');
    merged = await loadLocalPdf(data.slice());
    if (merged.numPages !== pages) throw new Error('Incomplete output');
    const result = new Blob([data], {type: 'application/pdf'});
    discardOutput();
    mergedFile = result;
    outputUrl = URL.createObjectURL(result);
    el('ResultName').textContent = name;
    el('ResultMeta').textContent = `${merged.numPages} pages · ${formatBytes(result.size)}`;
    el('Download').href = outputUrl;
    el('Download').download = name;
    setStatus('');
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
