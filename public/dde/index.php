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
            <span class="thx-badge dde-badge-preview">Interactive Demo</span>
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

        <!-- Unified Reusable 5-Journey ProductTour Engine (§5) -->
        <div id="ddeTourPanel" class="dde-tour-shell">
          <div class="dde-tour-left">
            <div>
              <span id="ddeTourStepBadge" class="dde-tour-step-pill">E-Stamp Demo &middot; Step 1 of 5</span>
              <h3 id="ddeTourStepTitle">Select PDF locally in your browser</h3>
              <p id="ddeTourStepDesc">
                Pick an agreement PDF on your device. Thrunox inspects page count and computes a SHA-256 fingerprint locally with zero bytes uploaded.
              </p>

              <div id="ddeTourDots" class="dde-tour-step-dots" aria-label="Demonstration steps">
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
                <a id="ddeTourPrimaryCta" class="thx-btn thx-btn--primary" href="/e-stamp/">Try Real Local E-Stamp Preview &rarr;</a>
                <p class="dde-tour-notice">Demo stays isolated from production state.</p>
              </div>
            </div>
          </div>

          <div class="dde-tour-preview" aria-label="Interactive product UI preview">
            <div class="dde-mock-bar">
              <span id="ddeTourMockTitle">THRUNOX DDE &middot; E-STAMP SAMPLE PREVIEW</span>
              <span id="ddeTourMockRef">SAMPLE-001</span>
            </div>
            <div id="ddeTourMockBody" class="dde-mock-body"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- Promotion A — Connected Execution (ProductFeatureShowcase §6A) -->
    <section id="showcase-connected" class="dde-promo-band" aria-labelledby="promo-a-title">
      <div class="thx-container dde-promo-row">
        <div class="dde-promo-copy">
          <span class="dde-kicker">Connected Execution</span>
          <h2 id="promo-a-title">One document. One connected journey.</h2>
          <p>
            Reduce unnecessary switching between disconnected document tools. Prepare agreements cleanly, authorize transfer explicitly, verify test payment quotes, and review stamping and signing in one structured pipeline.
          </p>
          <div>
            <a class="thx-btn thx-btn--navy" href="#services">Explore Digital Execution &rarr;</a>
          </div>
        </div>

        <div class="dde-promo-visual">
          <div class="dde-promo-card dde-promo-card--dark">
            <div class="dde-promo-card-head">
              <span>CONNECTED EXECUTION PIPELINE</span>
              <span>SAMPLE DATA &bull; REF SAMPLE-001</span>
            </div>
            <div class="dde-pipe-grid">
              <div class="dde-pipe-node is-highlight">
                <small>01 &middot; Local</small>
                <strong>NOX Preparation</strong>
                <span>Merge &amp; inspect pages on-device</span>
              </div>
              <div class="dde-pipe-node">
                <small>02 &middot; Gate</small>
                <strong>Explicit Consent</strong>
                <span>Unchecked user confirmation</span>
              </div>
              <div class="dde-pipe-node">
                <small>03 &middot; Billing</small>
                <strong>Verified Payment</strong>
                <span>Server quote &amp; GST receipt</span>
              </div>
              <div class="dde-pipe-node">
                <small>04 &middot; Duty</small>
                <strong>E-Stamp Preview</strong>
                <span>Page-1 placement fixture</span>
              </div>
              <div class="dde-pipe-node">
                <small>05 &middot; Sign</small>
                <strong>E-Sign Routing</strong>
                <span>Sequential / parallel anchors</span>
              </div>
              <div class="dde-pipe-node">
                <small>06 &middot; Archive</small>
                <strong>Completed Record</strong>
                <span>Signed PDF &amp; portal log</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Promotion B — NOX LegalDesk Ownership (ProductFeatureShowcase §6B) -->
    <section id="showcase-nox" class="dde-promo-band dde-promo-band--light" aria-labelledby="promo-b-title">
      <div class="thx-container dde-promo-row dde-promo-row--flip">
        <div class="dde-promo-copy">
          <span class="dde-kicker">NOX LegalDesk Privacy</span>
          <h2 id="promo-b-title">Your documents belong to you.</h2>
          <p>
            Browser-local PDF preparation without mandatory sign-in or document upload. Keep sensitive drafts, court applications, and commercial schedules strictly inside your own device memory.
          </p>
          <div>
            <a class="thx-btn thx-btn--primary" href="/nox/">Explore Free PDF Tools &rarr;</a>
          </div>
        </div>

        <div class="dde-promo-visual">
          <div class="dde-promo-card" style="padding:0;overflow:hidden;">
            <div class="dde-browser-bar">
              <span>LOCAL BROWSER MEMORY BOUNDARY</span>
              <span class="thx-badge thx-badge--local">0 Bytes Uploaded</span>
            </div>
            <div class="dde-browser-body">
              <div class="dde-file-row">
                <strong>01_Agreement_Main_SAMPLE.pdf</strong>
                <span class="thx-mono" style="color:var(--thx-teal);">Pages 01&ndash;12 &bull; Verified Locally</span>
              </div>
              <div class="dde-file-row">
                <strong>02_Annexure_A_Schedule_SAMPLE.pdf</strong>
                <span class="thx-mono" style="color:var(--thx-teal);">Pages 13&ndash;20 &bull; Paginated</span>
              </div>
              <div class="dde-file-row">
                <strong>03_Party_Execution_Sheet_SAMPLE.pdf</strong>
                <span class="thx-mono" style="color:var(--thx-teal);">Pages 21&ndash;24 &bull; Indexed</span>
              </div>
              <p style="margin:2px 0 0;font-size:.78rem;color:var(--thx-muted);">
                Zero ads, zero external scripts, and zero server uploads inside NOX free tools.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Promotion C — Contract Management (ContractLifecyclePreview §6C) -->
    <section id="showcase-clm" class="dde-promo-band" aria-labelledby="promo-c-title">
      <div class="thx-container dde-promo-row">
        <div class="dde-promo-copy">
          <span class="dde-kicker">Contract Management &bull; Upcoming</span>
          <h2 id="promo-c-title">Stay in control of every agreement.</h2>
          <p>
            Keep contract information organized and execution progress visible. Track party details, expiry windows, and pending stamping or signature tasks cleanly in one sample register.
          </p>
          <div>
            <button type="button" class="thx-btn thx-btn--navy" data-open-tour="clm">Discover Contract Management &rarr;</button>
          </div>
        </div>

        <div class="dde-promo-visual">
          <div class="dde-promo-card">
            <div class="dde-promo-card-head">
              <span>CONTRACT LIFECYCLE REGISTER</span>
              <span>SAMPLE DATA &bull; UPCOMING</span>
            </div>
            <div class="dde-clm-wrap">
              <table class="dde-clm-table thx-tabular">
                <thead>
                  <tr><th>Ref</th><th>Agreement (Sample)</th><th>Expiry Target</th><th>Status</th></tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="thx-mono">SAMPLE-001</td>
                    <td>Master Services Agreement (Sample Co.)</td>
                    <td>15 Nov 2027</td>
                    <td><span class="thx-badge thx-badge--local">Preview Ready</span></td>
                  </tr>
                  <tr>
                    <td class="thx-mono">SAMPLE-002</td>
                    <td>Commercial Office Lease (Demo LLP)</td>
                    <td>01 Mar 2027</td>
                    <td><span class="thx-badge dde-badge-preview">Renewal Window</span></td>
                  </tr>
                  <tr>
                    <td class="thx-mono">SAMPLE-003</td>
                    <td>Mutual Confidentiality NDA (Sample)</td>
                    <td>30 Aug 2026</td>
                    <td><span class="thx-badge thx-badge--upcoming">Upcoming Sign</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Promotion D — Transaction Tracking (WorkflowTimeline §6D) -->
    <section id="showcase-tracking" class="dde-promo-band dde-promo-band--light" aria-labelledby="promo-d-title">
      <div class="thx-container dde-promo-row dde-promo-row--flip">
        <div class="dde-promo-copy">
          <span class="dde-kicker">Transaction Tracking</span>
          <h2 id="promo-d-title">Know where your document stands.</h2>
          <p>
            Access verified order updates and secure document delivery. Every execution transition logs cleanly in your customer drafts workspace, backed by optional notification alerts.
          </p>
          <div>
            <a class="thx-btn thx-btn--primary" href="/e-stamp/drafts/">Explore Order Tracking &rarr;</a>
          </div>
        </div>

        <div class="dde-promo-visual">
          <div class="dde-promo-card">
            <div class="dde-promo-card-head">
              <span>ORDER EXECUTION TIMELINE</span>
              <span>REF SAMPLE-001</span>
            </div>
            <ol class="dde-timeline">
              <li class="dde-timeline-item">
                <span class="dde-tl-dot">01</span>
                <div><strong style="display:block;font-size:.86rem;color:var(--thx-navy);">Consent &amp; SHA-256 Confirmed</strong><span style="font-size:.76rem;color:var(--thx-muted);">Document hash verified prior to vault transfer</span></div>
                <span class="thx-mono" style="font-size:.72rem;color:var(--thx-teal);">VERIFIED</span>
              </li>
              <li class="dde-timeline-item">
                <span class="dde-tl-dot">02</span>
                <div><strong style="display:block;font-size:.86rem;color:var(--thx-navy);">Test Sandbox Quote Recorded</strong><span style="font-size:.76rem;color:var(--thx-muted);">Itemized duty &amp; service breakdown fixture</span></div>
                <span class="thx-mono" style="font-size:.72rem;color:var(--thx-teal);">TEST FIXTURE</span>
              </li>
              <li class="dde-timeline-item">
                <span class="dde-tl-dot dde-tl-dot--sample">03</span>
                <div><strong style="display:block;font-size:.86rem;color:var(--thx-navy);">Sample Placement &amp; Alert Ready</strong><span style="font-size:.76rem;color:var(--thx-muted);">Sample completion ready in portal &amp; notification preview</span></div>
                <span class="thx-mono" style="font-size:.72rem;color:var(--thx-gold-deep);">SAMPLE ONLY</span>
              </li>
            </ol>
          </div>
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

    <!-- BeforeAfterComparison (§7) -->
    <section id="comparison" class="dde-compare-section" aria-labelledby="compare-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <div>
            <h2 id="compare-heading" class="dde-section-title">From fragmented manual handling to one connected workflow</h2>
            <p class="dde-section-sub">Practical structural clarity across every stage of document preparation and execution.</p>
          </div>
        </div>

        <div class="dde-compare-grid">
          <div class="dde-compare-card">
            <span class="thx-badge thx-badge--upcoming" style="width:fit-content;">Before &bull; Manual Handling</span>
            <h3 style="margin:0;color:var(--thx-navy);">Disconnected tools &amp; manual coordination</h3>
            <div class="dde-compare-rows">
              <div class="dde-compare-row"><small>Document organization</small><span>Files split across email threads, local folders, and ad-hoc websites</span></div>
              <div class="dde-compare-row"><small>Page numbering</small><span>Manual renumbering across printouts or separate PDF editors</span></div>
              <div class="dde-compare-row"><small>Legal index preparation</small><span>Hand-edited index tables that drift out of sync when pages move</span></div>
              <div class="dde-compare-row"><small>Execution tracking</small><span>Status scattered across verbal follow-ups and disconnected receipts</span></div>
              <div class="dde-compare-row"><small>Contract record management</small><span>Static spreadsheets without direct execution links or timeline history</span></div>
            </div>
          </div>

          <div class="dde-compare-card dde-compare-card--connected">
            <span class="thx-badge dde-badge-preview" style="width:fit-content;">After &bull; Connected Thrunox Workflow</span>
            <h3 style="margin:0;color:#ffffff;">Structured privacy-first workspace</h3>
            <div class="dde-compare-rows">
              <div class="dde-compare-row"><small>Document organization</small><span>Local NOX selection &amp; ordered packet preflight right in browser memory</span></div>
              <div class="dde-compare-row"><small>Page numbering</small><span>Deterministic pagination rules with clean front-matter exclusions</span></div>
              <div class="dde-compare-row"><small>Legal index preparation</small><span>Editable index entries paired with automated range recalculation</span></div>
              <div class="dde-compare-row"><small>Execution tracking</small><span>Explicit consent handoff, customer portal ledger &amp; opted-in alert support</span></div>
              <div class="dde-compare-row"><small>Contract record management</small><span>Unified contract metadata &amp; expiry awareness ready for future execution</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- AudienceUseCases (§8) -->
    <section id="audiences" class="dde-audience-section" aria-labelledby="audience-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <div>
            <h2 id="audience-heading" class="dde-section-title">Designed for real legal &amp; business document workflows</h2>
            <p class="dde-section-sub">Select a role to view practical workflows and matching available services.</p>
          </div>
        </div>

        <div id="ddeAudienceTabs" class="dde-audience-tabs" role="tablist" aria-label="Customer role selector">
          <button type="button" role="tab" class="dde-audience-btn" data-audience="advocates" aria-selected="true">Advocates and law firms</button>
          <button type="button" role="tab" class="dde-audience-btn" data-audience="corporate" aria-selected="false">Corporate legal teams</button>
          <button type="button" role="tab" class="dde-audience-btn" data-audience="startups" aria-selected="false">Startups and businesses</button>
          <button type="button" role="tab" class="dde-audience-btn" data-audience="individuals" aria-selected="false">Individuals</button>
        </div>

        <div class="dde-audience-shell">
          <div style="display:grid;gap:14px;">
            <h3 id="ddeAudienceTitle" style="margin:0;font-size:1.25rem;font-weight:800;color:var(--thx-navy);"></h3>
            <ul id="ddeAudienceBullets" class="dde-audience-list"></ul>
            <div id="ddeAudienceRec" style="font:700 .78rem/1.4 var(--thx-font-mono);color:var(--thx-teal);"></div>
            <div>
              <a id="ddeAudienceCta" class="thx-btn thx-btn--primary" href="/nox/">Open NOX LegalDesk &rarr;</a>
            </div>
          </div>

          <div id="ddeAudienceMock"></div>
        </div>
      </div>
    </section>

    <!-- PrivacyBoundaryVisual (§9) -->
    <section id="privacy-boundary" class="dde-privacy-arch" aria-labelledby="privacy-arch-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <div>
            <h2 id="privacy-arch-heading" class="dde-section-title">Clear Privacy Boundary: Free Local Work vs Authorized Execution</h2>
            <p class="dde-section-sub">Free PDF files never upload. Paid transfer occurs strictly after explicit customer consent.</p>
          </div>
        </div>

        <div class="dde-zone-grid">
          <div class="dde-zone-card">
            <span class="thx-badge thx-badge--local" style="width:fit-content;">Zone A &bull; Customer Device</span>
            <h3 style="margin:0;color:var(--thx-navy);">NOX Browser-Local Preparation</h3>
            <ul style="margin:0;padding-left:18px;font-size:.88rem;color:var(--thx-ink);display:grid;gap:5px;">
              <li>On-device file selection &amp; page rendering via self-hosted scripts</li>
              <li>Client-side SHA-256 checksum computation</li>
              <li>Zero mandatory login, zero ads, and zero analytics tracking inside workspace</li>
              <li>Free PDF preparation stays purely in browser RAM (0 bytes uploaded)</li>
            </ul>
          </div>

          <div class="dde-zone-gate">
            <strong style="font-size:.82rem;">Explicit Consent Gate</strong>
            <span style="font-size:.76rem;color:var(--thx-muted);">Unchecked by default.<br>Discloses destination,<br>file hash &amp; retention.</span>
            <span class="thx-mono" style="font-size:.74rem;font-weight:700;color:var(--thx-gold-deep);">&rarr; USER AUTHORIZES &rarr;</span>
          </div>

          <div class="dde-zone-card dde-zone-card--paid">
            <span class="thx-badge dde-badge-preview" style="width:fit-content;">Zone B &bull; Authorized Paid Execution</span>
            <h3 style="margin:0;color:#ffffff;">Consent-Authorized Execution Portal</h3>
            <ul style="margin:0;padding-left:18px;font-size:.88rem;color:#cbd5e1;display:grid;gap:5px;">
              <li>Authenticated user session inside private isolated account storage</li>
              <li>Verified duty fixture / quote validation &amp; checkout confirmation</li>
              <li>Applicable provider processing (Staging Preview today; live post onboarding)</li>
              <li>Temporary upload retention target limited cleanly to 7 days</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- WhatsAppNotificationPreview (§10) -->
    <section id="notifications" class="dde-whatsapp-section" aria-labelledby="wa-heading">
      <div class="thx-container dde-wa-grid">
        <div style="display:grid;gap:12px;">
          <span class="dde-kicker">Opt-In Status Alerts</span>
          <h2 id="wa-heading" class="dde-section-title">Execution notifications delivered where your team expects them</h2>
          <p style="margin:0;font-size:.94rem;color:var(--thx-muted);">
            Once live provider execution connects cleanly, customers can choose optional WhatsApp updates for order progress updates without checking email continuously.
          </p>
          <ul style="margin:0;padding-left:18px;font-size:.88rem;color:var(--thx-muted);display:grid;gap:6px;">
            <li><strong>Explicit Opt-In Required:</strong> Configurable per account inside <a href="/e-stamp/drafts/">Customer Portal / Drafts</a>.</li>
            <li><strong>Email &amp; Portal Fallback:</strong> Every status transition and document download remains accessible via portal and email.</li>
            <li><strong>No Sensitive Data Shared:</strong> Notification previews exclude Aadhaar numbers, OTP codes, payment credentials, and full PDF contents.</li>
          </ul>
        </div>

        <div>
          <div class="dde-phone-frame" aria-label="Sample WhatsApp execution notification demonstration">
            <div class="dde-phone-screen">
              <div class="dde-phone-top">
                <span>Thrunox Alerts</span>
                <span class="thx-mono" style="font-size:.68rem;color:#99f6e4;">SAMPLE DEMO</span>
              </div>
              <div class="dde-wa-bubble">
                <span class="thx-badge dde-badge-preview" style="width:fit-content;font-size:.62rem;color:var(--thx-gold-deep);">Sample Demonstration Only</span>
                <p style="margin:4px 0 0;font-weight:700;color:var(--thx-navy);">Your document execution is complete.</p>
                <p style="margin:0;">Order reference: <strong class="thx-mono">SAMPLE-001</strong>.</p>
                <p style="margin:0;color:var(--thx-teal);font-weight:700;">View document and invoice securely.</p>
                <span style="font-size:.7rem;color:var(--thx-muted);text-align:right;">Opt-In Preference Example &bull; Verified Status</span>
              </div>
            </div>
          </div>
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

    <!-- FAQSection (§13) -->
    <section id="faq" class="dde-faq-section" aria-labelledby="faq-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <div>
            <h2 id="faq-heading" class="dde-section-title">Frequently Asked Questions</h2>
            <p class="dde-section-sub">Straight answers on privacy boundaries, staging previews, and account requirements.</p>
          </div>
          <a class="thx-btn thx-btn--secondary" href="/support/">Contact Enterprise Desk &rarr;</a>
        </div>

        <div class="dde-faq-list">
          <details class="dde-faq-item" open>
            <summary><span>Are my files uploaded when using NOX LegalDesk free PDF tools?</span><span aria-hidden="true">+</span></summary>
            <p>No. Free NOX PDF inspection runs completely inside your browser memory using self-hosted scripts. Filenames, text, page counts, and hashes stay on your device (0 bytes uploaded).</p>
          </details>
          <details class="dde-faq-item">
            <summary><span>Does the E-Stamp workflow on staging issue real statutory stamp certificates right now?</span><span aria-hidden="true">+</span></summary>
            <p>No. This staging environment provides a realistic Page-1 placement preview and fixed mock testing fee fixture (&#8377;125) without collecting real payments or issuing statutory certificates.</p>
          </details>
          <details class="dde-faq-item">
            <summary><span>Do I need to create an account before inspecting PDFs?</span><span aria-hidden="true">+</span></summary>
            <p>No. Authentication applies only when saving execution drafts or authorizing paid document transfer inside your private customer portal (`/e-stamp/drafts/`).</p>
          </details>
          <details class="dde-faq-item">
            <summary><span>What file size caps apply to free browser-local NOX PDF preparation?</span><span aria-hidden="true">+</span></summary>
            <p>Configurable device safety limits are 40 MB per file / 100 MB combined / 20 files / 300 pages on desktop, and 15 MB per file / 30 MB combined / 10 files / 100 pages on mobile.</p>
          </details>
          <details class="dde-faq-item">
            <summary><span>How do WhatsApp updates and email notifications work?</span><span aria-hidden="true">+</span></summary>
            <p>WhatsApp execution notifications are strictly opt-in from your customer profile. Customers who prefer not to use WhatsApp continue receiving updates via email and portal order status.</p>
          </details>
        </div>
      </div>
    </section>

    <!-- Closing ConversionCTA (§13) -->
    <section class="dde-cta-band" aria-labelledby="final-cta-title">
      <div class="thx-container">
        <h2 id="final-cta-title">Make your next document digital.</h2>
        <p style="margin:0 auto 20px;color:#cbd5e1;max-width:52ch;">
          Start with privacy-first local PDF preparation in NOX LegalDesk or test our guided E-Stamp preview today.
        </p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
          <a class="thx-btn thx-btn--primary" href="/e-stamp/">Start Execution</a>
          <a class="thx-btn thx-btn--ghost-dark" href="/nox/">Explore Free PDF Tools</a>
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
          <h3>Support &amp; Governance</h3>
          <ul>
            <li><a href="/support/">Enterprise Support Desk</a></li>
            <li><a href="/roadmap/">Release Roadmap</a></li>
            <li><a href="/privacy-policy.pdf" target="_blank" rel="noopener noreferrer">Privacy Policy</a></li>
            <li><a href="/terms-and-conditions.pdf" target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</a></li>
            <li><a href="/">Thrunox Corporate Site</a></li>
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
      This workflow unlocks after provider onboarding and sandbox validation. You can explore the E-Stamp preview today or contact our Enterprise Support Desk.
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:10px;">
      <a class="thx-btn thx-btn--primary" href="/e-stamp/">Try E-Stamp Preview</a>
      <a class="thx-btn thx-btn--secondary" href="/support/">Enterprise Support Desk</a>
      <button type="button" class="thx-btn thx-btn--secondary" data-close-dialog>Close</button>
    </div>
  </dialog>

  <script src="/shared/shell.js" defer></script>
  <script src="/dde/dde.js" defer></script>
</body>
</html>
