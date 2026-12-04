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

  // 4. Reusable InteractiveProductTour Engine (All 5 Complete Journeys)
  const tourTabs = Array.from(document.querySelectorAll('.dde-tour-tab'));
  const tourStepBadge = document.getElementById('ddeTourStepBadge');
  const tourStepTitle = document.getElementById('ddeTourStepTitle');
  const tourStepDesc = document.getElementById('ddeTourStepDesc');
  const tourDotsWrap = document.getElementById('ddeTourDots');
  const tourPrevBtn = document.getElementById('ddeTourPrev');
  const tourNextBtn = document.getElementById('ddeTourNext');
  const tourToggleBtn = document.getElementById('ddeTourToggle');
  const tourReplayBtn = document.getElementById('ddeTourReplay');
  const tourPrimaryCta = document.getElementById('ddeTourPrimaryCta');
  const tourMockTitle = document.getElementById('ddeTourMockTitle');
  const tourMockRef = document.getElementById('ddeTourMockRef');
  const tourMockBody = document.getElementById('ddeTourMockBody');

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'className') node.className = v;
      else if (k === 'style') node.setAttribute('style', v);
      else node.setAttribute(k, v);
    });
    children.forEach((c) => {
      if (typeof c === 'string') node.appendChild(document.createTextNode(c));
      else if (c) node.appendChild(c);
    });
    return node;
  }

  function makeDlBox(heading, rows, note, highlightGold = false) {
    const dl = el('dl', { className: 'dde-mock-dl thx-tabular' });
    rows.forEach(([k, v, strong]) => {
      dl.appendChild(el('dt', strong ? { style: 'font-weight:800;color:var(--thx-navy)' } : {}, [k]));
      dl.appendChild(el('dd', strong ? { style: 'font-weight:800;color:var(--thx-navy)' } : {}, [v]));
    });
    const box = el(
      'div',
      {
        className: 'dde-mock-box',
        style: highlightGold ? 'background:var(--thx-gold-soft);border-color:#d4bf98;' : '',
      },
      [el('strong', { style: 'display:block;color:var(--thx-navy);' }, [heading]), dl]
    );
    if (note) {
      box.appendChild(el('p', { style: 'margin:8px 0 0;font-size:.76rem;color:var(--thx-gold-deep);' }, [note]));
    }
    return box;
  }

  function makeSheetPreview(bannerLeft, bannerRight, docTitle, pageText, metaLine, footnote, tealMode = false) {
    const banner = el(
      'div',
      {
        className: tealMode ? 'dde-sign-box' : 'dde-sample-stamp-preview',
      },
      [el('span', {}, [bannerLeft]), el('span', {}, [bannerRight])]
    );
    const headerRow = el(
      'div',
      { style: 'display:flex;justify-content:space-between;gap:8px;font-size:.78rem;font-weight:800;color:var(--thx-navy);' },
      [el('span', {}, [docTitle]), el('span', { className: 'thx-mono', style: 'color:var(--thx-teal);' }, [pageText])]
    );
    const skeleton = el('div', { style: 'display:grid;gap:4px;margin-top:2px;', 'aria-hidden': 'true' }, [
      el('span', { style: 'display:block;height:7px;width:92%;background:var(--thx-bg-subtle);border-radius:4px;' }),
      el('span', { style: 'display:block;height:7px;width:78%;background:var(--thx-bg-subtle);border-radius:4px;' }),
    ]);
    return el('div', { className: 'dde-mock-box', style: 'background:#ffffff;display:grid;gap:10px;' }, [
      banner,
      el('div', { style: 'border-top:1px solid var(--thx-border);padding-top:10px;display:grid;gap:6px;' }, [
        headerRow,
        el('p', { style: 'margin:0;font-size:.78rem;color:var(--thx-muted);' }, [metaLine]),
        skeleton,
      ]),
      el('p', { style: 'margin:0;font-size:.78rem;color:var(--thx-muted);' }, [footnote]),
    ]);
  }

  const JOURNEYS = {
    estamp: {
      label: 'E-Stamp Demo',
      mockTitle: 'THRUNOX DDE · E-STAMP SAMPLE PREVIEW',
      ref: 'SAMPLE-001',
      ctaLabel: 'Try Real Local E-Stamp Preview →',
      ctaHref: '/e-stamp/',
      steps: [
        {
          title: 'Select PDF locally in your browser',
          desc: 'Pick an agreement PDF on your device. Thrunox inspects page count and computes a SHA-256 fingerprint locally with zero bytes uploaded.',
          render: () =>
            el(
              'div',
              { className: 'dde-mock-box', style: 'border-style:dashed;border-color:var(--thx-teal);background:var(--thx-teal-soft);' },
              [
                el('strong', { style: 'display:block;color:var(--thx-navy);margin-bottom:4px;' }, ['On-Device File Selection (0 Bytes Uploaded)']),
                el('div', { style: 'font:600 .8rem/1.45 var(--thx-font-mono);color:var(--thx-ink);' }, [
                  'Commercial_Lease_SAMPLE.pdf • 1.42 MB • 6 pages',
                  el('br'),
                  'SHA-256: 7d7e14eb091f4258… • Status: Validated Locally',
                ]),
              ]
            ),
        },
        {
          title: 'Enter jurisdiction, category & party details',
          desc: 'Complete guided stamping metadata (state, agreement type, consideration value, first and second party). Required inputs adapt clearly.',
          render: () =>
            makeDlBox('Jurisdiction & Party Inputs (Sample)', [
              ['State / Jurisdiction', 'Maharashtra'],
              ['Document Category', 'Commercial Lease Agreement'],
              ['Consideration Value', '₹2,50,000'],
              ['Parties', 'Sample Lessor LLP / Demo Tenant Co.'],
            ]),
        },
        {
          title: 'Review itemized test sandbox estimate',
          desc: 'Server validation returns an itemized duty and fee snapshot (mock ₹125 test fixture on staging). Editing inputs clears stale estimates cleanly.',
          render: () =>
            makeDlBox(
              'Itemized Test Sandbox Calculation',
              [
                ['Statutory Duty Fixture', '₹100.00'],
                ['Test Service Charge', '₹25.00'],
                ['Sample Testing Total', '₹125.00', true],
              ],
              'Testing fixture only — no money collected.',
              true
            ),
        },
        {
          title: 'Authorize transfer with explicit consent',
          desc: 'Unchecked consent discloses transfer recipient, SHA-256 document hash, and 7-day temporary cloud retention before uploading.',
          render: () =>
            el('div', { className: 'dde-mock-box' }, [
              el('strong', { style: 'display:block;color:var(--thx-navy);margin-bottom:6px;' }, ['Explicit Transfer Authorization']),
              el('ul', { style: 'margin:0 0 10px;padding-left:18px;font-size:.82rem;color:var(--thx-muted);display:grid;gap:3px;' }, [
                el('li', {}, ['Service: Digital E-Stamp Staging Preview']),
                el('li', {}, ['Document: Commercial_Lease_SAMPLE.pdf (SHA-256 bound)']),
                el('li', {}, ['Retention: Private customer portal (7-day temp copy target)']),
              ]),
              el('div', { style: 'font-size:.82rem;font-weight:700;color:var(--thx-navy);' }, [
                '☐ Consent starts unchecked until user explicitly agrees.',
              ]),
            ]),
        },
        {
          title: 'Preview illustrative SAMPLE-001 placement',
          desc: 'View how page-1 sample placement appears clearly labeled SAMPLE ONLY. Live statutory certificate issuance activates post provider onboarding.',
          render: () =>
            makeSheetPreview(
              'SAMPLE ONLY — PAGE 1 PLACEMENT PREVIEW',
              'REF SAMPLE-001',
              'COMMERCIAL LEASE AGREEMENT (SAMPLE)',
              'PAGE 1 / 6',
              'Parties: Sample Lessor LLP & Demo Tenant Co. • Fixture Value: ₹2,50,000',
              'Illustrative watermark preview confirmed on Page 1. Statutory stamp issuance activates post provider onboarding.'
            ),
        },
      ],
    },

    esign: {
      label: 'E-Sign Demo (Upcoming)',
      mockTitle: 'THRUNOX DDE · E-SIGN SAMPLE WORKFLOW',
      ref: 'SAMPLE-001',
      ctaLabel: 'Request E-Sign Enterprise Updates →',
      ctaHref: '/support/?topic=E-Sign',
      steps: [
        {
          title: 'Prepare agreement for electronic signatures',
          desc: 'Select a finalized agreement locally or from your prepared NOX brief before configuring signers (no uploaded draft until explicit consent).',
          render: () =>
            el('div', { className: 'dde-mock-box', style: 'border-color:var(--thx-teal);background:var(--thx-teal-soft);' }, [
              el('strong', { style: 'display:block;color:var(--thx-navy);margin-bottom:4px;' }, ['Agreement Ready for Signer Setup (Sample)']),
              el('div', { style: 'font:600 .8rem/1.4 var(--thx-font-mono);' }, ['Service_Agreement_SAMPLE.pdf • 8 pages • SHA-256 Verified']),
            ]),
        },
        {
          title: 'Configure signers and signing sequence',
          desc: 'Assign signer roles, contact email, and sequential vs parallel execution order before dispatch.',
          render: () =>
            makeDlBox('Sample Signer Sequence', [
              ['Signer 01 (Sequential)', 'Authorized Signatory — Sample Vendor Pvt Ltd'],
              ['Signer 02 (Sequential)', 'Director — Demo Client Co.'],
              ['Routing Policy', 'Signer 02 notifies after Signer 01 completes'],
            ]),
        },
        {
          title: 'Position signature & date anchor zones',
          desc: 'Define structured signature placement coordinates cleanly on the execution page without overlapping body clauses.',
          render: () =>
            el('div', { className: 'dde-anchor-canvas' }, [
              el('strong', { style: 'font-size:.86rem;color:var(--thx-navy);' }, ['Page 8 · Signature Placement Zones (Sample)']),
              el('div', { className: 'dde-sign-box' }, [
                el('span', {}, ['SIGNER 01 BOX · COORDS (X:72, Y:540)']),
                el('span', {}, ['ANCHORED']),
              ]),
              el('div', { className: 'dde-sign-box' }, [
                el('span', {}, ['SIGNER 02 BOX · COORDS (X:330, Y:540)']),
                el('span', {}, ['ANCHORED']),
              ]),
            ]),
        },
        {
          title: 'Authorize signer dispatch with explicit consent',
          desc: 'Transferring the document to licensed signing infrastructure requires explicit unchecked customer consent and order verification.',
          render: () =>
            makeDlBox(
              'Signing Dispatch Readiness (Upcoming)',
              [
                ['Consent Requirement', 'Unchecked until customer confirms transfer'],
                ['Status Notifications', 'Portal timeline + optional opted-in WhatsApp'],
                ['Availability Status', 'Upcoming after provider onboarding'],
              ],
              'Sample workflow only — zero external signing requests sent.'
            ),
        },
        {
          title: 'Signed audit trail & SAMPLE-001 preview',
          desc: 'Review completed signature verification records and download the signed PDF plus audit summary from your portal.',
          render: () =>
            makeSheetPreview(
              'SAMPLE ONLY — ELECTRONIC SIGNATURE TRAIL',
              'REF SAMPLE-001',
              'EXECUTED SERVICE AGREEMENT (SAMPLE)',
              'UPCOMING',
              'Signer 01 Completed → Signer 02 Completed → Audit Certificate Linked',
              'Illustrative representation only. Licensed e-sign dispatch activates post provider integration.',
              true
            ),
        },
      ],
    },

    combined: {
      label: 'Combined Execution (Upcoming)',
      mockTitle: 'THRUNOX DDE · COMBINED STAMP + SIGN',
      ref: 'SAMPLE-001',
      ctaLabel: 'Enquire About Combined Workflow →',
      ctaHref: '/support/?topic=Combined',
      steps: [
        {
          title: 'One prepared PDF for stamp and signatures',
          desc: 'Use a single prepared PDF inside one connected workflow rather than downloading and re-uploading between disconnected tools.',
          render: () =>
            makeDlBox('Combined Package Setup (Sample)', [
              ['Source Document', 'Founders_Agreement_SAMPLE.pdf (14 pages)'],
              ['Selected Workflow', 'Stage A (E-Stamp) + Stage B (E-Sign)'],
              ['Document Integrity', 'Single SHA-256 bound across both stages'],
            ]),
        },
        {
          title: 'Configure duty inputs & signer list together',
          desc: 'Provide state jurisdiction metadata and party signer assignments in one structured intake flow.',
          render: () =>
            makeDlBox('Unified Execution Intake', [
              ['Stage A Jurisdiction', 'Karnataka · Duty Fixture Preview'],
              ['Stage B Signers', '3 Signatories (Parallel Post-Stamp)'],
              ['Single Order Reference', 'SAMPLE-001'],
            ]),
        },
        {
          title: 'Review consolidated order summary',
          desc: 'Inspect duty fixture + signing charges in one unified breakdown before authorization.',
          render: () =>
            makeDlBox(
              'Consolidated Sandbox Summary (Sample)',
              [
                ['E-Stamp Fixture Component', 'Test Duty Fixture'],
                ['E-Sign Component', 'Upcoming Integration'],
                ['Payment Protection', 'Verified prior to Stage A trigger'],
              ],
              'Upcoming workflow — illustrative breakdown only.',
              true
            ),
        },
        {
          title: 'Stage A E-Stamp locks cleanly before Stage B',
          desc: 'If signing requires an invite retry later, Stage A stamp artefacts remain preserved without triggering duplicate stamping.',
          render: () =>
            el('div', { className: 'dde-mock-box' }, [
              el('strong', { style: 'display:block;color:var(--thx-navy);margin-bottom:8px;' }, ['Retry-Safe State Preservation']),
              el('div', { style: 'display:grid;gap:6px;font:600 .78rem/1.35 var(--thx-font-mono);' }, [
                el('div', { className: 'dde-sign-box' }, ['STAGE A · E-STAMP ISSUED', 'LOCKED / PROTECTED']),
                el('div', { style: 'padding:8px 10px;border-radius:8px;background:var(--thx-gold-soft);border:1px solid #d4bf98;color:var(--thx-gold-deep);' }, [
                  'STAGE B · E-SIGN RETRYABLE WITHOUT STAMP DUPLICATION',
                ]),
              ]),
            ]),
        },
        {
          title: 'Unified completed document & receipt',
          desc: 'Deliver stamped and signed agreement in one order record (`SAMPLE-001`).',
          render: () =>
            makeSheetPreview(
              'SAMPLE ONLY — STAMPED + SIGNED BUNDLE',
              'REF SAMPLE-001',
              'COMBINED EXECUTION ARCHIVE (SAMPLE)',
              'STAGE A + B',
              'Stamp Reference Recorded • All Signatures Verified • Invoice Attached',
              'Upcoming unified capability following licensed E-Stamp + E-Sign integration.'
            ),
        },
      ],
    },

    nox: {
      label: 'NOX LegalDesk · On-Device',
      mockTitle: 'NOX LEGALDESK · BROWSER MEMORY WORKSPACE',
      ref: '0 BYTES SENT',
      ctaLabel: 'Open NOX Workspace →',
      ctaHref: '/nox/',
      steps: [
        {
          title: 'Load source PDFs purely inside browser memory',
          desc: 'Select up to 20 desktop PDFs (40 MB/file, 100 MB combined) with zero sign-in and zero network uploads.',
          render: () =>
            el('div', { className: 'dde-mock-box', style: 'border-style:dashed;border-color:var(--thx-teal);background:var(--thx-teal-soft);' }, [
              el('strong', { style: 'display:block;color:var(--thx-navy);margin-bottom:6px;' }, ['3 Local Files Queued in Browser RAM']),
              el('div', { className: 'dde-j-chips' }, [
                el('span', { className: 'dde-mini-doc' }, ['01_Application.pdf (6p)']),
                el('span', { className: 'dde-mini-doc' }, ['02_Affidavit.pdf (4p)']),
                el('span', { className: 'dde-mini-doc' }, ['03_Exhibits.pdf (14p)']),
              ]),
            ]),
        },
        {
          title: 'Arrange order, rotate & organize pages',
          desc: 'Verify individual page thumbnails locally using self-hosted pdfjs-6.5.438 before assembling your legal brief.',
          render: () =>
            makeDlBox('Page Preflight Summary', [
              ['Combined Pages', '24 pages verified locally'],
              ['Signature Check', 'Existing cryptographic markers preserved/warned'],
              ['Upload Traffic', '0 Bytes Transmitted'],
            ]),
        },
        {
          title: 'Configure deterministic legal pagination',
          desc: 'Apply start numbering cleanly and exclude cover/index pages so annexure pagination matches your legal index.',
          render: () =>
            makeDlBox('Pagination Configuration (Planned Export Builder)', [
              ['Body Range', 'Pages 2–24 numbered continuously'],
              ['Excluded Front Matter', 'Cover + Index sheets preserved cleanly'],
              ['Placement', 'Top-right court margin'],
            ]),
        },
        {
          title: 'Build editable legal index & PDF bookmarks',
          desc: 'Keep page ranges synchronized with your table of contents and clickable outline destinations whenever pages shift.',
          render: () =>
            makeDlBox('Automated Legal Index Preview (Sample)', [
              ['1. Main Application', 'Pages 01 – 06'],
              ['2. Supporting Affidavit', 'Pages 07 – 10'],
              ['3. Annexures A–C', 'Pages 11 – 24'],
            ]),
        },
        {
          title: 'Download locally or continue to E-Stamp',
          desc: 'Keep the final PDF entirely on your device, or pass it with explicit consent into E-Stamp preview.',
          render: () =>
            makeSheetPreview(
              'ON-DEVICE WORKSPACE · NO ACCOUNT REQUIRED',
              '0 BYTES UPLOADED',
              'LOCAL BRIEF PREFLIGHT READY',
              '24 PAGES',
              'Live PDF inspection & SHA-256 checksum active today at /nox/',
              'Preflight inspector works live right now; full multi-file PDF write builders unlock under scheduled NOX rollout.',
              true
            ),
        },
      ],
    },

    clm: {
      label: 'Contract Management (Upcoming)',
      mockTitle: 'THRUNOX DDE · SAMPLE CONTRACT REGISTER',
      ref: 'SAMPLE-001',
      ctaLabel: 'Discuss Enterprise CLM Needs →',
      ctaHref: '/support/?topic=CLM',
      steps: [
        {
          title: 'Capture agreement record & key dates',
          desc: 'Store structured counterparty metadata, effective dates, and renewal windows inside one organized register.',
          render: () =>
            makeDlBox('Sample Agreement Record', [
              ['Reference ID', 'SAMPLE-001'],
              ['Agreement Title', 'Master Services Agreement (Sample Co.)'],
              ['Renewal Window', '15 Nov 2027 (Reminder Target)'],
            ]),
        },
        {
          title: 'Keep parties & execution history visible',
          desc: 'See counterparty names, draft versions, and stamp/signature state without hunting across email folders.',
          render: () =>
            makeDlBox('Execution Status Tracking (Sample)', [
              ['Counterparty', 'Sample Logistics LLP'],
              ['Stamp Stage', 'Illustrative Fixture Attached'],
              ['Sign Stage', 'Upcoming Connected Execution'],
            ]),
        },
        {
          title: 'Flag renewals & pending signatures early',
          desc: 'Filter upcoming expiries and pending counterparty actions in one clear dashboard view.',
          render: () =>
            el('div', { className: 'dde-mock-box' }, [
              el('strong', { style: 'display:block;color:var(--thx-navy);margin-bottom:8px;' }, ['Portfolio Status Summary (Sample Data)']),
              el('div', { style: 'display:grid;gap:6px;font-size:.82rem;' }, [
                el('div', { className: 'dde-file-row' }, [el('span', {}, ['SAMPLE-001 · Master Services']), el('strong', { style: 'color:var(--thx-teal);' }, ['Active · 2027'])]),
                el('div', { className: 'dde-file-row' }, [el('span', {}, ['SAMPLE-002 · Office Lease']), el('strong', { style: 'color:var(--thx-gold-deep);' }, ['Renewal Window'])]),
              ]),
            ]),
        },
        {
          title: 'Launch renewal execution from register',
          desc: 'Initiate follow-on amendment stamping or signing directly from an existing agreement record when integrated.',
          render: () =>
            makeSheetPreview(
              'SAMPLE ONLY — CONNECTED CONTRACT REGISTER',
              'REF SAMPLE-001',
              'RENEWAL EXECUTION READY (SAMPLE)',
              'UPCOMING CLM',
              'Metadata Pre-Filled from Register • Ready for Amendment E-Stamp / E-Sign',
              'Upcoming enterprise CLM release; designed cleanly around existing Thrunox order architecture.'
            ),
        },
      ],
    },
  };

  let activeJourney = 'estamp';
  let tourIdx = 0;
  let tourAuto = false;
  let tourTimer = null;

  function renderTourDots(total) {
    if (!tourDotsWrap) return;
    tourDotsWrap.replaceChildren();
    for (let i = 0; i < total; i++) {
      const btn = el(
        'button',
        {
          type: 'button',
          className: 'dde-tour-dot',
          'aria-current': i === tourIdx ? 'step' : 'false',
        },
        [String(i + 1).padStart(2, '0')]
      );
      btn.addEventListener('click', () => {
        stopTourAuto();
        renderTourStep(i);
      });
      tourDotsWrap.appendChild(btn);
    }
  }

  function renderTourStep(idx) {
    const j = JOURNEYS[activeJourney] || JOURNEYS.estamp;
    const total = j.steps.length;
    tourIdx = ((idx % total) + total) % total;
    const step = j.steps[tourIdx];

    if (tourStepBadge) tourStepBadge.textContent = `${j.label} · Step ${tourIdx + 1} of ${total}`;
    if (tourStepTitle) tourStepTitle.textContent = step.title;
    if (tourStepDesc) tourStepDesc.textContent = step.desc;
    if (tourMockTitle) tourMockTitle.textContent = j.mockTitle;
    if (tourMockRef) tourMockRef.textContent = j.ref;
    if (tourPrimaryCta) {
      const isNoxRoute = window.location.pathname.startsWith('/nox');
      tourPrimaryCta.href = isNoxRoute && activeJourney === 'nox' ? '#nox-workbench' : j.ctaHref;
      tourPrimaryCta.textContent = isNoxRoute && activeJourney === 'nox' ? 'Use Live NOX Workbench Above ↑' : j.ctaLabel;
    }

    if (tourMockBody) {
      const wrap = el('div', { className: 'dde-tour-screen is-active dde-tour-canvas' }, [step.render()]);
      tourMockBody.replaceChildren(wrap);
    }

    renderTourDots(total);
    if (tourPrevBtn) tourPrevBtn.disabled = tourIdx === 0;
    if (tourNextBtn) tourNextBtn.disabled = tourIdx === total - 1;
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
      const j = JOURNEYS[activeJourney] || JOURNEYS.estamp;
      if (tourIdx >= j.steps.length - 1) stopTourAuto();
      else renderTourStep(tourIdx + 1);
    }, 3200);
  }

  function selectTourJourney(journeyKey) {
    const key = JOURNEYS[journeyKey] ? journeyKey : 'estamp';
    activeJourney = key;
    stopTourAuto();
    tourTabs.forEach((t) => {
      t.setAttribute('aria-selected', t.getAttribute('data-tour-journey') === key ? 'true' : 'false');
    });
    const j = JOURNEYS[key];
    renderTourStep(prefersReduced ? j.steps.length - 1 : 0);
  }

  tourTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      selectTourJourney(tab.getAttribute('data-tour-journey'));
    });
  });

  if (tourPrevBtn) tourPrevBtn.addEventListener('click', () => { stopTourAuto(); renderTourStep(tourIdx - 1); });
  if (tourNextBtn) tourNextBtn.addEventListener('click', () => { stopTourAuto(); renderTourStep(tourIdx + 1); });
  if (tourToggleBtn) {
    tourToggleBtn.addEventListener('click', () => {
      if (tourAuto) stopTourAuto();
      else {
        const j = JOURNEYS[activeJourney] || JOURNEYS.estamp;
        if (tourIdx >= j.steps.length - 1) renderTourStep(0);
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
  if (tourSection) {
    tourSection.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        stopTourAuto();
        const j = JOURNEYS[activeJourney] || JOURNEYS.estamp;
        if (tourIdx < j.steps.length - 1) renderTourStep(tourIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        stopTourAuto();
        if (tourIdx > 0) renderTourStep(tourIdx - 1);
      }
    });
    if ('IntersectionObserver' in window) {
      const tourIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) stopTourAuto();
          });
        },
        { threshold: 0.1 }
      );
      tourIo.observe(tourSection);
    }
  }

  document.querySelectorAll('[data-open-tour]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-open-tour') || 'estamp';
      selectTourJourney(target);
      if (tourSection) tourSection.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    });
  });

  renderTourStep(prefersReduced ? JOURNEYS.estamp.steps.length - 1 : 0);

  // 5. Promotion A Subtle Pipeline Step Highlighting (pauses offscreen)
  const pipeNodes = Array.from(document.querySelectorAll('.dde-pipe-node'));
  const pipeSection = document.getElementById('showcase-connected');
  let pipeTimer = null;
  let pipeIdx = 0;

  function setPipeActive(i) {
    pipeIdx = i % pipeNodes.length;
    pipeNodes.forEach((n, idx) => n.classList.toggle('is-highlight', idx === pipeIdx));
  }

  if (pipeNodes.length > 0 && pipeSection && !prefersReduced && 'IntersectionObserver' in window) {
    const pipeIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !pipeTimer) {
            pipeTimer = setInterval(() => setPipeActive(pipeIdx + 1), 1600);
          } else if (!entry.isIntersecting && pipeTimer) {
            clearInterval(pipeTimer);
            pipeTimer = null;
          }
        });
      },
      { threshold: 0.2 }
    );
    pipeIo.observe(pipeSection);
  }

  // 6. AudienceUseCases Switcher (§8)
  const AUDIENCES = {
    advocates: {
      title: 'Prepare clean indexed court and tribunal bundles without uploading client PDFs.',
      bullets: [
        'Inspect client filings, affidavits, and annexures inside browser memory (0 bytes uploaded).',
        'Verify page ordering, continuous numbering structure, and SHA-256 integrity prior to submission.',
        'Transition smoothly to E-Stamp staging preview for vakalatnamas or fee agreements with explicit consent.',
      ],
      recommended: 'Recommended now: NOX LegalDesk Preflight (Free) + E-Stamp Staging Preview',
      ctaLabel: 'Open NOX LegalDesk →',
      ctaHref: '/nox/',
      mockHeading: 'COUNSEL FILING BUNDLE (SAMPLE)',
      mockRows: [
        ['Document Packet', 'Written_Statement_SAMPLE.pdf (28p)'],
        ['Local Privacy Mode', '0 Bytes Uploaded • No Sign-In'],
        ['Execution Ready', 'Explicit Consent E-Stamp Handoff'],
      ],
    },
    corporate: {
      title: 'Standardize contract preparation, stamping requests, and order accountability.',
      bullets: [
        'Review state-wise test fee structures before moving agreements out of legal review.',
        'Track saved drafts and completion status inside customer portals under authenticated RLS isolation.',
        'Coordinate volume execution onboarding and upcoming CLM rollout through dedicated Enterprise Support.',
      ],
      recommended: 'Recommended now: E-Stamp Staging Preview + Enterprise Support Desk',
      ctaLabel: 'Speak With Enterprise Support →',
      ctaHref: '/support/?topic=Corporate%20Legal',
      mockHeading: 'ENTERPRISE LEGAL WORKSPACE (SAMPLE)',
      mockRows: [
        ['Contract Record', 'Master_Vendor_MSA_SAMPLE.pdf'],
        ['Access Control', 'Private Account Vault + Explicit Consent'],
        ['Upcoming Modules', 'E-Sign • Combined Flow • Contract Register'],
      ],
    },
    startups: {
      title: 'Move founder agreements, leases, and commercial NDAs from draft to execution cleanly.',
      bullets: [
        'Organize agreement PDFs and supporting ID schedules locally with free NOX browser tools.',
        'Preview E-Stamp placement cleanly on Page 1 before submitting execution requests.',
        'Monitor milestone-free customer order timelines with email, portal, and opted-in WhatsApp status fallback.',
      ],
      recommended: 'Recommended now: E-Stamp Staging Preview + NOX Free Tools',
      ctaLabel: 'Start E-Stamp Preview →',
      ctaHref: '/e-stamp/',
      mockHeading: 'COMMERCIAL LEASE WORKFLOW (SAMPLE)',
      mockRows: [
        ['Agreement Type', 'Commercial Lease · Maharashtra Fixture'],
        ['Test Quote Fixture', '₹125.00 (Testing Only — No Charge)'],
        ['Drafts & Tracking', 'Saved under Customer Drafts Portal'],
      ],
    },
    individuals: {
      title: 'Inspect personal agreements privately without creating unnecessary accounts.',
      bullets: [
        'Merge or review rental agreements and annexures directly on your own phone or laptop.',
        'See exact transparent test duty breakdowns and Page-1 stamp preview positioning before consenting.',
        'Receive clear status updates via email and portal without sharing Aadhaar or OTPs on demo screens.',
      ],
      recommended: 'Recommended now: NOX Free PDF Tools (No Sign-In) + E-Stamp Preview',
      ctaLabel: 'Explore Free PDF Tools →',
      ctaHref: '/nox/',
      mockHeading: 'RESIDENTIAL RENTAL AGREEMENT (SAMPLE)',
      mockRows: [
        ['Privacy Rule', 'Stay Local Until You Authorize Execution'],
        ['Sample Reference', 'SAMPLE-001 (No Statutory Issuance Yet)'],
        ['Notifications', 'Email & Portal Fallback + Optional Opt-In'],
      ],
    },
  };

  const audTabs = Array.from(document.querySelectorAll('.dde-audience-btn'));
  const audTitle = document.getElementById('ddeAudienceTitle');
  const audList = document.getElementById('ddeAudienceBullets');
  const audRec = document.getElementById('ddeAudienceRec');
  const audCta = document.getElementById('ddeAudienceCta');
  const audMock = document.getElementById('ddeAudienceMock');

  function renderAudience(key) {
    const data = AUDIENCES[key] || AUDIENCES.advocates;
    audTabs.forEach((btn) => {
      btn.setAttribute('aria-selected', btn.getAttribute('data-audience') === key ? 'true' : 'false');
    });
    if (audTitle) audTitle.textContent = data.title;
    if (audRec) audRec.textContent = data.recommended;
    if (audCta) {
      audCta.href = data.ctaHref;
      audCta.textContent = data.ctaLabel;
    }
    if (audList) {
      audList.replaceChildren(...data.bullets.map((b) => el('li', {}, [b])));
    }
    if (audMock) {
      audMock.replaceChildren(makeDlBox(data.mockHeading, data.mockRows, 'SAMPLE DEMONSTRATION ONLY'));
    }
  }

  audTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      renderAudience(btn.getAttribute('data-audience'));
    });
  });

  if (audTabs.length > 0) renderAudience('advocates');
})();
