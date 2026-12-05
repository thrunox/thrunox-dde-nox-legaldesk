import { getDocument, GlobalWorkerOptions, AnnotationMode } from '../e-stamp/vendor/pdfjs-6.5.438/pdf.min.js';

const vendorBase = new URL('../e-stamp/vendor/pdfjs-6.5.438/', import.meta.url);
GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.js', vendorBase).href;

const IS_MOBILE = window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
const LIMITS = IS_MOBILE
  ? { maxFileBytes: 15_000_000, maxJobBytes: 30_000_000, maxFiles: 10, maxPages: 100, label: 'Mobile' }
  : { maxFileBytes: 40_000_000, maxJobBytes: 100_000_000, maxFiles: 20, maxPages: 300, label: 'Desktop' };

const state = {
  files: [], // [{ name, bytes, pageCount, sha256, buffer, pdfDoc, hasSig }]
  activeFileIdx: 0,
  activePage: 1,
  scale: 1,
  activeTool: 'Merge PDF',
  processing: false,
};

const el = (id) => document.getElementById(id);

function formatMB(bytes) {
  return (bytes / 1_000_000).toFixed(2) + ' MB';
}

function setStatus(type, msg) {
  const box = el('noxWbStatus');
  if (!box) return;
  box.className = 'nox-wb-status' + (type ? ` is-${type}` : '');
  box.textContent = msg;
}

function bytesToHex(buf) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hasPdfSignatureMarker(bytes) {
  const ascii = new TextDecoder('latin1').decode(bytes);
  return (
    ascii.includes('/ByteRange') &&
    (ascii.includes('/Type/Sig') ||
      ascii.includes('/Type /Sig') ||
      ascii.includes('/SubFilter/adbe') ||
      ascii.includes('/SubFilter /adbe') ||
      ascii.includes('/SubFilter/ETSI') ||
      ascii.includes('/SubFilter /ETSI'))
  );
}

function checkMagicPdfHeader(bytes) {
  if (bytes.length < 5) return false;
  return new TextDecoder().decode(bytes.subarray(0, 1024)).includes('%PDF-');
}

async function renderCurrentPage() {
  const fileEntry = state.files[state.activeFileIdx];
  const emptyEl = el('noxEmptyCanvas');
  const canvasWrap = el('noxCanvasWrap');
  const toolbar = el('noxCanvasToolbar');
  const canvas = el('noxPreviewCanvas');

  if (!fileEntry || !fileEntry.pdfDoc) {
    if (emptyEl) emptyEl.hidden = false;
    if (canvasWrap) canvasWrap.hidden = true;
    if (toolbar) toolbar.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (canvasWrap) canvasWrap.hidden = false;
  if (toolbar) toolbar.hidden = false;

  const page = await fileEntry.pdfDoc.getPage(state.activePage);
  const baseVp = page.getViewport({ scale: 1 });
  const containerW = Math.max(260, (el('noxCanvasStage')?.clientWidth || 540) - 32);
  const fitScale = Math.min(containerW / baseVp.width, 1.5);
  const viewport = page.getViewport({ scale: fitScale * state.scale });

  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const ctx = canvas.getContext('2d');
  await page.render({ canvasContext: ctx, viewport, annotationMode: AnnotationMode.ENABLE }).promise;
  page.cleanup();

  el('noxPageIndicator').textContent = `Page ${state.activePage} of ${fileEntry.pageCount}`;
  el('noxPrevPage').disabled = state.activePage <= 1;
  el('noxNextPage').disabled = state.activePage >= fileEntry.pageCount;
}

function updateSummaryUI() {
  const listEl = el('noxFileList');
  const totalBytes = state.files.reduce((acc, f) => acc + f.bytes, 0);
  const totalPages = state.files.reduce((acc, f) => acc + f.pageCount, 0);
  const anySig = state.files.some((f) => f.hasSig);

  if (listEl) {
    listEl.innerHTML = '';
    state.files.forEach((f, idx) => {
      const li = document.createElement('li');
      li.className = 'nox-file-row';
      li.innerHTML = `<strong></strong><div class="nox-file-meta"></div>`;
      li.querySelector('strong').textContent = f.name;
      li.querySelector('.nox-file-meta').textContent =
        `${f.pageCount} page(s) · ${formatMB(f.bytes)} · SHA-256 ${f.sha256.slice(0, 12)}…`;
      if (idx === state.activeFileIdx) {
        li.style.borderColor = 'var(--thx-teal)';
      }
      li.addEventListener('click', () => {
        state.activeFileIdx = idx;
        state.activePage = 1;
        updateSummaryUI();
        renderCurrentPage();
      });
      listEl.appendChild(li);
    });
  }

  const counterEl = el('noxCounterLine');
  if (counterEl) {
    counterEl.textContent = `${state.files.length}/${LIMITS.maxFiles} files · ${totalPages}/${LIMITS.maxPages} pages · ${formatMB(totalBytes)} of ${formatMB(LIMITS.maxJobBytes)}`;
  }

  const sigWarn = el('noxSigWarning');
  if (sigWarn) sigWarn.hidden = !anySig;

  const clearBtn = el('noxClearBtn');
  if (clearBtn) clearBtn.disabled = state.files.length === 0;
}

async function handleSelectedFiles(fileList) {
  if (!fileList || fileList.length === 0 || state.processing) return;
  state.processing = true;
  setStatus('', 'Inspecting selected PDF(s) inside browser memory (0 bytes uploaded)...');

  try {
    const incoming = Array.from(fileList);
    if (state.files.length + incoming.length > LIMITS.maxFiles) {
      setStatus('error', `Exceeded ${LIMITS.label} limit: maximum ${LIMITS.maxFiles} PDF files per workspace session.`);
      return;
    }

    let runningBytes = state.files.reduce((a, f) => a + f.bytes, 0);
    let runningPages = state.files.reduce((a, f) => a + f.pageCount, 0);

    for (const file of incoming) {
      if (file.size > LIMITS.maxFileBytes) {
        setStatus('error', `${file.name} exceeds ${LIMITS.label} single-file cap (${formatMB(LIMITS.maxFileBytes)}).`);
        return;
      }
      if (runningBytes + file.size > LIMITS.maxJobBytes) {
        setStatus('error', `Combined files would exceed ${LIMITS.label} job cap (${formatMB(LIMITS.maxJobBytes)}).`);
        return;
      }

      const buffer = await file.arrayBuffer();
      const uint8 = new Uint8Array(buffer);
      if (!checkMagicPdfHeader(uint8)) {
        setStatus('error', `${file.name} is not a valid PDF file (%PDF header missing).`);
        return;
      }

      let pdfDoc;
      try {
        pdfDoc = await getDocument({
          data: uint8.slice(),
          stopAtErrors: true,
          enableXfa: false,
          isEvalSupported: false,
          cMapUrl: new URL('cmaps/', vendorBase).href,
          cMapPacked: true,
          standardFontDataUrl: new URL('standard_fonts/', vendorBase).href,
          wasmUrl: new URL('wasm/', vendorBase).href,
          iccUrl: new URL('iccs/', vendorBase).href,
          maxImageSize: 32_000_000,
        }).promise;
        const metadata = await pdfDoc.getMetadata();
        if (metadata?.info?.EncryptFilterName) {
          await pdfDoc.destroy();
          setStatus('error', `${file.name} is encrypted. Decrypt locally before loading.`);
          return;
        }
      } catch (err) {
        const msg = (err && err.name === 'PasswordException')
          ? `${file.name} is password-encrypted. Decrypt locally before loading.`
          : `Could not parse ${file.name} locally (${err?.message || 'malformed PDF'}).`;
        setStatus('error', msg);
        return;
      }

      if (runningPages + pdfDoc.numPages > LIMITS.maxPages) {
        await pdfDoc.destroy();
        setStatus('error', `Total pages would exceed ${LIMITS.label} cap (${LIMITS.maxPages} pages max).`);
        return;
      }

      const hashBuf = await crypto.subtle.digest('SHA-256', uint8);
      const sha256 = bytesToHex(hashBuf);
      const hasSig = hasPdfSignatureMarker(uint8);

      state.files.push({
        name: file.name,
        bytes: file.size,
        pageCount: pdfDoc.numPages,
        sha256,
        pdfDoc,
        hasSig,
      });
      runningBytes += file.size;
      runningPages += pdfDoc.numPages;
    }

    state.activeFileIdx = Math.max(0, state.files.length - 1);
    state.activePage = 1;
    state.scale = 1;
    updateSummaryUI();
    await renderCurrentPage();
    setStatus('success', `Loaded cleanly on-device (${state.files.length} file(s) ready · 0 bytes uploaded).`);
  } finally {
    state.processing = false;
  }
}

async function clearWorkspace() {
  for (const f of state.files) {
    try {
      await f.pdfDoc?.destroy();
    } catch {
      // ignore cleanup error
    }
  }
  state.files = [];
  state.activeFileIdx = 0;
  state.activePage = 1;
  state.scale = 1;
  const inputEl = el('noxFileInput');
  if (inputEl) inputEl.value = '';
  const canvas = el('noxPreviewCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  }
  updateSummaryUI();
  await renderCurrentPage();
  setStatus('', 'Workspace cleared from browser memory. Original files remain untouched.');
}

// Tool selector + P0 search filter
const toolButtons = Array.from(document.querySelectorAll('.nox-tool-btn'));
function selectToolCard(btn) {
  if (!btn) return;
  toolButtons.forEach((b) => {
    const on = b === btn;
    b.classList.toggle('is-selected', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  state.activeTool = btn.getAttribute('data-tool-name') || 'Merge PDF';
  const desc = btn.getAttribute('data-tool-summary') || '';
  const note = btn.getAttribute('data-tool-status-note') || '';
  if (el('noxActiveToolTitle')) el('noxActiveToolTitle').textContent = state.activeTool;
  if (el('noxActiveToolSummary')) el('noxActiveToolSummary').textContent = desc;
  if (el('noxActiveToolGateNote')) el('noxActiveToolGateNote').textContent = note;
  if (el('noxWbToolLabel')) el('noxWbToolLabel').textContent = `Preflight Mode: ${state.activeTool}`;
}

const inspectorDialog = el('noxInspectorDialog');
const openInspectorBtn = el('noxOpenInspectorBtn');
const closeInspectorBtn = el('noxInspectorClose');

function openInspectorModal() {
  if (inspectorDialog && typeof inspectorDialog.showModal === 'function' && !inspectorDialog.open) {
    inspectorDialog.showModal();
  }
}

if (openInspectorBtn) {
  openInspectorBtn.addEventListener('click', openInspectorModal);
}

if (closeInspectorBtn && inspectorDialog) {
  closeInspectorBtn.addEventListener('click', () => inspectorDialog.close());
  inspectorDialog.addEventListener('click', (e) => {
    if (e.target === inspectorDialog) inspectorDialog.close();
  });
}

toolButtons.forEach((btn) =>
  btn.addEventListener('click', () => {
    selectToolCard(btn);
    openInspectorModal();
  })
);

// Deep link selection (#tool-merge, etc.)
if (window.location.hash) {
  const match = toolButtons.find((b) => `#${b.id}` === window.location.hash);
  if (match) selectToolCard(match);
}

const searchInput = el('noxSearchInput');
const searchReset = el('noxSearchReset');
const searchEmpty = el('noxSearchEmpty');
const emptyReset = el('noxEmptyReset');

function filterTools() {
  if (!searchInput) return;
  const q = searchInput.value.trim().toLowerCase();
  let visible = 0;
  toolButtons.forEach((b) => {
    const hay = (b.getAttribute('data-search') || '').toLowerCase();
    const match = !q || hay.includes(q);
    b.hidden = !match;
    if (match) visible++;
  });
  if (searchReset) searchReset.hidden = !q;
  if (searchEmpty) searchEmpty.hidden = visible > 0;
}

if (searchInput) searchInput.addEventListener('input', filterTools);
if (searchReset) {
  searchReset.addEventListener('click', () => {
    searchInput.value = '';
    filterTools();
    searchInput.focus();
  });
}
if (emptyReset) {
  emptyReset.addEventListener('click', () => {
    searchInput.value = '';
    filterTools();
    searchInput.focus();
  });
}

// File input, drag-and-drop & canvas controls
const fileInput = el('noxFileInput');
const selectBtn = el('noxSelectFilesBtn');
const dropzone = el('noxDropzone');

if (selectBtn && fileInput) {
  selectBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => handleSelectedFiles(e.target.files));
}

if (dropzone) {
  ['dragenter', 'dragover'].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
    });
  });
  dropzone.addEventListener('drop', (e) => {
    handleSelectedFiles(e.dataTransfer?.files);
  });
}

if (el('noxPrevPage')) {
  el('noxPrevPage').addEventListener('click', () => {
    if (state.activePage > 1) {
      state.activePage--;
      renderCurrentPage();
    }
  });
}

if (el('noxNextPage')) {
  el('noxNextPage').addEventListener('click', () => {
    const maxP = state.files[state.activeFileIdx]?.pageCount || 1;
    if (state.activePage < maxP) {
      state.activePage++;
      renderCurrentPage();
    }
  });
}

if (el('noxZoomIn')) {
  el('noxZoomIn').addEventListener('click', () => {
    state.scale = Math.min(2, +(state.scale + 0.2).toFixed(1));
    renderCurrentPage();
  });
}

if (el('noxZoomFit')) {
  el('noxZoomFit').addEventListener('click', () => {
    state.scale = 1;
    renderCurrentPage();
  });
}

if (el('noxClearBtn')) {
  el('noxClearBtn').addEventListener('click', clearWorkspace);
}

updateSummaryUI();
setStatus('', `Device cap profile active (${LIMITS.label}): up to ${formatMB(LIMITS.maxFileBytes)}/file, ${LIMITS.maxPages} pages.`);

// Rev2 Three Floating Screens Hero Explainer (5s + 7s + 7s = 19s full cycle)
(() => {
  const explainer = el('noxHeroExplainer');
  if (!explainer) return;

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const screens = Array.from(explainer.querySelectorAll('.nox-exp-screen'));
  const bars = Array.from(explainer.querySelectorAll('.nox-exp-bar'));
  const counterEl = el('noxExpCounter');
  const titleEl = el('noxExpTitle');
  const prevBtn = el('noxExpPrev');
  const nextBtn = el('noxExpNext');
  const toggleBtn = el('noxExpToggle');
  const replayBtn = el('noxExpReplay');
  const howItWorksBtn = el('noxHowItWorksBtn');

  const SCREEN_META = [
    {
      title: 'Service Flexibility',
      duration: 5000,
      phases: [0, 1800, 3400],
    },
    {
      title: 'Integrated Digital Execution',
      duration: 7000,
      phases: [0, 2600, 4800],
    },
    {
      title: 'Complete Document Control',
      duration: 7000,
      phases: [0, 2200, 4600],
    },
  ];

  let currentIdx = 0;
  let userPaused = prefersReduced;
  let hoverPaused = false;
  let focusPaused = false;
  let offscreenPaused = false;
  let ignoreContainerFocus = false;

  let stepTimer = null;
  let subTimers = [];
  let screenStartTs = 0;
  let elapsedInScreen = 0;

  function isActivelyPlaying() {
    return !prefersReduced && !userPaused && !hoverPaused && !focusPaused && !offscreenPaused;
  }

  function clearAllTimers() {
    if (stepTimer) {
      clearTimeout(stepTimer);
      stepTimer = null;
    }
    subTimers.forEach((t) => clearTimeout(t));
    subTimers = [];
  }

  function applySubPhase(scrIdx, phaseIdx) {
    explainer.querySelectorAll('.is-lit').forEach((n) => n.classList.remove('is-lit'));
    const scr = screens[scrIdx];
    if (!scr) return;

    if (scrIdx === 0) {
      const indiv = scr.querySelector('[data-s1-group="indiv"]');
      const comb = scr.querySelector('[data-s1-group="combine"]');
      const items = Array.from(scr.querySelectorAll('[data-s1-item]'));
      const cPrep = scr.querySelector('[data-s1-comb="prepare"]');
      const cStamp = scr.querySelector('[data-s1-comb="stamp"]');
      const cSign = scr.querySelector('[data-s1-comb="sign"]');

      if (phaseIdx === 0 || prefersReduced) {
        if (indiv) indiv.classList.add('is-lit');
        items.forEach((it) => it.classList.add('is-lit'));
      }
      if (phaseIdx === 1) {
        if (comb) comb.classList.add('is-lit');
        [cPrep, cStamp].forEach((it) => it && it.classList.add('is-lit'));
      } else if (phaseIdx === 2) {
        if (comb) comb.classList.add('is-lit');
        [cPrep, cStamp, cSign].forEach((it) => it && it.classList.add('is-lit'));
      }
    } else if (scrIdx === 1) {
      const e2e = scr.querySelector('[data-s2-group="e2e"]');
      const indep = scr.querySelector('[data-s2-group="indep"]');
      const combos = scr.querySelector('[data-s2-group="combos"]');
      if (phaseIdx === 0 || prefersReduced) {
        if (e2e) e2e.classList.add('is-lit');
      } else if (phaseIdx === 1) {
        if (indep) indep.classList.add('is-lit');
      } else if (phaseIdx === 2) {
        if (combos) combos.classList.add('is-lit');
      }
    } else if (scrIdx === 2) {
      const caps = scr.querySelector('[data-s3-group="caps"]');
      const tools = scr.querySelector('[data-s3-group="tools"]');
      const branch = scr.querySelector('[data-s3-group="branch"]');
      if (phaseIdx === 0 || prefersReduced) {
        if (caps) caps.classList.add('is-lit');
      }
      if (phaseIdx === 1) {
        if (tools) tools.classList.add('is-lit');
      } else if (phaseIdx === 2) {
        if (tools) tools.classList.add('is-lit');
        if (branch) branch.classList.add('is-lit');
      }
    }
  }

  function updateControlsUI() {
    if (toggleBtn) {
      toggleBtn.textContent = userPaused ? 'Play' : 'Pause';
      toggleBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
    }
    explainer.setAttribute('data-paused', isActivelyPlaying() ? 'false' : 'true');
  }

  function renderScreen(idx, resetProgress = true) {
    currentIdx = ((idx % screens.length) + screens.length) % screens.length;
    const meta = SCREEN_META[currentIdx];

    if (resetProgress) elapsedInScreen = 0;

    screens.forEach((s, i) => {
      const active = i === currentIdx;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-hidden', active ? 'false' : 'true');
      s.inert = !active;
    });

    bars.forEach((b, i) => {
      const active = i === currentIdx;
      b.classList.remove('is-active');
      if (resetProgress) void b.offsetWidth; // restart active bar progress cleanly
      b.classList.toggle('is-done', i < currentIdx);
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active) {
        b.style.setProperty('--seg-duration', `${meta.duration}ms`);
      }
    });

    if (counterEl) counterEl.textContent = `0${currentIdx + 1} / 0${screens.length}`;
    if (titleEl) titleEl.textContent = meta.title;

    // Set initial sub-phase matching current elapsed offset
    let activePhase = 0;
    meta.phases.forEach((ms, pIdx) => {
      if (elapsedInScreen >= ms) activePhase = pIdx;
    });
    applySubPhase(currentIdx, activePhase);
    updateControlsUI();
  }

  function scheduleFromElapsed() {
    clearAllTimers();
    updateControlsUI();
    if (!isActivelyPlaying()) return;

    const meta = SCREEN_META[currentIdx];
    const remaining = Math.max(120, meta.duration - elapsedInScreen);
    screenStartTs = performance.now();

    meta.phases.forEach((phaseAtMs, phaseIdx) => {
      if (phaseAtMs > elapsedInScreen) {
        subTimers.push(
          setTimeout(() => {
            if (isActivelyPlaying()) applySubPhase(currentIdx, phaseIdx);
          }, phaseAtMs - elapsedInScreen)
        );
      }
    });

    stepTimer = setTimeout(() => {
      elapsedInScreen = 0;
      renderScreen((currentIdx + 1) % screens.length, true);
      scheduleFromElapsed();
    }, remaining);
  }

  function pausePlaybackState() {
    if (screenStartTs > 0) {
      elapsedInScreen += Math.max(0, performance.now() - screenStartTs);
      screenStartTs = 0;
    }
    clearAllTimers();
    updateControlsUI();
  }

  function syncPlaybackState() {
    if (isActivelyPlaying()) scheduleFromElapsed();
    else pausePlaybackState();
  }

  function goToScreen(idx, fromManual = true) {
    clearAllTimers();
    elapsedInScreen = 0;
    screenStartTs = 0;
    renderScreen(idx, true);
    if (!fromManual || isActivelyPlaying()) {
      scheduleFromElapsed();
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => goToScreen(currentIdx - 1, true));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => goToScreen(currentIdx + 1, true));
  }
  bars.forEach((bar, i) => {
    bar.addEventListener('click', () => goToScreen(i, true));
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (prefersReduced) return;
      userPaused = !userPaused;
      if (userPaused) {
        pausePlaybackState();
      } else {
        hoverPaused = false;
        focusPaused = false;
        scheduleFromElapsed();
      }
    });
  }

  function replayFromStart() {
    userPaused = prefersReduced;
    hoverPaused = false;
    focusPaused = false;
    clearAllTimers();
    elapsedInScreen = 0;
    screenStartTs = 0;
    renderScreen(0, true);
    if (!prefersReduced) scheduleFromElapsed();
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', replayFromStart);
  }

  if (howItWorksBtn) {
    howItWorksBtn.addEventListener('click', () => {
      ignoreContainerFocus = true;
      replayFromStart();
      explainer.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
      explainer.focus({ preventScroll: true });
      setTimeout(() => {
        ignoreContainerFocus = false;
      }, 60);
    });
  }

  explainer.addEventListener('mouseenter', () => {
    if (prefersReduced) return;
    hoverPaused = true;
    syncPlaybackState();
  });

  explainer.addEventListener('mouseleave', () => {
    if (prefersReduced) return;
    hoverPaused = false;
    syncPlaybackState();
  });

  explainer.addEventListener('focusin', (e) => {
    if (prefersReduced || ignoreContainerFocus || e.target === explainer) return;
    focusPaused = true;
    syncPlaybackState();
  });

  explainer.addEventListener('focusout', (e) => {
    if (prefersReduced) return;
    const next = e.relatedTarget;
    if (!next || !explainer.contains(next)) {
      focusPaused = false;
      syncPlaybackState();
    }
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          offscreenPaused = !entry.isIntersecting;
          syncPlaybackState();
        });
      },
      { threshold: 0.15 }
    );
    io.observe(explainer);
  }

  renderScreen(0, true);
  if (isActivelyPlaying()) scheduleFromElapsed();
})();
