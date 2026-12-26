(() => {
  'use strict';

  // Clean up any previous initialization to guarantee zero duplicate listeners or animation frames
  if (typeof window.__noxRev5Cleanup === 'function') {
    window.__noxRev5Cleanup();
  }
  const ac = new AbortController();
  const { signal } = ac;

  // Service selector with live portal routes
  const icons = ['\u25a4', '\u25c8', '\u2712', '\u21c4'];
  const services = [
    [
      'Prepare an Agreement',
      'Choose from 259 ready templates across 27 albums, insert AI-assisted clauses, or create an open document.',
      'Browse Templates',
      '/nox/templates/'
    ],
    [
      'E-Stamp a Document',
      'Apply appropriate stamp duty through the live E-Stamp execution portal.',
      'Proceed to E-Stamping',
      '/e-stamp/'
    ],
    [
      'E-Sign a Document',
      'Upload a PDF, preview signature placement, and send an agreement for electronic signature.',
      'Proceed to E-Signing',
      '/nox/demo/?mode=upload'
    ],
    [
      'E-Stamp & E-Sign',
      'Stamp first and continue to electronic signature in one combined workflow.',
      'E-Stamp & E-Sign',
      '/nox/demo/?mode=upload'
    ]
  ];
  const shortServices = ['Prepare', 'E-Stamp', 'E-Sign', 'E-Stamp & E-Sign'];

  const serviceStrip = document.getElementById('serviceStrip');
  const serviceDetail = document.getElementById('serviceDetail');

  function selectService(i) {
    serviceStrip.innerHTML = shortServices
      .map((label, j) => `<button type="button" data-select-service="${j}" class="${j === i ? 'chosen' : ''}" aria-pressed="${j === i}"><span aria-hidden="true">${icons[j]}</span> ${label}</button>`)
      .join('');
    const [title, desc, cta, href] = services[i];
    serviceDetail.innerHTML = `<div><strong>${title}</strong><p>${desc}</p></div><a class="rev5-btn rev5-primary" href="${href}">${cta}</a>`;
  }
  selectService(0);

  // "See how it works" workflow modal
  const steps = [
    [
      'Prepare your document',
      'Choose from 259 predefined templates, insert AI-assisted clauses directly into your contract, edit fields, or upload an existing PDF. Start standalone or continue to execution.'
    ],
    [
      'Apply digital stamp',
      'Select the applicable state, instrument and stamp duty. Review the details before proceeding. This step is optional unless required.'
    ],
    [
      'Sign the agreement',
      'Set signatories and the required signature method. If stamping is required, complete it before signing.'
    ],
    [
      'Track & manage',
      'Monitor status, download completed documents, and retain your own records.'
    ]
  ];

  let modalStep = 0;
  let previousFocus = null;
  const modal = document.getElementById('modal');
  const modalBody = document.getElementById('modalContent');
  const modalTitle = document.getElementById('modalTitle');
  const modalSub = document.getElementById('modalSub');

  function openModal() {
    previousFocus = document.activeElement;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.rev5-close').focus();
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (previousFocus) previousFocus.focus();
  }

  function showDemo(n = 0) {
    modalStep = n;
    modalTitle.textContent = 'From document to execution';
    modalSub.textContent = 'Interactive preview \u00b7 sample data only';
    renderDemo();
    openModal();
  }

  function renderDemo() {
    const labels = ['Prepare', 'E-Stamp', 'E-Sign', 'Track'];
    const docExtra = modalStep === 1
      ? '<div class="stamp">E-STAMP &middot; SAMPLE ONLY</div>'
      : '';
    const docFooter = modalStep === 2
      ? '<div class="signature">Sample signature</div>'
      : modalStep === 3
        ? '<div class="stamp">COMPLETED &middot; DEMO</div>'
        : '<p>Editable agreement fields</p><span class="ai-pill">&#10022; AI Clause Assist available</span>';

    modalBody.innerHTML = `
      <div class="rev5-tabs">${labels.map((s, i) => `<button type="button" data-step="${i}" class="${i === modalStep ? 'selected' : ''}" aria-pressed="${i === modalStep}">${s}</button>`).join('')}</div>
      <div class="rev5-stage">
        <div>
          <h3>${steps[modalStep][0]}</h3>
          <p>${steps[modalStep][1]}</p>
        </div>
        <div class="rev5-doc">
          ${docExtra}
          <h4>Service Agreement</h4>
          <p>Reference: NOX-DEMO-001</p>
          <div class="lines"></div>
          <p>Contract value: &#8377;1,80,000</p>
          ${docFooter}
        </div>
      </div>
      <div class="rev5-demo-controls">
        <small>Explore independently or combine activities.</small>
        <button type="button" class="rev5-btn rev5-primary" data-next>${modalStep === 3 ? 'Restart preview' : 'Next step \u2192'}</button>
      </div>`;
  }

  // NOX Studio — 7 screens (3 under Prepare including NEW AI Clause Assist + E-Stamp + E-Sign + Track & Manage + Your Choice)
  const studioNames = [
    'PREPARE \u00b7 TEMPLATES',
    'PREPARE \u00b7 AI ASSIST',
    'PREPARE \u00b7 PDF EDITOR',
    'E-STAMP',
    'E-SIGN',
    'TRACK & MANAGE',
    'YOUR CHOICE'
  ];
  const stageColors = [
    { rgb: '228, 193, 126', orb: 'rgba(228, 193, 126, 0.22)', orb2: 'rgba(45, 212, 191, 0.16)' }, // Templates - Antique Gold
    { rgb: '235, 190, 95',  orb: 'rgba(235, 190, 95, 0.24)',  orb2: 'rgba(228, 193, 126, 0.14)' }, // AI Assist - Warm Gold
    { rgb: '56, 189, 248',  orb: 'rgba(56, 189, 248, 0.20)',  orb2: 'rgba(14, 116, 144, 0.16)' },  // PDF Editor - Sky/Teal
    { rgb: '16, 185, 129',  orb: 'rgba(16, 185, 129, 0.22)',  orb2: 'rgba(212, 175, 55, 0.16)' },  // E-Stamp - Emerald
    { rgb: '45, 212, 191',  orb: 'rgba(45, 212, 191, 0.20)',  orb2: 'rgba(2, 132, 199, 0.15)' },   // E-Sign - Cyan/Teal
    { rgb: '169, 197, 168', orb: 'rgba(169, 197, 168, 0.20)', orb2: 'rgba(228, 193, 126, 0.15)' }, // Track - Sage
    { rgb: '228, 193, 126', orb: 'rgba(228, 193, 126, 0.22)', orb2: 'rgba(45, 212, 191, 0.16)' }   // Your Choice - Antique Gold
  ];
  const stageFirstFrame = [0, 3, 4, 5]; // index of first frame for each of the 4 bottom tabs
  const studioStages = [0, 0, 0, 1, 2, 3, -1]; // maps each of the 7 frames to the 4 bottom tabs (-1 = Your choice)

  const studioScenes = [
    // Frame 0: Prepare — Templates
    `<div class="template-fan">
      <div class="tpl tpl-one"><small>LEGAL</small><strong>NDA Agreement</strong><div class="paper-lines"></div></div>
      <div class="tpl tpl-two"><small>PROPERTY</small><strong>Lease Deed</strong><div class="paper-lines"></div></div>
      <div class="tpl tpl-three" id="tplPicked"><small>CONTRACT</small><strong>Service Agreement</strong><div class="paper-lines"></div><span class="paper-ready">Ready to edit</span></div>
    </div>`,

    // Frame 1: Prepare — NEW AI Clause Assist (contract text insertion)
    `<div class="ai-assist-preview">
      <div class="ai-prompt-bar">
        <span class="ai-sparkle" aria-hidden="true">&#10022;</span>
        <span class="ai-prompt-text">&ldquo;Insert a 15-day cure &amp; breach notice clause&rdquo;</span>
        <span class="ai-prompt-tag">AI ASSIST</span>
      </div>
      <div class="ai-paper">
        <div class="ai-paper-head">
          <strong>Service Agreement</strong>
          <small>DRAFT &middot; DEMO</small>
        </div>
        <div class="ai-paper-lines"></div>
        <div class="ai-inserted-clause">
          <div class="ai-inserted-label"><span>&#10022; AI INSERTED TEXT</span><span>SAMPLE</span></div>
          <p>Either Party may cure a material breach within 15 days of written notice before termination.<span class="ai-caret" aria-hidden="true"></span></p>
        </div>
        <div class="ai-paper-actions">
          <span class="ai-chip primary" id="aiInsertBtn">Insert into draft</span>
          <span class="ai-chip">Edit wording</span>
          <span class="ai-chip-note">Review before use</span>
        </div>
      </div>
    </div>`,

    // Frame 2: Prepare — PDF Editor
    `<div class="studio-paper">
      <div class="paper-heading"><strong>Service Agreement</strong><small>EDITING PDF</small></div>
      <div class="paper-lines"></div>
      <div class="paper-fields">
        <div id="fieldAmt">CONTRACT VALUE<strong>&#8377;1,80,000</strong></div>
        <div id="fieldDate">EFFECTIVE DATE<strong>01 Jan 2027</strong></div>
      </div>
      <div class="paper-edit">Editable contract fields</div>
    </div>`,

    // Frame 3: E-Stamp (with 3D spring seal + cursor click + emerald glow)
    `<div class="paper-wrap">
      <div class="studio-paper" id="estampPaper">
        <div class="paper-stamp">INDIA NON JUDICIAL &middot; E-STAMP<br><strong>&#8377;500</strong><small> SAMPLE ONLY</small></div>
        <div class="paper-heading"><strong>Service Agreement</strong></div>
        <div class="paper-lines"></div>
        <div class="paper-edit paper-stamp-btn" id="reviewStampBtn">Review stamp details</div>
        <svg class="rev5-stamp-seal" id="stampSeal" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="54" fill="rgba(240, 232, 215, 0.96)" stroke="#059669" stroke-width="4"/>
          <circle cx="60" cy="60" r="46" fill="none" stroke="#c99a45" stroke-width="1.5" stroke-dasharray="4 3"/>
          <text x="60" y="45" text-anchor="middle" fill="#8f651b" font-size="9" font-weight="800" letter-spacing="1.2">SAMPLE ONLY</text>
          <text x="60" y="65" text-anchor="middle" fill="#065f46" font-size="14" font-weight="800" letter-spacing="1">E-STAMP</text>
          <text x="60" y="81" text-anchor="middle" fill="#334155" font-size="7.2" font-weight="700" letter-spacing="0.8">&#8377;500 DEMO SEAL</text>
        </svg>
      </div>
    </div>`,

    // Frame 4: E-Sign (animated SVG signature draw)
    `<div class="studio-paper">
      <div class="paper-heading"><strong>Service Agreement</strong><span class="esign-badge" id="esignBadge">&#10003; SIGNED</span></div>
      <div class="paper-lines"></div>
      <svg class="rev5-sig-svg" viewBox="0 0 220 44" fill="none" aria-hidden="true">
        <path class="rev5-sig-path" id="sigStroke" d="M14 31 C24 10, 34 8, 36 28 C38 35, 48 16, 56 26 C62 32, 70 15, 78 24 C86 33, 95 22, 106 25 C116 28, 124 16, 134 26 C146 31, 168 20, 206 24" stroke="#1d4d6b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <div class="paper-edit">Signature placement &middot; demo</div>
    </div>`,

    // Frame 5: Track & Manage (staggered timeline reveal)
    `<div class="tracking-preview">
      <div class="tracking-header">
        <div><strong>Service Agreement</strong><small>NOX-DEMO-001 &middot; Sample</small></div>
        <span class="tracking-status">Completed</span>
      </div>
      <div class="tracking-timeline">
        <div id="trk1"><i>&#10003;</i><span>Document prepared</span><small>Complete</small></div>
        <div id="trk2"><i>&#10003;</i><span>E-Stamp</span><small>Complete</small></div>
        <div id="trk3"><i>&#10003;</i><span>E-Sign</span><small>Complete</small></div>
      </div>
      <div class="tracking-ready" id="trkReady"><span>Agreement ready to download</span><span aria-hidden="true">&#8595;</span></div>
    </div>`,

    // Frame 6: Your Choice
    `<div class="choice-preview">
      <h3>Choose how you execute</h3>
      <div class="choice-row">
        <span class="choice-icon" aria-hidden="true">1</span>
        <div><strong>Use any single service</strong><small>Prepare OR E-Stamp OR E-Sign</small></div>
        <button type="button" data-choice-mode="single">Explore</button>
      </div>
      <div class="choice-row">
        <span class="choice-icon" aria-hidden="true">&#10003;</span>
        <div><strong>End-to-end execution</strong><small>Prepare &rarr; E-Stamp &rarr; E-Sign &rarr; Track</small></div>
        <button type="button" data-choice-mode="combined">Explore</button>
      </div>
    </div>`
  ];

  const heroSection = document.getElementById('heroSection');
  const heroOrb = document.getElementById('heroOrb');
  const heroOrbSecondary = document.getElementById('heroOrbSecondary');
  const bgCanvas = document.getElementById('heroBgCanvas');
  const bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
  const studioWrap = document.getElementById('studioWrap');
  const studioCard = document.getElementById('studioCard');
  const studioLabel = document.getElementById('studioLabel');
  const studioScene = document.getElementById('studioScene');
  const studioPlay = document.getElementById('studioPlay');
  const studioChoiceBtn = document.getElementById('studioChoiceBtn');
  const prepareDots = document.getElementById('prepareDots');
  const flowLink = document.getElementById('flowLink');
  const simCursor = document.getElementById('simCursor');
  const cursorRipple = document.getElementById('cursorRipple');

  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const hoverQuery = matchMedia('(hover: hover) and (pointer: fine)');
  let prefersReduced = reducedQuery.matches;
  let canHover = hoverQuery.matches;
  let seenMouse = false;
  let userForcedPlay = false;
  function pointerEnabled() {
    return canHover || seenMouse;
  }
  function tiltEnabled() {
    return pointerEnabled() && window.innerWidth >= 640;
  }

  // Bounded, single-loop hero dot-grid canvas + preview 3D face tilt (matches deployed hero feel & direction)
  let bgW = 0;
  let bgH = 0;
  let rafId = null;
  let ro = null;
  const pointer = { x: -9999, y: -9999, active: false };
  const smoothPointer = { x: -9999, y: -9999 };
  const tiltTarget = { rx: 0, ry: 0 };
  const tiltCurrent = { rx: 0, ry: 0 };
  const shockwaves = [];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function resizeBg() {
    if (!bgCanvas || !heroSection || !bgCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = heroSection.getBoundingClientRect();
    bgW = Math.max(1, rect.width);
    bgH = Math.max(1, rect.height);
    bgCanvas.width = Math.round(bgW * dpr);
    bgCanvas.height = Math.round(bgH * dpr);
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderFrame();
  }

  function scheduleLoop() {
    if (rafId !== null || document.hidden) return;
    rafId = requestAnimationFrame(tickLoop);
  }

  function cancelLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function emitShockwave() {
    if (prefersReduced || !heroSection || !studioCard || document.hidden) return;
    const hRect = heroSection.getBoundingClientRect();
    const vp = studioCard.getBoundingClientRect();
    shockwaves.push({
      x: vp.left - hRect.left + vp.width * 0.6,
      y: vp.top - hRect.top + vp.height * 0.55,
      radius: 25,
      maxRadius: Math.max(bgW, bgH) * 0.85,
      alpha: 0.5
    });
    scheduleLoop();
  }

  function resetPointerState() {
    pointer.active = false;
    pointer.x = -9999;
    pointer.y = -9999;
    tiltTarget.rx = 0;
    tiltTarget.ry = 0;
    if (!pointerEnabled()) {
      smoothPointer.x = -9999;
      smoothPointer.y = -9999;
      tiltCurrent.rx = 0;
      tiltCurrent.ry = 0;
      if (studioCard) studioCard.style.transform = '';
      renderFrame();
    } else {
      scheduleLoop();
    }
  }

  function renderFrame() {
    if (!bgCtx || bgW <= 0 || bgH <= 0) return;
    bgCtx.clearRect(0, 0, bgW, bgH);
    const spacing = bgW < 640 ? 34 : 42;
    const rgb = (stageColors[studioStep] || stageColors[0]).rgb;
    const interactive = pointerEnabled() && pointer.active && smoothPointer.x > -500;
    const radius = bgW < 640 ? 150 : 190;

    for (let x = spacing / 2; x < bgW; x += spacing) {
      for (let y = spacing / 2; y < bgH; y += spacing) {
        let px = x;
        let py = y;
        let alpha = 0.075;
        let r = 1.05;
        let accent = false;

        if (interactive) {
          const dx = smoothPointer.x - x;
          const dy = smoothPointer.y - y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius) {
            const f = 1 - dist / radius;
            // Gentle nudge following the cursor direction, keeping the grid calm and isolated
            const pull = f * 4.5;
            if (dist > 0.5) {
              px += (dx / dist) * pull;
              py += (dy / dist) * pull;
            }
            alpha = 0.075 + f * 0.72;
            r = 1.05 + f * 2.15;
            accent = true;
          }
        }

        if (!prefersReduced) {
          for (const sw of shockwaves) {
            const d = Math.abs(Math.hypot(x - sw.x, y - sw.y) - sw.radius);
            if (d < 52) {
              const sf = (1 - d / 52) * sw.alpha;
              alpha = Math.max(alpha, sf * 1.1);
              r = Math.max(r, 1.05 + sf * 2.2);
              accent = true;
            }
          }
        }

        bgCtx.beginPath();
        bgCtx.arc(px, py, r, 0, Math.PI * 2);
        bgCtx.fillStyle = accent
          ? `rgba(${rgb}, ${Math.min(1, alpha).toFixed(3)})`
          : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        bgCtx.fill();
      }
    }

    if (studioCard) {
      if (!tiltEnabled()) {
        studioCard.style.transform = '';
      } else if (Math.abs(tiltCurrent.rx) < 0.02 && Math.abs(tiltCurrent.ry) < 0.02 && tiltTarget.rx === 0 && tiltTarget.ry === 0) {
        studioCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
      } else {
        studioCard.style.transform = `rotateX(${tiltCurrent.rx.toFixed(2)}deg) rotateY(${tiltCurrent.ry.toFixed(2)}deg)`;
      }
    }
  }

  function tickLoop() {
    rafId = null;
    let keepGoing = false;

    if (pointerEnabled() && pointer.active) {
      if (smoothPointer.x < -500) {
        smoothPointer.x = pointer.x;
        smoothPointer.y = pointer.y;
      } else {
        const dp = Math.hypot(pointer.x - smoothPointer.x, pointer.y - smoothPointer.y);
        if (dp > 0.35) {
          smoothPointer.x += (pointer.x - smoothPointer.x) * 0.22;
          smoothPointer.y += (pointer.y - smoothPointer.y) * 0.22;
          keepGoing = true;
        } else {
          smoothPointer.x = pointer.x;
          smoothPointer.y = pointer.y;
        }
      }
    } else if (!pointer.active) {
      smoothPointer.x = -9999;
      smoothPointer.y = -9999;
    }

    if (tiltEnabled()) {
      const drx = tiltTarget.rx - tiltCurrent.rx;
      const dry = tiltTarget.ry - tiltCurrent.ry;
      if (Math.abs(drx) > 0.02 || Math.abs(dry) > 0.02) {
        tiltCurrent.rx += drx * 0.16;
        tiltCurrent.ry += dry * 0.16;
        keepGoing = true;
      } else {
        tiltCurrent.rx = tiltTarget.rx;
        tiltCurrent.ry = tiltTarget.ry;
      }
    } else {
      tiltCurrent.rx = 0;
      tiltCurrent.ry = 0;
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.radius += 11;
      sw.alpha *= 0.962;
      if (sw.alpha < 0.012 || sw.radius > sw.maxRadius) {
        shockwaves.splice(i, 1);
      } else {
        keepGoing = true;
      }
    }

    renderFrame();
    if (keepGoing && !document.hidden) scheduleLoop();
  }

  function handlePointerMove(e) {
    if (!heroSection || e.pointerType === 'touch') return;
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') seenMouse = true;
    if (!pointerEnabled()) return;
    const hRect = heroSection.getBoundingClientRect();
    const insideHero = e.clientY >= hRect.top && e.clientY <= hRect.bottom && e.clientX >= hRect.left && e.clientX <= hRect.right;
    if (!insideHero) {
      if (pointer.active || tiltTarget.rx !== 0 || tiltTarget.ry !== 0) resetPointerState();
      return;
    }
    pointer.active = true;
    pointer.x = e.clientX - hRect.left;
    pointer.y = e.clientY - hRect.top;

    if (tiltEnabled() && studioWrap) {
      const rect = studioWrap.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      // Exact reference direction: top tilts back (+rotateX), right tilts back (+rotateY)
      tiltTarget.rx = clamp(((e.clientY - cy) / (rect.height * 1.15)) * -6.5, -8, 8);
      tiltTarget.ry = clamp(((e.clientX - cx) / (rect.width * 1.15)) * 7.5, -11, 11);
    } else {
      tiltTarget.rx = 0;
      tiltTarget.ry = 0;
    }
    scheduleLoop();
  }

  if (heroSection) {
    window.addEventListener('resize', resizeBg, { passive: true, signal });
    window.addEventListener('pointermove', handlePointerMove, { passive: true, signal });
    heroSection.addEventListener('pointerleave', resetPointerState, { signal });
    document.documentElement.addEventListener('pointerleave', resetPointerState, { signal });
    window.addEventListener('blur', resetPointerState, { signal });

    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(resizeBg);
      ro.observe(heroSection);
    }
  }

  reducedQuery.addEventListener('change', (e) => {
    prefersReduced = e.matches;
    if (prefersReduced && !userForcedPlay) {
      shockwaves.length = 0;
      pauseStudio();
    } else if (!prefersReduced) {
      startStudio();
    }
    renderFrame();
    runSceneFx();
  }, { signal });

  hoverQuery.addEventListener('change', (e) => {
    canHover = e.matches;
    if (!canHover) seenMouse = false;
    if (!pointerEnabled()) resetPointerState();
  }, { signal });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelLoop();
      clearInterval(studioTimer);
    } else {
      renderFrame();
      if (studioPlaying && !prefersReduced) startStudio();
    }
  }, { signal });

  // Scene micro-animations & simulated precision cursor
  let fxTimers = [];
  function clearFx() {
    fxTimers.forEach(clearTimeout);
    fxTimers = [];
  }
  function after(ms, fn) {
    fxTimers.push(setTimeout(fn, ms));
  }
  function moveCursor(xPct, yPct, click = false) {
    if (prefersReduced || !simCursor) return;
    simCursor.style.opacity = '1';
    simCursor.style.left = xPct + '%';
    simCursor.style.top = yPct + '%';
    if (click) {
      after(720, () => {
        simCursor.classList.add('clicking');
        if (cursorRipple) {
          cursorRipple.classList.remove('pulse');
          void cursorRipple.offsetWidth;
          cursorRipple.classList.add('pulse');
        }
        after(180, () => simCursor.classList.remove('clicking'));
      });
    }
  }
  function hideCursor() {
    if (simCursor) simCursor.style.opacity = '0';
  }

  let studioStep = 0;
  let studioTimer = null;
  let studioPlaying = false;

  function runSceneFx() {
    clearFx();
    const color = stageColors[studioStep] || stageColors[0];
    if (heroOrb) {
      heroOrb.style.background = `radial-gradient(circle, ${color.orb} 0%, transparent 70%)`;
    }
    if (heroOrbSecondary) {
      heroOrbSecondary.style.background = `radial-gradient(circle, ${color.orb2} 0%, transparent 70%)`;
    }
    if (studioCard) studioCard.classList.toggle('is-stamped', studioStep === 3);

    if (prefersReduced) {
      const seal = document.getElementById('stampSeal');
      if (seal) seal.classList.add('dropped');
      const sig = document.getElementById('sigStroke');
      if (sig) sig.classList.add('drawn');
      const badge = document.getElementById('esignBadge');
      if (badge) badge.classList.add('show');
      ['trk1', 'trk2', 'trk3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.add('done');
      });
      return;
    }

    hideCursor();
    if (studioStep === 0) {
      // Templates: cursor picks Service Agreement
      moveCursor(56, 56, true);
      after(780, () => {
        const tpl = document.getElementById('tplPicked');
        if (tpl) tpl.classList.add('is-picked');
      });
    } else if (studioStep === 1) {
      // AI Clause Assist: cursor clicks Insert into draft
      moveCursor(29, 71, true);
      emitShockwave();
    } else if (studioStep === 2) {
      // PDF Editor: cursor highlights amount then effective date
      moveCursor(36, 56, true);
      after(650, () => {
        const f1 = document.getElementById('fieldAmt');
        if (f1) f1.classList.add('is-active');
      });
      after(1750, () => {
        const f1 = document.getElementById('fieldAmt');
        const f2 = document.getElementById('fieldDate');
        if (f1) f1.classList.remove('is-active');
        if (f2) f2.classList.add('is-active');
        moveCursor(66, 56, true);
      });
    } else if (studioStep === 3) {
      // E-Stamp: cursor clicks Review stamp details -> 3D seal drops + shockwave
      moveCursor(52, 68, true);
      after(760, () => {
        const btn = document.getElementById('reviewStampBtn');
        const paper = document.getElementById('estampPaper');
        const seal = document.getElementById('stampSeal');
        if (btn) btn.classList.add('is-active');
        if (paper) paper.classList.add('stamped-edge');
        if (seal) seal.classList.add('dropped');
        emitShockwave();
      });
    } else if (studioStep === 4) {
      // E-Sign: animated SVG signature draw + cursor glide
      moveCursor(28, 52, false);
      after(220, () => {
        const sig = document.getElementById('sigStroke');
        if (sig) sig.classList.add('drawn');
        moveCursor(74, 50, false);
      });
      after(1450, () => {
        const badge = document.getElementById('esignBadge');
        if (badge) badge.classList.add('show');
        emitShockwave();
        hideCursor();
      });
    } else if (studioStep === 5) {
      // Track & Manage: staggered timeline checkmarks
      after(180, () => { const el = document.getElementById('trk1'); if (el) el.classList.add('done'); });
      after(560, () => { const el = document.getElementById('trk2'); if (el) el.classList.add('done'); });
      after(940, () => { const el = document.getElementById('trk3'); if (el) el.classList.add('done'); });
      after(1280, () => { const el = document.getElementById('trkReady'); if (el) el.classList.add('pulse'); });
    } else if (studioStep === 6) {
      moveCursor(74, 42, false);
      after(1500, () => moveCursor(74, 68, false));
    }
  }

  function renderStudio() {
    studioLabel.textContent = studioNames[studioStep];
    studioScene.innerHTML = studioScenes[studioStep];
    const stageIdx = studioStages[studioStep];
    document.querySelectorAll('[data-studio]').forEach((btn, i) => {
      const active = i === stageIdx;
      btn.classList.toggle('chosen', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    studioChoiceBtn.setAttribute('aria-pressed', String(studioStep === 6));
    const inPrepare = stageIdx === 0;
    prepareDots.hidden = !inPrepare;
    if (inPrepare) {
      prepareDots.querySelectorAll('button').forEach((b) => {
        b.setAttribute('aria-pressed', String(Number(b.dataset.frame) === studioStep));
      });
    }
    renderFrame();
    runSceneFx();
  }

  function startStudio() {
    clearInterval(studioTimer);
    studioPlaying = true;
    flowLink.classList.remove('paused');
    studioPlay.textContent = '\u2161';
    studioPlay.setAttribute('aria-label', 'Pause animations');
    studioPlay.title = 'Pause animations';
    studioTimer = setInterval(() => {
      studioStep = (studioStep + 1) % studioScenes.length;
      renderStudio();
    }, 4500);
  }

  function pauseStudio() {
    clearInterval(studioTimer);
    studioPlaying = false;
    flowLink.classList.add('paused');
    studioPlay.textContent = '\u25b6';
    studioPlay.setAttribute('aria-label', 'Play animations');
    studioPlay.title = 'Play animations';
  }

  // Event delegation
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a');
    if (!t) return;

    if (t.hasAttribute('data-select-service')) {
      const n = Number(t.dataset.selectService);
      selectService(n);
      const focused = document.querySelector(`[data-select-service="${n}"]`);
      if (focused) focused.focus();
    }
    if (t.hasAttribute('data-frame')) {
      studioStep = Number(t.dataset.frame);
      renderStudio();
      pauseStudio();
    }
    if (t.hasAttribute('data-studio')) {
      const chosen = Number(t.dataset.studio);
      if (chosen === 0) {
        studioStep = studioStep < 3 ? (studioStep + 1) % 3 : 0;
      } else {
        studioStep = stageFirstFrame[chosen];
      }
      renderStudio();
      pauseStudio();
    }
    if (t.hasAttribute('data-studio-choice')) {
      studioStep = 6;
      renderStudio();
      pauseStudio();
    }
    if (t.hasAttribute('data-choice-mode')) {
      const combined = t.dataset.choiceMode === 'combined';
      const idx = combined ? 3 : 0;
      selectService(idx);
      pauseStudio();
      document.getElementById('execute').scrollIntoView({ behavior: 'smooth' });
      const target = document.querySelector(`[data-select-service="${idx}"]`);
      if (target) target.focus({ preventScroll: true });
    }
    if (t.id === 'studioPlay') {
      if (studioPlaying) {
        userForcedPlay = false;
        pauseStudio();
      } else {
        userForcedPlay = true;
        startStudio();
      }
    }
    if (t.hasAttribute('data-demo')) showDemo(Number(t.dataset.demo));
    if (t.hasAttribute('data-step')) {
      modalStep = Number(t.dataset.step);
      renderDemo();
      const active = modalBody.querySelector('[aria-pressed="true"]');
      if (active) active.focus();
    }
    if (t.hasAttribute('data-next')) {
      modalStep = (modalStep + 1) % 4;
      renderDemo();
      const nxt = modalBody.querySelector('[data-next]');
      if (nxt) nxt.focus();
    }
    if (t.id === 'demoOpen') showDemo(0);
    if (t.id === 'legalNav') {
      document.getElementById('roadmap').open = true;
    }
    if (t.classList.contains('rev5-close')) closeModal();

    if (t.id === 'menuBtn') {
      const nav = document.getElementById('rev5Nav');
      const open = nav.classList.toggle('open');
      t.setAttribute('aria-expanded', String(open));
    } else if (t.closest('#rev5Nav')) {
      document.getElementById('rev5Nav').classList.remove('open');
      document.getElementById('menuBtn').setAttribute('aria-expanded', 'false');
    }
  }, { signal });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  }, { signal });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') {
      closeModal();
    } else if (e.key === 'Tab') {
      const els = [...modal.querySelectorAll('button, a[href]')];
      const first = els[0];
      const last = els.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }, { signal });

  studioScene.addEventListener('focusin', () => {
    if (studioPlaying) pauseStudio();
  }, { signal });

  function cleanup() {
    cancelLoop();
    clearInterval(studioTimer);
    clearFx();
    if (ro) {
      ro.disconnect();
      ro = null;
    }
    ac.abort();
    if (window.__noxRev5Cleanup === cleanup) delete window.__noxRev5Cleanup;
  }
  window.__noxRev5Cleanup = cleanup;
  window.addEventListener('pagehide', cleanup, { signal });

  resizeBg();
  renderStudio();
  if (!prefersReduced) {
    startStudio();
  } else {
    pauseStudio();
  }
})();
