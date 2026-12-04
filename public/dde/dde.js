(() => {
  'use strict';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Dismissible ProductAnnouncementBar
  const announceBar = document.getElementById('ddeAnnounceBar');
  const announceClose = document.getElementById('ddeAnnounceClose');
  if (announceClose && announceBar) {
    announceClose.addEventListener('click', () => {
      announceBar.hidden = true;
    });
  }

  // 2. AnimatedProductHero 8-Stage Sequence (Level 3 motion with offscreen pause & reduced-motion fallback)
  const heroBox = document.getElementById('ddeHeroJourney');
  const frames = Array.from(document.querySelectorAll('#ddeHeroStage .dde-j-frame'));
  const bars = Array.from(document.querySelectorAll('#ddeHeroBars .dde-bar-btn'));
  const stepLabel = document.getElementById('ddeHeroStepLabel');
  const toggleBtn = document.getElementById('ddeHeroToggle');
  const replayBtn = document.getElementById('ddeHeroReplay');

  const stageNames = [
    'Step 01/08 · Multiple Source Documents',
    'Step 02/08 · Document Organization',
    'Step 03/08 · Prepared Agreement',
    'Step 04/08 · Explicit Transfer Consent',
    'Step 05/08 · Verified Test Payment',
    'Step 06/08 · Illustrative E-Stamp Preview',
    'Step 07/08 · Electronic Signature',
    'Step 08/08 · Completed Sample Document',
  ];

  let heroIdx = prefersReduced ? frames.length - 1 : 0;
  let heroPlaying = !prefersReduced;
  let heroTimer = null;

  function renderHeroStage(index) {
    if (!frames.length) return;
    heroIdx = ((index % frames.length) + frames.length) % frames.length;
    frames.forEach((f, i) => f.classList.toggle('is-active', i === heroIdx));
    bars.forEach((b, i) => {
      b.classList.toggle('is-active', i === heroIdx);
      b.classList.toggle('is-done', i < heroIdx);
      b.setAttribute('aria-current', i === heroIdx ? 'step' : 'false');
    });
    if (stepLabel) stepLabel.textContent = stageNames[heroIdx] || '';
  }

  function updateToggleLabel() {
    if (!toggleBtn) return;
    toggleBtn.textContent = heroPlaying ? 'Pause' : 'Play';
    toggleBtn.setAttribute('aria-pressed', heroPlaying ? 'false' : 'true');
  }

  function stopHeroTimer() {
    if (heroTimer) {
      clearInterval(heroTimer);
      heroTimer = null;
    }
  }

  function startHeroTimer() {
    stopHeroTimer();
    if (!heroPlaying || prefersReduced || frames.length < 2) return;
    heroTimer = setInterval(() => {
      renderHeroStage((heroIdx + 1) % frames.length);
    }, 1250); // 8 frames × 1.25s = 10s loop
  }

  bars.forEach((bar, idx) => {
    bar.addEventListener('click', () => {
      heroPlaying = false;
      stopHeroTimer();
      updateToggleLabel();
      renderHeroStage(idx);
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      heroPlaying = !heroPlaying;
      updateToggleLabel();
      if (heroPlaying) {
        if (heroIdx === frames.length - 1) renderHeroStage(0);
        startHeroTimer();
      } else {
        stopHeroTimer();
      }
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      renderHeroStage(0);
      heroPlaying = true;
      updateToggleLabel();
      startHeroTimer();
    });
  }

  if (heroBox && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) stopHeroTimer();
          else if (heroPlaying) startHeroTimer();
        });
      },
      { threshold: 0.15 }
    );
    io.observe(heroBox);
  }

  renderHeroStage(heroIdx);
  updateToggleLabel();
  startHeroTimer();

  // 3. Local NOX Tool Search & Dialogs
  const searchInput = document.getElementById('ddeToolSearch');
  const resetBtn = document.getElementById('ddeToolReset');
  const emptyBox = document.getElementById('ddeSearchEmpty');
  const emptyResetBtn = document.getElementById('ddeEmptyReset');
  const emptyQuerySpan = document.getElementById('ddeEmptyQuery');
  const toolCards = Array.from(document.querySelectorAll('.dde-tool-card'));

  function applyFilter() {
    if (!searchInput) return;
    const raw = searchInput.value.trim();
    const q = raw.toLowerCase();
    let visibleCount = 0;

    toolCards.forEach((card) => {
      const hay = (card.getAttribute('data-search') || '').toLowerCase();
      const match = !q || hay.includes(q);
      card.hidden = !match;
      if (match) visibleCount++;
    });

    if (resetBtn) resetBtn.hidden = !raw;
    if (emptyBox) {
      emptyBox.hidden = visibleCount > 0;
      if (emptyQuerySpan) emptyQuerySpan.textContent = raw;
    }
  }

  function clearSearch() {
    if (!searchInput) return;
    searchInput.value = '';
    applyFilter();
    searchInput.focus();
  }

  if (searchInput) searchInput.addEventListener('input', applyFilter);
  if (resetBtn) resetBtn.addEventListener('click', clearSearch);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', clearSearch);

  const limitsDialog = document.getElementById('ddeLimitsDialog');
  document.querySelectorAll('[data-open-limits]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (limitsDialog && typeof limitsDialog.showModal === 'function') limitsDialog.showModal();
    });
  });

  const upcomingDialog = document.getElementById('ddeUpcomingDialog');
  const upcomingNameEl = document.getElementById('ddeUpcomingName');
  document.querySelectorAll('[data-upcoming-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (upcomingNameEl) upcomingNameEl.textContent = btn.getAttribute('data-upcoming-service') || 'This service';
      if (upcomingDialog && typeof upcomingDialog.showModal === 'function') upcomingDialog.showModal();
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = btn.closest('dialog');
      if (dlg && dlg.open) dlg.close();
    });
  });

  // 4. Reusable InteractiveProductTour Pilot (E-Stamp 5-Step Walkthrough + Upcoming Tabs)
  const tourTabs = Array.from(document.querySelectorAll('.dde-tour-tab'));
  const estampPanel = document.getElementById('ddeTourEstampPanel');
  const upcomingPanel = document.getElementById('ddeTourUpcomingPanel');
  const upcomingTitle = document.getElementById('ddeUpcomingTourTitle');
  const upcomingDesc = document.getElementById('ddeUpcomingTourDesc');
  const upcomingAction = document.getElementById('ddeUpcomingTourAction');

  const upcomingCopy = {
    esign: {
      title: 'E-Sign Interactive Walkthrough (Planned After Pilot Review)',
      desc: 'Walks through signer setup, sequential vs parallel signing order, signature placement canvas, and real-time webhook status badges. Uses fictional sample certificates only.',
      href: '#services',
      label: 'Back to Digital Services',
    },
    combined: {
      title: 'Combined E-Stamp + E-Sign Walkthrough (Planned After Pilot Review)',
      desc: 'Demonstrates unified checkout tying Stage A stamp issuance to Stage B e-sign dispatch without duplicate stamping if signing needs retry.',
      href: '#services',
      label: 'Back to Digital Services',
    },
    nox: {
      title: 'NOX LegalDesk PDF Assembly Tour (Available Directly in Workspace)',
      desc: 'Demonstrates local Merge, Split, Rearrange, Pagination, Legal Index, and Annexures completely in browser memory. Launch the live on-device PDF preflight tool now without login.',
      href: '/nox/',
      label: 'Open Live NOX Workspace →',
    },
    clm: {
      title: 'Contract Lifecycle Management (CLM) Walkthrough (Planned After Pilot Review)',
      desc: 'Demonstrates contract metadata registers, counterparty tracking, renewal alerts, and single-click execution initiation.',
      href: '#services',
      label: 'Back to Digital Services',
    },
  };

  const tourSteps = [
    {
      title: 'Select PDF locally in your browser',
      desc: 'Pick an agreement PDF on your device. Thrunox inspects page count and computes a SHA-256 fingerprint locally with zero bytes uploaded.',
    },
    {
      title: 'Enter jurisdiction, category & party details',
      desc: 'Complete guided stamping metadata (state, agreement type, consideration value, first and second party). Required inputs adapt dynamically.',
    },
    {
      title: 'Review itemized test sandbox estimate',
      desc: 'Backend validation returns an itemized duty and fee snapshot (mock ₹125 test fixture on staging). Any field change clears stale quotes cleanly.',
    },
    {
      title: 'Authorize transfer with explicit consent',
      desc: 'Unchecked consent discloses transfer recipient, SHA-256 document hash, and 7-day temporary cloud retention before uploading.',
    },
    {
      title: 'Preview illustrative SAMPLE-001 placement',
      desc: 'View how page-1 sample placement appears cleanly labeled SAMPLE ONLY. Live statutory certificate issuance activates post provider onboarding.',
    },
  ];

  const tourScreens = Array.from(document.querySelectorAll('.dde-tour-screen'));
  const tourDots = Array.from(document.querySelectorAll('.dde-tour-dot'));
  const tourStepBadge = document.getElementById('ddeTourStepBadge');
  const tourStepTitle = document.getElementById('ddeTourStepTitle');
  const tourStepDesc = document.getElementById('ddeTourStepDesc');
  const tourPrevBtn = document.getElementById('ddeTourPrev');
  const tourNextBtn = document.getElementById('ddeTourNext');
  const tourToggleBtn = document.getElementById('ddeTourToggle');
  const tourReplayBtn = document.getElementById('ddeTourReplay');

  let activeJourney = 'estamp';
  let tourIdx = 0;
  let tourAuto = false;
  let tourTimer = null;

  function renderTourStep(idx) {
    tourIdx = ((idx % tourSteps.length) + tourSteps.length) % tourSteps.length;
    const step = tourSteps[tourIdx];
    if (tourStepBadge) tourStepBadge.textContent = `E-Stamp Demo · Step ${tourIdx + 1} of ${tourSteps.length}`;
    if (tourStepTitle) tourStepTitle.textContent = step.title;
    if (tourStepDesc) tourStepDesc.textContent = step.desc;
    tourScreens.forEach((scr, i) => scr.classList.toggle('is-active', i === tourIdx));
    tourDots.forEach((d, i) => d.setAttribute('aria-current', i === tourIdx ? 'step' : 'false'));
    if (tourPrevBtn) tourPrevBtn.disabled = tourIdx === 0;
    if (tourNextBtn) tourNextBtn.disabled = tourIdx === tourSteps.length - 1;
  }

  function stopTourAuto() {
    tourAuto = false;
    if (tourTimer) {
      clearInterval(tourTimer);
      tourTimer = null;
    }
    if (tourToggleBtn) tourToggleBtn.textContent = 'Auto-Play';
  }

  function startTourAuto() {
    if (prefersReduced) return;
    stopTourAuto();
    tourAuto = true;
    if (tourToggleBtn) tourToggleBtn.textContent = 'Pause';
    tourTimer = setInterval(() => {
      if (tourIdx >= tourSteps.length - 1) {
        stopTourAuto();
      } else {
        renderTourStep(tourIdx + 1);
      }
    }, 3200);
  }

  tourTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const journey = tab.getAttribute('data-tour-journey') || 'estamp';
      activeJourney = journey;
      tourTabs.forEach((t) => t.setAttribute('aria-selected', t === tab ? 'true' : 'false'));
      stopTourAuto();

      if (journey === 'estamp') {
        if (estampPanel) estampPanel.hidden = false;
        if (upcomingPanel) upcomingPanel.hidden = true;
        renderTourStep(tourIdx);
      } else {
        if (estampPanel) estampPanel.hidden = true;
        if (upcomingPanel) upcomingPanel.hidden = false;
        const info = upcomingCopy[journey] || upcomingCopy.esign;
        if (upcomingTitle) upcomingTitle.textContent = info.title;
        if (upcomingDesc) upcomingDesc.textContent = info.desc;
        if (upcomingAction) {
          upcomingAction.href = info.href;
          upcomingAction.textContent = info.label;
        }
      }
    });
  });

  if (tourPrevBtn) tourPrevBtn.addEventListener('click', () => { stopTourAuto(); renderTourStep(tourIdx - 1); });
  if (tourNextBtn) tourNextBtn.addEventListener('click', () => { stopTourAuto(); renderTourStep(tourIdx + 1); });
  tourDots.forEach((dot, i) => dot.addEventListener('click', () => { stopTourAuto(); renderTourStep(i); }));
  if (tourToggleBtn) {
    tourToggleBtn.addEventListener('click', () => {
      if (tourAuto) stopTourAuto();
      else {
        if (tourIdx >= tourSteps.length - 1) renderTourStep(0);
        startTourAuto();
      }
    });
  }
  if (tourReplayBtn) {
    tourReplayBtn.addEventListener('click', () => {
      renderTourStep(0);
      if (!prefersReduced) startTourAuto();
    });
  }

  const tourSection = document.getElementById('product-tour');
  if (tourSection && 'IntersectionObserver' in window) {
    const tourIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && activeJourney === 'estamp') stopTourAuto();
        });
      },
      { threshold: 0.1 }
    );
    tourIo.observe(tourSection);
  }

  renderTourStep(0);
})();
