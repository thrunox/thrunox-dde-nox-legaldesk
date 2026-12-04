<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thrunox Digital Document Execution (DDE) + NOX LegalDesk</title>
  <meta name="description" content="From paperwork to progress. Prepare, stamp, sign and manage your documents in one unified workspace with browser-local NOX PDF preparation by Thrunox Systems LLP.">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="stylesheet" href="/shared/fonts.css">
  <link rel="stylesheet" href="/shared/tokens.css">
  <link rel="stylesheet" href="/shared/shell.css">
  <link rel="stylesheet" href="/dde/dde.css">
</head>
<body class="thx-app-body">

  <!-- 1. ProductAnnouncementBar (§2) -->
  <div id="ddeAnnounceBar" class="dde-announce" role="region" aria-label="Product release notice">
    <div class="thx-container dde-announce-inner">
      <span class="dde-announce-tag">Preview</span>
      <p class="dde-announce-msg">
        Privacy-first PDF preparation with NOX LegalDesk &mdash; now connected to Digital Execution.
        <a class="dde-announce-link" href="/nox/">Try Free PDF Tools &rarr;</a>
      </p>
      <button type="button" id="ddeAnnounceClose" class="dde-announce-close" aria-label="Dismiss announcement">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  </div>

  <!-- 2. Global Sticky Header (72px Desktop / 64px Mobile) -->
  <header class="thx-header">
    <div class="thx-container thx-header-inner">
      <a class="thx-brand" href="/dde/" aria-label="Thrunox Digital Document Execution Home">
        <img src="/1000081988-removebg-preview.png" alt="Thrunox Systems LLP">
        <span class="thx-brand-divider" aria-hidden="true"></span>
        <span class="thx-product-id">
          <span class="thx-product-name">Thrunox DDE</span>
          <span class="thx-product-sub">Legal Document Suite</span>
        </span>
      </a>

      <nav class="thx-nav" aria-label="Primary DDE navigation">
        <div class="thx-nav-item" data-dropdown-root>
          <button
            type="button"
            class="thx-nav-trigger"
            data-dropdown-trigger
            aria-expanded="false"
            aria-controls="ddeExecDropdown">
            Digital Execution
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div id="ddeExecDropdown" class="thx-dropdown" role="menu">
            <a href="/e-stamp/" role="menuitem"><span>E-Stamp</span><span class="thx-badge dde-badge-preview">Staging Preview</span></a>
            <a href="#services" role="menuitem"><span>E-Sign</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
            <a href="#services" role="menuitem"><span>E-Stamp + E-Sign</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
            <a href="#services" role="menuitem"><span>Contract Management</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
          </div>
        </div>
        <a class="thx-nav-link" href="/nox/">NOX LegalDesk</a>
        <a class="thx-nav-link" href="/e-stamp/drafts/">Track Order</a>
        <a class="thx-nav-link" href="#product-tour">Product Tour</a>
      </nav>

      <div class="thx-nav-right">
        <a class="thx-parent-link" href="/">&larr; Thrunox Corporate</a>
        <a class="thx-signin-link" href="/e-stamp/drafts/">Sign In</a>
        <a class="thx-btn thx-btn--primary" href="/e-stamp/">Start Execution</a>
      </div>

      <div class="thx-mobile-actions">
        <a class="thx-btn thx-btn--primary" style="min-height:40px;padding:6px 12px;font-size:.82rem;" href="/e-stamp/">Start</a>
        <button
          type="button"
          id="thxMenuBtn"
          class="thx-menu-btn"
          aria-label="Open navigation menu"
          aria-expanded="false"
          aria-controls="thxDrawer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
        </button>
      </div>
    </div>

    <div id="thxDrawer" class="thx-drawer">
      <nav class="thx-drawer-links" aria-label="Mobile DDE navigation">
        <a href="/e-stamp/"><span>E-Stamp Execution</span><span class="thx-badge thx-badge--live">Staging Preview</span></a>
        <a href="/nox/">NOX LegalDesk (Free PDF Tools)</a>
        <a href="/e-stamp/drafts/">Track Order / Sign In</a>
        <a href="#product-tour">Interactive Product Tour</a>
        <a href="/">Back to Thrunox Corporate Site</a>
      </nav>
    </div>
  </header>

  <main>
    <!-- 3. AnimatedProductHero + 8-Stage DocumentJourneyAnimation (§3) -->
    <section class="dde-hero" aria-labelledby="dde-hero-title">
      <div class="thx-container dde-hero-grid">
        <div>
          <p class="dde-hero-eyebrow">The Smarter Document Journey</p>
          <h1 id="dde-hero-title" class="dde-hero-title">From paperwork to progress.</h1>
          <p class="dde-hero-sub">
            Prepare, stamp, sign and manage your documents in one unified digital workspace.
          </p>
          <div class="dde-hero-actions">
            <a class="thx-btn thx-btn--primary" href="/e-stamp/">Start Execution</a>
            <a class="thx-btn thx-btn--ghost-dark" href="#product-tour">See How It Works</a>
            <a class="dde-hero-textlink" href="/nox/">Explore Free PDF Tools &rarr;</a>
          </div>
        </div>

        <aside id="ddeHeroJourney" class="dde-journey-box" aria-label="Animated sample document journey">
          <div class="dde-journey-top">
            <span id="ddeHeroStepLabel" class="dde-journey-step-label">Step 01/08 &middot; Multiple Source Documents</span>
            <span class="dde-sample-chip">Sample Data &middot; Illustration</span>
          </div>

          <div id="ddeHeroStage" class="dde-journey-stage">
            <!-- Stage 1 -->
            <div class="dde-j-frame is-active">
              <div class="dde-j-head">
                <h2 class="dde-j-title">1. Source Documents Selected Locally</h2>
                <span class="dde-j-meta">On-Device · 0 Bytes Uploaded</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">Draft_Agreement_SAMPLE.pdf (8p)</span>
                <span class="dde-mini-doc">Annexure_A_SAMPLE.pdf (4p)</span>
                <span class="dde-mini-doc">Party_ID_Sample.pdf (2p)</span>
              </div>
            </div>
            <!-- Stage 2 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">2. Organised Page Sequence</h2>
                <span class="dde-j-meta">NOX Local Order · 14 Pages</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">01 Cover &amp; Index</span>
                <span class="dde-mini-doc">02-09 Lease Clauses</span>
                <span class="dde-mini-doc">10-14 Annexures A-B</span>
              </div>
            </div>
            <!-- Stage 3 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">3. Prepared Legal Agreement</h2>
                <span class="dde-j-meta">Ref SAMPLE-001 · Paginated</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">SHA-256 Computed Locally</span>
                <span class="dde-mini-doc">Index Verified · Ready</span>
              </div>
            </div>
            <!-- Stage 4 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">4. Explicit Transfer Authorization</h2>
                <span class="dde-j-meta">Customer Consent Gate</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">&#9745; Transfer Authorized (SAMPLE-001)</span>
                <span class="dde-mini-doc">7-Day Temp Retention Policy</span>
              </div>
            </div>
            <!-- Stage 5 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">5. Verified Payment State</h2>
                <span class="dde-j-meta">Test Fixture Sample</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">Sample Duty + Fee Breakdown</span>
                <span class="dde-mini-doc">Webhook State: Verified</span>
              </div>
            </div>
            <!-- Stage 6 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">6. Illustrative E-Stamp Placement</h2>
                <span class="dde-j-meta">Staging Preview Layout</span>
              </div>
              <div class="dde-sample-stamp-preview">
                <span>SAMPLE ONLY &mdash; TESTING STAMP PREVIEW (NOT VALID FOR EXECUTION)</span>
                <span>Pg 1</span>
              </div>
            </div>
            <!-- Stage 7 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">7. Electronic Signature Slot</h2>
                <span class="dde-j-meta">Upcoming Workflow</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">Signer: Sample Lessor LLP</span>
                <span class="dde-mini-doc">Audit Hash Linked</span>
              </div>
            </div>
            <!-- Stage 8 (Reduced-motion resting frame) -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">8. Completed Sample Packet</h2>
                <span class="dde-j-meta">SAMPLE-001 &middot; Demonstration</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">&#10003; Prepared &amp; Previewed</span>
                <span class="dde-mini-doc">&#10003; Sample Invoice</span>
                <span class="dde-mini-doc">Download Ready</span>
              </div>
            </div>
          </div>

          <div class="dde-journey-controls">
            <div id="ddeHeroBars" class="dde-journey-bars" aria-label="Journey steps">
              <button type="button" class="dde-bar-btn is-active" aria-label="Step 1: Source documents"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 2: Document organization"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 3: Prepared agreement"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 4: Transfer authorization"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 5: Payment verification"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 6: Illustrative stamp placement"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 7: Electronic signature"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 8: Completed document"><span></span></button>
            </div>
            <div class="dde-ctrl-btns">
              <button type="button" id="ddeHeroToggle" class="dde-tiny-btn" aria-pressed="false">Pause</button>
              <button type="button" id="ddeHeroReplay" class="dde-tiny-btn">Replay</button>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <!-- 4. Paid Execution Services Grid (§4 — Visible Above Fold on Desktop) -->
    <section id="services" class="dde-services" aria-labelledby="dde-services-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <h2 id="dde-services-heading" class="dde-section-title">Digital execution services</h2>
          <p class="dde-section-sub">Consent-authorized execution workflows with transparent staging preview status.</p>
        </div>

        <div class="dde-services-grid">
          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>
                </span>
                <span class="thx-badge dde-badge-preview">Staging Preview</span>
              </div>
              <h3>E-Stamp</h3>
              <p>Review stamp duty and initiate digital stamping.</p>
              <p class="dde-service-benefit">Local Page-1 preview &amp; test fee calculation (no statutory stamp issued on staging).</p>
            </div>
            <a class="thx-btn thx-btn--primary dde-service-cta" href="/e-stamp/">Preview E-Stamp</a>
          </article>

          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                </span>
                <span class="thx-badge thx-badge--upcoming">Upcoming</span>
              </div>
              <h3>E-Sign</h3>
              <p>Prepare a PDF and request electronic signatures.</p>
              <p class="dde-service-benefit">Structured signer sequence, audit certificate &amp; status updates.</p>
            </div>
            <button type="button" class="thx-btn thx-btn--ghost-dark dde-service-cta" data-upcoming-service="E-Sign">Upcoming &middot; Availability</button>
          </article>

          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>
                </span>
                <span class="thx-badge thx-badge--upcoming">Upcoming</span>
              </div>
              <h3>E-Stamp + E-Sign</h3>
              <p>Stamp and then sign through one guided order.</p>
              <p class="dde-service-benefit">Sequential execution protecting issued stamps against retry duplication.</p>
            </div>
            <button type="button" class="thx-btn thx-btn--ghost-dark dde-service-cta" data-upcoming-service="Combined E-Stamp + E-Sign">Upcoming &middot; Availability</button>
          </article>

          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
                </span>
                <span class="thx-badge thx-badge--upcoming">Upcoming</span>
              </div>
              <h3>Contract management</h3>
              <p>Organise contract records and initiate execution.</p>
              <p class="dde-service-benefit">Contract Lifecycle Management (CLM): parties, expiry &amp; drafts.</p>
            </div>
            <button type="button" class="thx-btn thx-btn--ghost-dark dde-service-cta" data-upcoming-service="Contract Lifecycle Management (CLM)">Upcoming &middot; Availability</button>
          </article>
        </div>
      </div>
    </section>

    <!-- Privacy Boundary Strip -->
    <section class="dde-privacy-strip" aria-label="Privacy architecture boundary">
      <div class="thx-container dde-privacy-inner">
        <p class="dde-privacy-text">
          <svg class="dde-privacy-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <span>Free NOX tools process files on your device. Paid execution transfers the selected document only after you authorize it.</span>
        </p>
        <div class="dde-privacy-pills">
          <span class="thx-badge thx-badge--local">0 Bytes Uploaded (Free)</span>
          <span class="thx-badge thx-badge--live">Explicit Consent (Paid)</span>
        </div>
      </div>
    </section>

    <!-- InteractiveProductTour Visual Pilot (§5 + §16) -->
    <section id="product-tour" class="dde-tour-section" aria-labelledby="dde-tour-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <div>
            <h2 id="dde-tour-heading" class="dde-section-title">Interactive Product Tour</h2>
            <p class="dde-section-sub">Step through our guided E-Stamp experience using fictional sample data &mdash; zero files sent or money collected.</p>
          </div>
          <span class="thx-badge thx-badge--local">Sample Demonstration Only</span>
        </div>

        <div class="dde-tour-tabs" role="tablist" aria-label="Select workflow demonstration">
          <button type="button" role="tab" class="dde-tour-tab" data-tour-journey="estamp" aria-selected="true">
            <span>E-Stamp</span>
            <span class="thx-badge dde-badge-preview">Pilot Demo</span>
          </button>
          <button type="button" role="tab" class="dde-tour-tab" data-tour-journey="esign" aria-selected="false">
            <span>E-Sign</span>
            <span class="thx-badge thx-badge--upcoming">Upcoming</span>
          </button>
          <button type="button" role="tab" class="dde-tour-tab" data-tour-journey="combined" aria-selected="false">
            <span>Combined Execution</span>
            <span class="thx-badge thx-badge--upcoming">Upcoming</span>
          </button>
          <button type="button" role="tab" class="dde-tour-tab" data-tour-journey="nox" aria-selected="false">
            <span>NOX LegalDesk</span>
            <span class="thx-badge thx-badge--local">Workspace Ready</span>
          </button>
          <button type="button" role="tab" class="dde-tour-tab" data-tour-journey="clm" aria-selected="false">
            <span>Contract Management</span>
            <span class="thx-badge thx-badge--upcoming">Upcoming</span>
          </button>
        </div>

        <!-- Pilot Demonstration 1: E-Stamp Complete 5-Step Walkthrough -->
        <div id="ddeTourEstampPanel" class="dde-tour-shell">
          <div class="dde-tour-left">
            <div>
              <span id="ddeTourStepBadge" class="dde-tour-step-pill">E-Stamp Demo &middot; Step 1 of 5</span>
              <h3 id="ddeTourStepTitle">Select PDF locally in your browser</h3>
              <p id="ddeTourStepDesc">
                Pick an agreement PDF on your device. Thrunox inspects page count and computes a SHA-256 fingerprint locally with zero bytes uploaded.
              </p>

              <div class="dde-tour-step-dots" aria-label="Demonstration steps">
                <button type="button" class="dde-tour-dot" aria-current="step">01</button>
                <button type="button" class="dde-tour-dot">02</button>
                <button type="button" class="dde-tour-dot">03</button>
                <button type="button" class="dde-tour-dot">04</button>
                <button type="button" class="dde-tour-dot">05</button>
              </div>
            </div>

            <div style="display:grid;gap:12px;">
              <div class="dde-tour-controls">
                <button type="button" id="ddeTourPrev" class="thx-btn thx-btn--secondary" disabled>Previous</button>
                <button type="button" id="ddeTourNext" class="thx-btn thx-btn--navy">Next Step</button>
                <button type="button" id="ddeTourToggle" class="thx-btn thx-btn--secondary">Auto-Play</button>
                <button type="button" id="ddeTourReplay" class="thx-btn thx-btn--secondary">Replay</button>
              </div>
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
                <a class="thx-btn thx-btn--primary" href="/e-stamp/">Try Real Local E-Stamp Preview &rarr;</a>
                <p class="dde-tour-notice">Demo stays isolated from production state.</p>
              </div>
            </div>
          </div>

          <div class="dde-tour-preview" aria-label="Interactive E-Stamp UI preview">
            <div class="dde-mock-bar">
              <span>THRUNOX DDE &middot; E-STAMP SAMPLE PREVIEW</span>
              <span>SAMPLE-001</span>
            </div>
            <div class="dde-mock-body">
              <div class="dde-tour-screen is-active">
                <div class="dde-mock-box" style="border-style:dashed;border-color:var(--thx-teal);background:var(--thx-teal-soft);">
                  <strong style="display:block;color:var(--thx-navy);margin-bottom:4px;">On-Device File Selection (0 Bytes Uploaded)</strong>
                  <div style="font:600 .8rem/1.4 var(--thx-font-mono);color:var(--thx-ink);">
                    Commercial_Lease_SAMPLE.pdf &bull; 1.42 MB &bull; 6 pages<br>
                    SHA-256: 7d7e14eb091f4258… &bull; Status: Validated Locally
                  </div>
                </div>
              </div>

              <div class="dde-tour-screen">
                <div class="dde-mock-box">
                  <strong style="display:block;color:var(--thx-navy);">Jurisdiction &amp; Party Inputs (Sample)</strong>
                  <dl class="dde-mock-dl">
                    <dt>State / Jurisdiction</dt><dd>Maharashtra</dd>
                    <dt>Document Category</dt><dd>Commercial Lease Agreement</dd>
                    <dt>Consideration Value</dt><dd class="thx-tabular">&#8377;2,50,000</dd>
                    <dt>Parties</dt><dd>Sample Lessor LLP / Demo Tenant Co.</dd>
                  </dl>
                </div>
              </div>

              <div class="dde-tour-screen">
                <div class="dde-mock-box" style="background:var(--thx-gold-soft);border-color:#d4bf98;">
                  <strong style="display:block;color:var(--thx-navy);">Itemized Test Sandbox Calculation</strong>
                  <dl class="dde-mock-dl thx-tabular">
                    <dt>Statutory Duty Fixture</dt><dd>&#8377;100.00</dd>
                    <dt>Test Service Charge</dt><dd>&#8377;25.00</dd>
                    <dt style="font-weight:800;color:var(--thx-navy);">Sample Testing Total</dt><dd style="font-weight:800;">&#8377;125.00</dd>
                  </dl>
                  <p style="margin:8px 0 0;font-size:.76rem;color:var(--thx-gold-deep);">Testing fixture only &mdash; no money collected.</p>
                </div>
              </div>

              <div class="dde-tour-screen">
                <div class="dde-mock-box">
                  <strong style="display:block;color:var(--thx-navy);margin-bottom:6px;">Explicit Transfer Authorization</strong>
                  <ul style="margin:0 0 10px;padding-left:18px;font-size:.82rem;color:var(--thx-muted);">
                    <li>Service: Digital E-Stamp Staging Preview</li>
                    <li>Document: Commercial_Lease_SAMPLE.pdf (SHA-256 bound)</li>
                    <li>Storage: Private customer vault (7-day temp copy target)</li>
                  </ul>
                  <div style="font-size:.82rem;font-weight:700;color:var(--thx-navy);">&#9744; Consent starts unchecked until user explicitly agrees.</div>
                </div>
              </div>

              <div class="dde-tour-screen">
                <div class="dde-mock-box" style="background:#ffffff;display:grid;gap:10px;">
                  <div class="dde-sample-stamp-preview">
                    <span>SAMPLE ONLY &mdash; PAGE 1 PLACEMENT PREVIEW</span>
                    <span>REF SAMPLE-001</span>
                  </div>
                  <div style="border-top:1px solid var(--thx-border);padding-top:10px;display:grid;gap:6px;">
                    <div style="display:flex;justify-content:space-between;gap:8px;font-size:.78rem;font-weight:800;color:var(--thx-navy);">
                      <span>COMMERCIAL LEASE AGREEMENT (SAMPLE)</span>
                      <span class="thx-mono" style="color:var(--thx-teal);">PAGE 1 / 6</span>
                    </div>
                    <p style="margin:0;font-size:.78rem;color:var(--thx-muted);">
                      Parties: Sample Lessor LLP &amp; Demo Tenant Co. &bull; Test Fixture Value: &#8377;2,50,000
                    </p>
                    <div style="display:grid;gap:4px;margin-top:2px;" aria-hidden="true">
                      <span style="display:block;height:7px;width:92%;background:var(--thx-bg-subtle);border-radius:4px;"></span>
                      <span style="display:block;height:7px;width:78%;background:var(--thx-bg-subtle);border-radius:4px;"></span>
                    </div>
                  </div>
                  <p style="margin:0;font-size:.78rem;color:var(--thx-muted);">
                    Illustrative watermark preview confirmed on Page 1. Statutory stamp issuance activates when provider integrations connect cleanly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Upcoming Tour Notice Shell for Remaining 4 Tabs (Built Next After Pilot Sign-off) -->
        <div id="ddeTourUpcomingPanel" class="dde-upcoming-tour-box" hidden>
          <span class="thx-badge thx-badge--upcoming" style="margin-bottom:8px;">Upcoming Demonstration Track</span>
          <h3 id="ddeUpcomingTourTitle" style="margin:0 0 6px;color:var(--thx-navy);">E-Sign Walkthrough</h3>
          <p id="ddeUpcomingTourDesc" style="margin:0 0 14px;color:var(--thx-muted);max-width:65ch;">
            Interactive preview for this module unlocks after review of the E-Stamp pilot.
          </p>
          <a id="ddeUpcomingTourAction" class="thx-btn thx-btn--navy" href="#services">Back to Services</a>
        </div>
      </div>
    </section>

    <!-- NOX LegalDesk Free Tools Grid (Connected Workspace §7E) -->
    <section id="nox-tools" class="dde-nox-section" aria-labelledby="dde-nox-title">
      <div class="thx-container">
        <div class="dde-nox-head">
          <div class="dde-nox-title-row">
            <h2 id="dde-nox-title" class="dde-section-title">NOX LegalDesk &mdash; Free PDF &amp; Legal Tools</h2>
            <span class="thx-badge thx-badge--local">Free &bull; On-device &bull; No sign-in required</span>
          </div>
          <a class="thx-btn thx-btn--secondary" href="/nox/">Open NOX Workspace &rarr;</a>
        </div>
        <p class="dde-section-sub" style="margin-bottom:16px;">
          Prepare legal briefs, paginate annexures, and verify document order directly in your browser without creating an account.
        </p>

        <div class="dde-nox-controls">
          <div class="dde-search-wrap">
            <svg class="dde-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <label for="ddeToolSearch" class="thx-sr-only">Filter NOX PDF tools locally</label>
            <input id="ddeToolSearch" class="dde-search-input" type="search" placeholder="Search free tools (e.g., merge, split, index, annexure)...">
          </div>
          <button id="ddeToolReset" type="button" class="thx-btn thx-btn--secondary" hidden>Clear search</button>
          <button type="button" class="thx-btn thx-btn--secondary" data-open-limits>Device Limits &amp; Privacy Help</button>
        </div>

        <div class="dde-tools-grid" id="ddeToolGrid">
          <a class="dde-tool-card" href="/nox/#tool-merge" data-search="merge pdf combine join files organise documents">
            <div>
              <span class="dde-tool-cat">Organise documents</span>
              <h3>Merge PDF</h3>
              <p>Combine multiple PDF files in chosen order while keeping originals intact.</p>
            </div>
            <span class="dde-tool-action">Select files &rarr;</span>
          </a>

          <a class="dde-tool-card" href="/nox/#tool-split" data-search="split pdf extract pages range divide organise documents">
            <div>
              <span class="dde-tool-cat">Organise documents</span>
              <h3>Split PDF</h3>
              <p>Extract page ranges or separate sections accurately inside browser memory.</p>
            </div>
            <span class="dde-tool-action">Select files &rarr;</span>
          </a>

          <a class="dde-tool-card" href="/nox/#tool-rearrange" data-search="rearrange pages reorder rotate delete undo thumbnails organise documents">
            <div>
              <span class="dde-tool-cat">Organise documents</span>
              <h3>Rearrange Pages</h3>
              <p>Reorder, rotate, or delete individual pages with keyboard move controls and Undo.</p>
            </div>
            <span class="dde-tool-action">Select files &rarr;</span>
          </a>

          <a class="dde-tool-card" href="/nox/#tool-pagination" data-search="pagination page numbering footer header legal document preparation">
            <div>
              <span class="dde-tool-cat">Legal document preparation</span>
              <h3>Pagination</h3>
              <p>Apply consistent page numbers with configurable start numbers and index exclusions.</p>
            </div>
            <span class="dde-tool-action">Select files &rarr;</span>
          </a>

          <a class="dde-tool-card" href="/nox/#tool-legal-index" data-search="legal index table of contents toc page ranges navigation">
            <div>
              <span class="dde-tool-cat">Index &amp; navigation</span>
              <h3>Legal Index</h3>
              <p>Build an editable index table with automatically computed page ranges.</p>
            </div>
            <span class="dde-tool-action">Select files &rarr;</span>
          </a>

          <a class="dde-tool-card" href="/nox/#tool-annexures" data-search="annexures exhibits divider alphabetical numeric legal document preparation">
            <div>
              <span class="dde-tool-cat">Legal document preparation</span>
              <h3>Annexures</h3>
              <p>Attach alphabetical or numeric annexure labels and clean divider sheets locally.</p>
            </div>
            <span class="dde-tool-action">Select files &rarr;</span>
          </a>

          <a class="dde-tool-card" href="/nox/#tool-bookmarks" data-search="bookmarks outline pdf navigation clickable index">
            <div>
              <span class="dde-tool-cat">Index &amp; navigation</span>
              <h3>Bookmarks</h3>
              <p>Create navigable document outline entries mapped cleanly to section destinations.</p>
            </div>
            <span class="dde-tool-action">Select files &rarr;</span>
          </a>

          <a class="dde-tool-card" href="/nox/#tool-regenerate" data-search="regenerate index recalculate offsets refresh table of contents navigation">
            <div>
              <span class="dde-tool-cat">Index &amp; navigation</span>
              <h3>Regenerate Index</h3>
              <p>Recalculate ranges, page numbers, and outlines immediately after editing pages.</p>
            </div>
            <span class="dde-tool-action">Open tool guide &rarr;</span>
          </a>
        </div>

        <div id="ddeSearchEmpty" class="dde-empty-search" hidden>
          <p style="margin:0 0 12px;font-weight:700;color:var(--thx-navy);">
            No free NOX tools match &ldquo;<span id="ddeEmptyQuery"></span>&rdquo;.
          </p>
          <button id="ddeEmptyReset" type="button" class="thx-btn thx-btn--navy">Reset search filter</button>
        </div>
      </div>
    </section>

    <!-- Trust & Recognition -->
    <section class="dde-steps-trust" aria-label="Company recognition">
      <div class="thx-container">
        <div class="dde-trust-box">
          <div class="dde-trust-left">
            <img src="/images/dpiit-startup-india@2x.png" alt="DPIIT Startup India Recognition">
            <div>
              <strong style="display:block;color:var(--thx-navy);font-size:.98rem;">THRUNOX SYSTEMS LLP &middot; DPIIT Recognised Startup</strong>
              <span style="font-size:.84rem;color:var(--thx-muted);">Certificate Reference: <span class="thx-tabular">DIPP291502</span> &bull; Government of India</span>
            </div>
          </div>
          <div class="dde-trust-links">
            <a class="thx-btn thx-btn--secondary" href="https://www.startupindia.gov.in/content/sih/en/block-chain-recognised-certificate.html?DIPP=DIPP291502" target="_blank" rel="noopener noreferrer">Verify DPIIT Record</a>
            <a class="thx-btn thx-btn--secondary" href="/thrunox-systems-dpiit-certificate.pdf" target="_blank" rel="noopener noreferrer">View Certificate PDF</a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="thx-footer">
    <div class="thx-container">
      <div class="thx-footer-grid">
        <div>
          <span class="thx-footer-logo-pill">
            <img src="/1000081988-removebg-preview.png" alt="Thrunox Systems LLP">
          </span>
          <p style="margin:0 0 8px;font-size:.86rem;max-width:34ch;">
            Notions in Motion. Results in Reality. Digital compliance, governance &amp; legal execution infrastructure by Thrunox Systems LLP.
          </p>
        </div>

        <div>
          <h3>Digital Execution</h3>
          <ul>
            <li><a href="/e-stamp/">E-Stamp (Staging Preview)</a></li>
            <li><a href="#services">E-Sign (Upcoming)</a></li>
            <li><a href="#services">Combined Execution (Upcoming)</a></li>
            <li><a href="#services">Contract Management (Upcoming)</a></li>
          </ul>
        </div>

        <div>
          <h3>NOX LegalDesk</h3>
          <ul>
            <li><a href="/nox/">All Free PDF Tools</a></li>
            <li><a href="/nox/#tool-merge">Merge &amp; Split PDF</a></li>
            <li><a href="/nox/#tool-legal-index">Pagination &amp; Legal Index</a></li>
            <li><a href="/e-stamp/drafts/">Customer Portal / Drafts</a></li>
          </ul>
        </div>

        <div>
          <h3>Governance &amp; Legal</h3>
          <ul>
            <li><a href="/privacy-policy.pdf" target="_blank" rel="noopener noreferrer">Privacy Policy</a></li>
            <li><a href="/terms-and-conditions.pdf" target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</a></li>
            <li><a href="/">Thrunox Corporate Site</a></li>
            <li><a href="mailto:contact@thrunoxsystems.in">contact@thrunoxsystems.in</a></li>
          </ul>
        </div>
      </div>

      <div class="thx-footer-bottom">
        <span>&copy; 2026 Thrunox Systems LLP. All Rights Reserved.</span>
        <span>DPIIT Recognised Startup (DIPP291502) &bull; Temporary paid files follow a 7-day target deletion policy.</span>
      </div>
    </div>
  </footer>

  <!-- Modals: Device Limits & Upcoming Availability -->
  <dialog id="ddeLimitsDialog" class="dde-dialog" aria-labelledby="ddeLimitsTitle">
    <h3 id="ddeLimitsTitle" style="margin:0 0 8px;color:var(--thx-navy);">Local Processing Limits &amp; Privacy</h3>
    <p style="margin:0;font-size:.88rem;color:var(--thx-muted);">
      Free NOX utilities run inside browser memory to protect confidential documents:
    </p>
    <table class="dde-limits-table">
      <thead>
        <tr><th>Limit (Configurable Cap)</th><th>Desktop</th><th>Mobile</th></tr>
      </thead>
      <tbody class="thx-tabular">
        <tr><td>Single PDF file</td><td>40 MB</td><td>15 MB</td></tr>
        <tr><td>Combined job size</td><td>100 MB</td><td>30 MB</td></tr>
        <tr><td>Maximum source files</td><td>20 files</td><td>10 files</td></tr>
        <tr><td>Maximum source pages</td><td>300 pages</td><td>100 pages</td></tr>
      </tbody>
    </table>
    <p style="margin:0 0 14px;font-size:.8rem;color:var(--thx-muted);">
      Note: Caps reflect browser safety limits, not guaranteed device memory or paid provider upload limits.
    </p>
    <button type="button" class="thx-btn thx-btn--navy" data-close-dialog>Close</button>
  </dialog>

  <dialog id="ddeUpcomingDialog" class="dde-dialog" aria-labelledby="ddeUpcomingTitle">
    <h3 id="ddeUpcomingTitle" style="margin:0 0 8px;color:var(--thx-navy);"><span id="ddeUpcomingName">Service</span> &mdash; Upcoming Availability</h3>
    <p style="margin:0 0 12px;font-size:.9rem;color:var(--thx-muted);">
      This workflow unlocks after provider onboarding and sandbox validation. You can explore the E-Stamp preview today or speak with our team.
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:10px;">
      <a class="thx-btn thx-btn--primary" href="/e-stamp/">Try E-Stamp Preview</a>
      <a class="thx-btn thx-btn--secondary" href="mailto:contact@thrunoxsystems.in?subject=Thrunox%20DDE%20Enquiry">Email Support</a>
      <button type="button" class="thx-btn thx-btn--secondary" data-close-dialog>Close</button>
    </div>
  </dialog>

  <script src="/shared/shell.js" defer></script>
  <script src="/dde/dde.js" defer></script>
</body>
</html>
