<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thrunox Digital Document Execution (DDE) + NOX LegalDesk</title>
  <meta name="description" content="Prepare. Stamp. Sign. Manage. Unified workspace for Digital Document Execution and privacy-first browser-local legal PDF utilities by Thrunox Systems LLP.">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="stylesheet" href="/shared/fonts.css">
  <link rel="stylesheet" href="/shared/tokens.css">
  <link rel="stylesheet" href="/shared/shell.css">
  <link rel="stylesheet" href="/dde/dde.css">
</head>
<body class="thx-app-body">

  <!-- Section A: Sticky Global Product Header (72px Desktop / 64px Mobile) -->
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
            <a href="/e-stamp/" role="menuitem"><span>E-Stamp</span><span class="thx-badge thx-badge--live">Live Staging</span></a>
            <a href="#services" role="menuitem"><span>E-Sign</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
            <a href="#services" role="menuitem"><span>E-Stamp + E-Sign</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
            <a href="#services" role="menuitem"><span>Contract Management</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
          </div>
        </div>
        <a class="thx-nav-link" href="/nox/">NOX LegalDesk</a>
        <a class="thx-nav-link" href="/e-stamp/drafts/">Track Order</a>
        <a class="thx-nav-link" href="#how-it-works">Help &amp; Support</a>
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
        <a href="/e-stamp/"><span>E-Stamp Execution</span><span class="thx-badge thx-badge--live">Live Staging</span></a>
        <a href="/nox/">NOX LegalDesk (Free PDF Tools)</a>
        <a href="/e-stamp/drafts/">Sign In / Track Saved Drafts</a>
        <a href="#how-it-works">How It Works &amp; Limits</a>
        <a href="/">Back to Thrunox Corporate Site</a>
      </nav>
    </div>
  </header>

  <main>
    <!-- Section B: Compact Action-First Navy Hero -->
    <section class="dde-hero" aria-labelledby="dde-hero-title">
      <div class="thx-container dde-hero-grid">
        <div>
          <h1 id="dde-hero-title" class="dde-hero-title">Prepare. Stamp. Sign. Manage.</h1>
          <p class="dde-hero-sub">
            Your unified workspace for digital document execution and privacy-first legal PDF preparation.
          </p>
          <div class="dde-hero-actions">
            <a class="thx-btn thx-btn--primary" href="/e-stamp/">Start Execution</a>
            <a class="thx-btn thx-btn--ghost-dark" href="#nox-tools">Explore Free PDF Tools</a>
          </div>
        </div>

        <div class="dde-hero-diagram" aria-label="Document execution flow overview">
          <svg viewBox="0 0 420 96" width="100%" height="96" role="img" aria-label="Prepare to Stamp to Sign to Completed flow">
            <rect x="4" y="16" width="84" height="60" rx="8" fill="#182331" stroke="#3c5267" stroke-width="1.5"/>
            <text x="46" y="42" text-anchor="middle" fill="#99f6e4" font-size="10" font-family="JetBrains Mono, monospace" font-weight="700">01 PREPARE</text>
            <text x="46" y="59" text-anchor="middle" fill="#f8fafc" font-size="11" font-family="Manrope, sans-serif" font-weight="700">Local PDF</text>

            <path d="M92 46 H108" stroke="#eac47b" stroke-width="2" stroke-linecap="round"/>
            <polygon points="107,41 114,46 107,51" fill="#eac47b"/>

            <rect x="116" y="16" width="84" height="60" rx="8" fill="#182331" stroke="#eac47b" stroke-width="1.75"/>
            <text x="158" y="42" text-anchor="middle" fill="#eac47b" font-size="10" font-family="JetBrains Mono, monospace" font-weight="700">02 STAMP</text>
            <text x="158" y="59" text-anchor="middle" fill="#ffffff" font-size="11" font-family="Manrope, sans-serif" font-weight="700">E-Stamp</text>

            <path d="M204 46 H220" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/>

            <rect x="224" y="16" width="84" height="60" rx="8" fill="#182331" stroke="#3c5267" stroke-width="1.5"/>
            <text x="266" y="42" text-anchor="middle" fill="#cbd5e1" font-size="10" font-family="JetBrains Mono, monospace" font-weight="700">03 SIGN</text>
            <text x="266" y="59" text-anchor="middle" fill="#cbd5e1" font-size="11" font-family="Manrope, sans-serif" font-weight="700">Upcoming</text>

            <path d="M312 46 H328" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/>

            <rect x="332" y="16" width="84" height="60" rx="8" fill="#182331" stroke="#0d7a72" stroke-width="1.5"/>
            <text x="374" y="42" text-anchor="middle" fill="#99f6e4" font-size="10" font-family="JetBrains Mono, monospace" font-weight="700">04 READY</text>
            <text x="374" y="59" text-anchor="middle" fill="#ffffff" font-size="11" font-family="Manrope, sans-serif" font-weight="700">Verified</text>
          </svg>
          <p class="dde-hero-diagram-caption">Prepare locally &rarr; Stamp on verified quote &rarr; Sign &amp; track in portal</p>
        </div>
      </div>
    </section>

    <!-- Section C: Four Equal Paid Services Cards -->
    <section id="services" class="dde-services" aria-labelledby="dde-services-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <h2 id="dde-services-heading" class="dde-section-title">Digital execution services</h2>
          <p class="dde-section-sub">Consent-authorized paid legal execution with verified order tracking.</p>
        </div>

        <div class="dde-services-grid">
          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>
                </span>
                <span class="thx-badge thx-badge--live">Live Staging</span>
              </div>
              <h3>E-Stamp</h3>
              <p>Review stamp duty and initiate digital stamping.</p>
              <p class="dde-service-benefit">Includes local Page-1 stamp preview &amp; saved draft sync.</p>
            </div>
            <a class="thx-btn thx-btn--primary dde-service-cta" href="/e-stamp/">Start E-Stamp</a>
          </article>

          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                </span>
                <span class="thx-badge thx-badge--upcoming">Upcoming</span>
              </div>
              <h3>E-Sign</h3>
              <p>Prepare a PDF and request electronic signatures.</p>
              <p class="dde-service-benefit">Structured signer order, audit trail &amp; status updates.</p>
            </div>
            <button type="button" class="thx-btn thx-btn--ghost-dark dde-service-cta" data-upcoming-service="E-Sign">Upcoming · Availability</button>
          </article>

          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>
                </span>
                <span class="thx-badge thx-badge--upcoming">Upcoming</span>
              </div>
              <h3>E-Stamp + E-Sign</h3>
              <p>Stamp and then sign through one guided order.</p>
              <p class="dde-service-benefit">Sequential execution protecting completed stamps cleanly.</p>
            </div>
            <button type="button" class="thx-btn thx-btn--ghost-dark dde-service-cta" data-upcoming-service="Combined E-Stamp + E-Sign">Upcoming · Availability</button>
          </article>

          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
                </span>
                <span class="thx-badge thx-badge--upcoming">Upcoming</span>
              </div>
              <h3>Contract management</h3>
              <p>Organise contract records and initiate execution.</p>
              <p class="dde-service-benefit">Contract Lifecycle Management (CLM): parties, expiry &amp; drafts.</p>
            </div>
            <button type="button" class="thx-btn thx-btn--ghost-dark dde-service-cta" data-upcoming-service="Contract Lifecycle Management (CLM)">Upcoming · Availability</button>
          </article>
        </div>
      </div>
    </section>

    <!-- Section D: Privacy Boundary Strip -->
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

    <!-- Section E: NOX LegalDesk Free Tool Grid (Committed P0 Core Only) -->
    <section id="nox-tools" class="dde-nox-section" aria-labelledby="dde-nox-title">
      <div class="thx-container">
        <div class="dde-nox-head">
          <div class="dde-nox-title-row">
            <h2 id="dde-nox-title" class="dde-section-title">NOX LegalDesk — Free PDF &amp; Legal Tools</h2>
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

    <!-- Section F & G: Three-Stage How It Works + DPIIT Recognition -->
    <section id="how-it-works" class="dde-steps-trust" aria-labelledby="dde-how-title">
      <div class="thx-container">
        <div class="dde-section-head">
          <h2 id="dde-how-title" class="dde-section-title">How it works</h2>
          <p class="dde-section-sub">Three transparent stages from local preparation to verified completion.</p>
        </div>

        <div class="dde-how-grid">
          <article class="dde-how-card">
            <span class="dde-how-num">STAGE 01</span>
            <h3>1. Prepare your documents</h3>
            <p>Inspect PDFs locally via NOX LegalDesk or upload an eligible PDF directly inside a paid execution workflow.</p>
          </article>
          <article class="dde-how-card">
            <span class="dde-how-num">STAGE 02</span>
            <h3>2. Review and authorize execution</h3>
            <p>Review itemized estimates returned from our pricing adapter and check explicit consent before any document upload occurs.</p>
          </article>
          <article class="dde-how-card">
            <span class="dde-how-num">STAGE 03</span>
            <h3>3. Track and download completed documents</h3>
            <p>Track server-verified payment and provider status inside your portal and download completed deliverables via expiring links.</p>
          </article>
        </div>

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

  <!-- Section H: Corporate Footer -->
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
            <li><a href="/e-stamp/">E-Stamp Execution</a></li>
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

  <!-- Modals: Local Resource Limits & Upcoming Service Disclosure -->
  <dialog id="ddeLimitsDialog" class="dde-dialog" aria-labelledby="ddeLimitsTitle">
    <h3 id="ddeLimitsTitle">Local Processing Limits &amp; Privacy</h3>
    <p style="margin:0;font-size:.88rem;color:var(--thx-muted);">
      Free NOX utilities run completely inside browser memory to protect confidential documents and prevent device crashes:
    </p>
    <table class="dde-limits-table">
      <thead>
        <tr>
          <th>Limit (Configurable Cap)</th>
          <th>Desktop</th>
          <th>Mobile</th>
        </tr>
      </thead>
      <tbody class="thx-tabular">
        <tr><td>Single PDF file</td><td>40 MB</td><td>15 MB</td></tr>
        <tr><td>Combined job size</td><td>100 MB</td><td>30 MB</td></tr>
        <tr><td>Maximum source files</td><td>20 files</td><td>10 files</td></tr>
        <tr><td>Maximum source pages</td><td>300 pages</td><td>100 pages</td></tr>
      </tbody>
    </table>
    <p style="margin:0 0 14px;font-size:.8rem;color:var(--thx-muted);">
      Note: Caps represent browser safety limits, not guaranteed device memory or third-party provider limits.
    </p>
    <button type="button" class="thx-btn thx-btn--navy" data-close-dialog>Close</button>
  </dialog>

  <dialog id="ddeUpcomingDialog" class="dde-dialog" aria-labelledby="ddeUpcomingTitle">
    <h3 id="ddeUpcomingTitle"><span id="ddeUpcomingName">Service</span> — Upcoming Availability</h3>
    <p style="margin:0 0 12px;font-size:.9rem;color:var(--thx-muted);">
      This workflow is scheduled for upcoming release after sandbox verification and provider onboarding. To evaluate E-Stamp preview today or speak with our team, choose an option below:
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:10px;">
      <a class="thx-btn thx-btn--primary" href="/e-stamp/">Try Live E-Stamp Preview</a>
      <a class="thx-btn thx-btn--secondary" href="mailto:contact@thrunoxsystems.in?subject=Thrunox%20DDE%20Upcoming%20Enquiry">Email Support</a>
      <button type="button" class="thx-btn thx-btn--secondary" data-close-dialog>Close</button>
    </div>
  </dialog>

  <script src="/shared/shell.js" defer></script>
  <script src="/dde/dde.js" defer></script>
</body>
</html>
