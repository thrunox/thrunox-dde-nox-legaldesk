import { AnnotationMode } from '../e-stamp/vendor/pdfjs-6.5.438/pdf.min.js';
import { LIMITS } from './pdf-local.js';
import { inspectFile, classifyPreview } from './pdf-security/inspection.js';
import { securityLabels, stampWarning } from './pdf-security/permissions.js';
import { openVerifiedPdf } from './split-pdf/processing.js';
import { SplitError } from './split-pdf/plan.js';
import { PREVIEW_PIXELS } from './split-pdf/limits.js';

const state = {
  files: [],
  activeFileIdx: 0,
  activePage: 1,
  scale: 1,
  inspection: null,
  renderTask: null,
  renderVersion: 0,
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

async function renderCurrentPage() {
  const version = ++state.renderVersion;
  const previous = state.renderTask;
  previous?.cancel();
  await previous?.promise.catch(() => {});
  if (version !== state.renderVersion) return;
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

  try {
    const page = await fileEntry.pdfDoc.getPage(state.activePage);
    if (version !== state.renderVersion) return;
    const baseVp = page.getViewport({ scale: 1 });
    const containerW = Math.max(260, (el('noxCanvasStage')?.clientWidth || 540) - 32);
    const fitScale = Math.min(containerW / baseVp.width, 1.5);
    const scale = Math.min(fitScale * state.scale, Math.sqrt(PREVIEW_PIXELS / (baseVp.width * baseVp.height)),
      4096 / Math.max(baseVp.width, baseVp.height));
    const viewport = page.getViewport({ scale });

    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    const task = page.render({ canvasContext: ctx, viewport, annotationMode: AnnotationMode.ENABLE });
    state.renderTask = task;
    try {
      await task.promise;
    } finally {
      if (state.renderTask === task) state.renderTask = null;
      page.cleanup();
    }
    if (version !== state.renderVersion) return;
    el('noxPageIndicator').textContent = `Page ${state.activePage} of ${fileEntry.pageCount}`;
    el('noxPrevPage').disabled = state.activePage <= 1;
    el('noxNextPage').disabled = state.activePage >= fileEntry.pageCount;
  } catch {
    if (version === state.renderVersion && state.files.includes(fileEntry)) setStatus('error', 'Unable to render this PDF page. Try another page or file.');
  }
}

function updateSummaryUI() {
  const listEl = el('noxFileList');
  const totalBytes = state.files.reduce((acc, f) => acc + f.bytes, 0);
  const totalPages = state.files.reduce((acc, f) => acc + f.pageCount, 0);
  const anySig = state.files.some((f) => f.security.signed);

  if (listEl) {
    listEl.innerHTML = '';
    state.files.forEach((f, idx) => {
      const li = document.createElement('li');
      li.className = 'nox-file-row';
      const select = document.createElement('button');
      select.type = 'button';
      select.className = 'thx-btn thx-btn--ghost';
      select.textContent = f.name;
      const details = document.createElement('div');
      details.className = 'nox-file-meta';
      details.textContent = [
        f.pageCount + ' page(s)', formatMB(f.bytes), 'SHA-256 ' + f.sha256.slice(0, 12) + '…',
        ...securityLabels(f.security),
      ].join(' · ');
      if (idx === state.activeFileIdx) {
        li.style.borderColor = 'var(--thx-teal)';
        select.setAttribute('aria-current', 'true');
      }
      select.addEventListener('click', () => {
        state.activeFileIdx = idx;
        state.activePage = 1;
        updateSummaryUI();
        listEl.children[idx]?.querySelector('button').focus();
        void renderCurrentPage();
      });
      const label = document.createElement('label');
      const manual = document.createElement('input');
      manual.type = 'checkbox';
      manual.checked = Boolean(f.manualStamp);
      const advisory = document.createElement('p');
      advisory.className = 'nox-file-meta';
      advisory.textContent = stampWarning;
      advisory.hidden = !f.security.stamped && !manual.checked;
      manual.onchange = () => {
        f.manualStamp = manual.checked;
        advisory.hidden = !f.security.stamped && !manual.checked;
      };
      label.append(manual, ' This document is e-stamped');
      li.append(select, details, label, advisory);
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
  if (!fileList || fileList.length === 0 || state.inspection) return;
  const controller = new AbortController();
  state.inspection = controller;
  const {signal} = controller;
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

      let viewer;
      try {
        const checked = await inspectFile(file, 'inspect', LIMITS.maxFileBytes, signal);
        if (checked.passwordRequired) {
          setStatus('error', 'PDF selection cancelled. Select the file again to unlock it.');
          return;
        }
        if (runningPages + checked.pageCount > LIMITS.maxPages) {
          setStatus('error', 'The selected PDFs exceed the workspace page limit. Select fewer files.');
          return;
        }
        viewer = await openVerifiedPdf(checked.workingFile, signal, checked.pageCount);
        await classifyPreview(viewer.document, checked.security);
        const sha256 = bytesToHex(await crypto.subtle.digest('SHA-256', await file.arrayBuffer()));
        signal.throwIfAborted();
        state.files.push({
          name: file.name, bytes: file.size, pageCount: checked.pageCount, sha256,
          pdfDoc: viewer.document, dispose: viewer.dispose, security: checked.security,
        });
        viewer = null;
        runningPages += checked.pageCount;
      } catch (error) {
        if (!signal.aborted) setStatus('error', error instanceof SplitError ? error.message : 'Unable to read PDF pages. Select another file.');
        return;
      } finally {
        viewer?.dispose();
        updateSummaryUI();
      }
      runningBytes += file.size;
    }

    state.activeFileIdx = Math.max(0, state.files.length - 1);
    state.activePage = 1;
    state.scale = 1;
    updateSummaryUI();
    await renderCurrentPage();
    setStatus('success', `Loaded cleanly on-device (${state.files.length} file(s) ready · 0 bytes uploaded).`);
  } finally {
    if (state.inspection === controller) state.inspection = null;
  }
}

async function clearWorkspace() {
  state.inspection?.abort();
  state.inspection = null;
  for (const file of state.files) file.dispose();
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

const inspectorDialog = el('noxInspectorDialog');
const inspectorGuide = {
  toolName: 'Inspect PDF locally',
  toolSummary: 'Review PDF pages and check file details on your device.',
  toolStatusNote: 'Use Merge PDF from the toolkit to organize and download a combined document.',
};

function openInspector(guide) {
  el('noxActiveToolTitle').textContent = guide.toolName;
  el('noxActiveToolSummary').textContent = guide.toolSummary;
  el('noxActiveToolGateNote').textContent = guide.toolStatusNote;
  el('noxWbToolLabel').textContent = guide.toolName === inspectorGuide.toolName
    ? guide.toolName : `Preflight Mode: ${guide.toolName}`;
  if (!inspectorDialog.open) inspectorDialog.showModal();
}

el('noxOpenInspectorBtn')?.addEventListener('click', () => openInspector(inspectorGuide));
document.querySelectorAll('[data-open-inspector]').forEach((button) => {
  button.addEventListener('click', () => openInspector(inspectorGuide));
});
for (const button of document.querySelectorAll('[data-nox-preview]')) {
  button.addEventListener('click', () => openInspector(button.dataset));
}
inspectorDialog.addEventListener('close', () => { void clearWorkspace(); });
el('noxInspectorClose').addEventListener('click', () => inspectorDialog.close());
inspectorDialog.addEventListener('click', event => {
  if (event.target === inspectorDialog) inspectorDialog.close();
});

// File input, drag-and-drop & canvas controls
const fileInput = el('noxFileInput');
const selectBtn = el('noxSelectFilesBtn');
const dropzone = el('noxDropzone');

if (selectBtn && fileInput) {
  selectBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', event => {
    const files = [...event.target.files];
    event.target.value = '';
    void handleSelectedFiles(files);
  });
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

// Desktop NOX landing interactions
(() => {
  const desktopRoot = el('noxDesktopLanding');
  if (!desktopRoot) return;

  const desktopMq = matchMedia('(min-width: 1024px)');
  const desktopMotion = matchMedia(
    '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
  );
  const hasObserver = 'IntersectionObserver' in window;
  const motionAvailable = () => desktopMotion.matches && hasObserver;
  let hydrated = false;

  function bindDesktopInteractions() {
    if (hydrated || !desktopMq.matches) return;
    hydrated = true;

    const hero = el('noxDesktopHero');
    const bgToggle = el('noxBgAnimToggle');
    let heroVisible = false;
    let userPaused = false;
    let pointerFrame = 0;

    function syncHero() {
      const enabled = motionAvailable();
      const playing = enabled && heroVisible && !document.hidden && !userPaused;
      hero.toggleAttribute('data-motion-ready', enabled);
      hero.toggleAttribute('data-playing', playing);
      hero.toggleAttribute('data-user-paused', userPaused);
      bgToggle.hidden = !enabled;
      bgToggle.querySelector('span').textContent = userPaused ? 'Resume animation' : 'Pause animation';
      desktopRoot.toggleAttribute('data-motion-inactive', document.hidden);
    }

    bgToggle.addEventListener('click', () => {
      userPaused = !userPaused;
      syncHero();
    });

    const scene = hero.querySelector('.nox-hero-ecosystem');
    scene.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || !hero.hasAttribute('data-playing')) return;
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        if (!hero.hasAttribute('data-playing')) return;
        const bounds = scene.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 16;
        const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 8;
        scene.style.setProperty('--nox-x', x + "px");
        scene.style.setProperty('--nox-y', y + "px");
      });
    }, { passive: true });

    scene.addEventListener('pointerleave', () => {
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      if (!hero.hasAttribute('data-playing')) return;
      scene.style.removeProperty('--nox-x');
      scene.style.removeProperty('--nox-y');
    });

    if (hasObserver) {
      new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
        syncHero();
      }, { rootMargin: '-76px 0px 0px' }).observe(hero);
    }

    document.addEventListener('visibilitychange', syncHero);
    desktopMotion.addEventListener('change', syncHero);
    syncHero();

    // 1. Interactive Workflow Visual (§8: Prepare -> Stamp -> Sign -> Manage)
    const wfShell = el('noxWorkflowShell');
    const wfSec = el('noxDesktopExecute');
    if (wfShell) {
      const wfBtns = Array.from(wfShell.querySelectorAll('[data-wf-btn]'));
      const wfPanes = Array.from(wfShell.querySelectorAll('[data-wf-pane]'));
      const wfToggle = el('noxWfToggle');
      const wfReplay = el('noxWfReplay');

      let wfIdx = 0;
      let wfPaused = false;
      let wfHover = false;
      let wfFocus = false;
      let wfOffscreen = true;
      let wfTimer = null;

      function renderWf(idx) {
        wfIdx = ((idx % wfBtns.length) + wfBtns.length) % wfBtns.length;
        wfShell.setAttribute('data-wf-step', String(wfIdx));
        wfBtns.forEach((btn, i) => {
          const on = i === wfIdx;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        wfPanes.forEach((pane, i) => {
          const on = i === wfIdx;
          pane.hidden = !on;
          pane.classList.toggle('is-active', on);
        });
      }

      function syncWfTimer() {
        if (wfTimer) {
          clearInterval(wfTimer);
          wfTimer = null;
        }
        if (wfToggle) {
          wfToggle.hidden = !motionAvailable();
          wfToggle.textContent = wfPaused ? 'Play' : 'Pause';
          wfToggle.setAttribute('aria-pressed', wfPaused ? 'true' : 'false');
        }
        const playing = motionAvailable() && !document.hidden && !wfPaused && !wfHover && !wfFocus && !wfOffscreen;
        wfShell.toggleAttribute('data-wf-playing', playing);
        if (playing) {
          wfTimer = setInterval(() => renderWf(wfIdx + 1), 3600);
        }
      }

      wfBtns.forEach((btn, i) => {
        btn.addEventListener('click', () => {
          renderWf(i);
          syncWfTimer();
        });
      });

      wfToggle?.addEventListener('click', () => {
        if (!motionAvailable()) return;
        wfPaused = !wfPaused;
        syncWfTimer();
      });

      wfReplay?.addEventListener('click', () => {
        wfPaused = false;
        wfHover = false;
        wfFocus = false;
        renderWf(0);
        syncWfTimer();
      });

      const wfHost = wfSec || wfShell;
      wfHost.addEventListener('mouseenter', () => { wfHover = true; syncWfTimer(); });
      wfHost.addEventListener('mouseleave', () => { wfHover = false; syncWfTimer(); });
      wfHost.addEventListener('focusin', () => { wfFocus = true; syncWfTimer(); });
      wfHost.addEventListener('focusout', (e) => {
        if (!e.relatedTarget || !wfHost.contains(e.relatedTarget)) {
          wfFocus = false;
          syncWfTimer();
        }
      });

      document.addEventListener('visibilitychange', syncWfTimer);
      desktopMotion.addEventListener('change', syncWfTimer);

      if (hasObserver) {
        new IntersectionObserver((entries) => {
          wfOffscreen = !entries[0].isIntersecting;
          syncWfTimer();
        }, { threshold: 0.2 }).observe(wfShell);
      }

      renderWf(0);
      syncWfTimer();
    }

    // 2. Categorised PDF & Legal Toolkit Filter (§9)
    const tkGrid = el('noxDesktopToolkitGrid');
    const tkBtns = Array.from(desktopRoot.querySelectorAll('[data-tk-cat]'));
    const viewAllBtn = el('noxViewAllToolsBtn');
    if (tkGrid && tkBtns.length) {
      const tkCards = Array.from(tkGrid.querySelectorAll('[data-tk-item]'));
      let activeCat = 'featured';

      function applyToolkitCat(cat) {
        activeCat = cat || 'featured';
        tkBtns.forEach((btn) => {
          const on = btn.getAttribute('data-tk-cat') === activeCat;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        tkCards.forEach((card) => {
          const isFeat = card.getAttribute('data-featured') === '1';
          const cardCat = card.getAttribute('data-cat');
          const show =
            activeCat === 'all' ||
            (activeCat === 'featured' && isFeat) ||
            cardCat === activeCat;
          card.hidden = !show;
        });
        if (viewAllBtn) {
          viewAllBtn.textContent = activeCat === 'all' ? 'Show Featured 8 Only' : 'View All ' + tkCards.length + ' Tools Inline';
        }
      }

      tkBtns.forEach((btn) => {
        btn.addEventListener('click', () => applyToolkitCat(btn.getAttribute('data-tk-cat')));
      });

      viewAllBtn?.addEventListener('click', () => {
        applyToolkitCat(activeCat === 'all' ? 'featured' : 'all');
      });

      applyToolkitCat('featured');
    }

    // 3. Sample agreement walkthrough
    const wtBox = el('noxDesktopWalkthroughBox');
    if (wtBox) {
      const wtSteps = Array.from(wtBox.querySelectorAll('[data-dw-step]'));
      const wtImgs = Array.from(wtBox.querySelectorAll('[data-dw-img]'));
      const wtBadge = el('noxDwBadge');
      const wtCaption = el('noxDwCaption');
      const wtToggle = el('noxDwToggle');
      const wtReplay = el('noxDwReplay');

      const WT_CAPTIONS = [
        'NOX SAMPLE AGREEMENT · TEMPLATES',
        'NOX SAMPLE AGREEMENT · DOCUMENT EDITOR',
        'NOX SAMPLE AGREEMENT · E-STAMP PREVIEW',
      ];

      let wIdx = 0;
      let wPaused = false;
      let wHover = false;
      let wFocus = false;
      let wOffscreen = true;
      let wTimer = null;

      function renderWtStep(idx) {
        wIdx = ((idx % wtSteps.length) + wtSteps.length) % wtSteps.length;
        wtSteps.forEach((btn, i) => {
          const on = i === wIdx;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        wtImgs.forEach((img, i) => {
          const on = i === wIdx;
          img.hidden = !on;
        });
        if (wtBadge) wtBadge.textContent = `Step 0${wIdx + 1} / 0${wtSteps.length}`;
        if (wtCaption) wtCaption.textContent = WT_CAPTIONS[wIdx] || '';
      }

      function syncWtTimer() {
        if (wTimer) {
          clearInterval(wTimer);
          wTimer = null;
        }
        if (wtToggle) {
          wtToggle.hidden = !motionAvailable();
          wtToggle.textContent = wPaused ? 'Play' : 'Pause';
          wtToggle.setAttribute('aria-pressed', wPaused ? 'true' : 'false');
        }
        if (motionAvailable() && !document.hidden && !wPaused && !wHover && !wFocus && !wOffscreen) {
          wTimer = setInterval(() => renderWtStep(wIdx + 1), 3800);
        }
      }

      wtSteps.forEach((btn, i) => {
        btn.addEventListener('click', () => {
          renderWtStep(i);
          syncWtTimer();
        });
      });

      wtToggle?.addEventListener('click', () => {
        if (!motionAvailable()) return;
        wPaused = !wPaused;
        syncWtTimer();
      });

      wtReplay?.addEventListener('click', () => {
        wPaused = false;
        wHover = false;
        wFocus = false;
        renderWtStep(0);
        syncWtTimer();
      });

      const wtSec = el('noxDesktopWalkthrough') || wtBox;
      wtSec.addEventListener('mouseenter', () => { wHover = true; syncWtTimer(); });
      wtSec.addEventListener('mouseleave', () => { wHover = false; syncWtTimer(); });
      wtSec.addEventListener('focusin', () => { wFocus = true; syncWtTimer(); });
      wtSec.addEventListener('focusout', (e) => {
        if (!e.relatedTarget || !wtSec.contains(e.relatedTarget)) {
          wFocus = false;
          syncWtTimer();
        }
      });

      document.addEventListener('visibilitychange', syncWtTimer);
      desktopMotion.addEventListener('change', syncWtTimer);

      if (hasObserver) {
        new IntersectionObserver((entries) => {
          wOffscreen = !entries[0].isIntersecting;
          syncWtTimer();
        }, { threshold: 0.2 }).observe(wtBox);
      }

      renderWtStep(0);
      syncWtTimer();
    }

    // Reveal the illustrations as they enter the viewport. Copy and primary actions remain stable.
    if (hasObserver) {
      const reveal = new IntersectionObserver((entries, observer) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          target.classList.add('is-inview');
          observer.unobserve(target);
        });
      }, { threshold: 0.15 });
      const targets = desktopRoot.querySelectorAll(
        '.nox-v-bento-visual, .nox-v-wf-shell, .nox-v-demo-viewer, .nox-v-priv-visual'
      );
      targets.forEach((target) => {
        if (!target.matches('.nox-v-wf-shell, .nox-v-priv-visual')) {
          target.classList.add('nox-scroll-reveal');
        }
        reveal.observe(target);
      });
    }
  }

  bindDesktopInteractions();
  desktopMq.addEventListener('change', bindDesktopInteractions);
})();
