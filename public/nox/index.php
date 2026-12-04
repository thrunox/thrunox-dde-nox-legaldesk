<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NOX LegalDesk — Free Browser-Local PDF &amp; Legal Tools | Thrunox Systems LLP</title>
  <meta name="description" content="NOX LegalDesk free on-device legal PDF workspace by Thrunox Systems LLP. Zero uploads, zero registration, self-hosted browser preflight &amp; utility catalog.">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="stylesheet" href="/shared/fonts.css">
  <link rel="stylesheet" href="/shared/tokens.css">
  <link rel="stylesheet" href="/shared/shell.css">
  <link rel="stylesheet" href="/nox/nox.css">
</head>
<body class="thx-app-body">

  <!-- Shared Public Header (Zero external CDN calls — self-hosted fonts & SVG icons only) -->
  <header class="thx-header">
    <div class="thx-container thx-header-inner">
      <a class="thx-brand" href="/dde/" aria-label="Thrunox DDE and NOX LegalDesk Home">
        <img src="/1000081988-removebg-preview.png" alt="Thrunox Systems LLP">
        <span class="thx-brand-divider" aria-hidden="true"></span>
        <span class="thx-product-id">
          <span class="thx-product-name">NOX LegalDesk</span>
          <span class="thx-product-sub">Local PDF Workspace</span>
        </span>
      </a>

      <nav class="thx-nav" aria-label="Primary navigation">
        <div class="thx-nav-item" data-dropdown-root>
          <button
            type="button"
            class="thx-nav-trigger"
            data-dropdown-trigger
            aria-expanded="false"
            aria-controls="noxExecDropdown">
            Digital Execution
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div id="noxExecDropdown" class="thx-dropdown" role="menu">
            <a href="/e-stamp/" role="menuitem"><span>E-Stamp</span><span class="thx-badge thx-badge--upcoming" style="background:rgba(234,196,123,.2);color:var(--thx-gold-deep);border-color:#d4bf98;">Staging Preview</span></a>
            <a href="/dde/#services" role="menuitem"><span>E-Sign</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
            <a href="/dde/#services" role="menuitem"><span>E-Stamp + E-Sign</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
            <a href="/dde/#services" role="menuitem"><span>Contract Management</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
          </div>
        </div>
        <a class="thx-nav-link" href="/nox/" aria-current="page">NOX LegalDesk</a>
        <a class="thx-nav-link" href="/e-stamp/drafts/">Track Order</a>
        <a class="thx-nav-link" href="/support/">Enterprise Support</a>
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
      <nav class="thx-drawer-links" aria-label="Mobile navigation">
        <a href="/dde/#services"><span>Digital Execution</span><span class="thx-badge thx-badge--upcoming" style="background:rgba(234,196,123,.2);color:var(--thx-gold-deep);border-color:#d4bf98;">Staging Preview</span></a>
        <a href="/nox/">NOX LegalDesk (Free PDF Tools)</a>
        <a href="/e-stamp/drafts/">Track Order / Sign In</a>
        <a href="/support/">Enterprise Support Desk</a>
        <a href="/">Back to Thrunox Corporate Site</a>
      </nav>
    </div>
  </header>

  <!-- Band 1: Privacy-First Hero Banner -->
  <section class="nox-hero" aria-labelledby="nox-heading">
    <div class="thx-container nox-hero-row">
      <div class="nox-hero-title-group">
        <div class="nox-title-flex">
          <h1 id="nox-heading" class="nox-hero-title">NOX LegalDesk — Free PDF &amp; Legal Tools</h1>
          <span class="thx-badge thx-badge--local">Free &bull; On-device &bull; No sign-in required</span>
        </div>
        <p class="nox-hero-sub">
          Inspect PDFs locally, compute client-side SHA-256 checksums, and prepare legal briefs right in your browser. Zero document bytes, filenames, text, or previews ever leave your device unless you explicitly authorize paid execution.
        </p>
      </div>

      <div class="nox-hero-caps thx-tabular" aria-label="Configurable browser processing limits">
        <div class="nox-cap-item">
          <span>Desktop Limit</span>
          <strong>40 MB/file &bull; 100 MB &bull; 300p</strong>
        </div>
        <div class="nox-cap-item">
          <span>Mobile Limit</span>
          <strong>15 MB/file &bull; 30 MB &bull; 100p</strong>
        </div>
        <div class="nox-cap-item">
          <span>Max Source Files</span>
          <strong>20 Desktop / 10 Mobile</strong>
        </div>
        <div class="nox-cap-item">
          <span>Network Policy</span>
          <strong>0 Bytes Transmitted</strong>
        </div>
      </div>
    </div>
  </section>

  <main class="nox-main-band">
    <div class="thx-container">

      <!-- Band 2: Shared On-Device PDF Inspector & Preflight Workbench -->
      <section class="nox-workbench" aria-labelledby="noxWbToolLabel">
        <div class="nox-wb-topbar">
          <div class="nox-wb-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
            <span id="noxWbToolLabel">Preflight Mode: Merge PDF</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <span class="thx-badge thx-badge--local">Local Worker Engine Ready</span>
            <button type="button" id="noxClearBtn" class="thx-btn thx-btn--secondary" style="min-height:38px;padding:6px 12px;font-size:.82rem;" disabled>Cancel / Clear</button>
          </div>
        </div>

        <div class="nox-wb-body">
          <!-- Left Panel: Local File Selector & Queue -->
          <div class="nox-wb-left">
            <div id="noxDropzone" class="nox-dropzone">
              <p>Choose PDF files<br><span style="font-weight:500;color:var(--thx-muted);">or drag them here.</span></p>
              <input id="noxFileInput" type="file" accept="application/pdf,.pdf" multiple class="thx-sr-only">
              <button type="button" id="noxSelectFilesBtn" class="thx-btn thx-btn--navy" style="width:100%;">
                Select files
              </button>
            </div>

            <div id="noxSigWarning" class="nox-wb-status is-warning" hidden>
              Digital signature marker detected. Free inspection leaves originals intact; editing signed PDFs will invalidate prior cryptographic signatures.
            </div>

            <ul id="noxFileList" class="nox-file-list" aria-live="polite"></ul>
          </div>

          <!-- Center Panel: Crisp PDF Aspect-Safe Preview -->
          <div id="noxCanvasStage" class="nox-wb-center">
            <div id="noxCanvasToolbar" class="nox-canvas-toolbar" hidden>
              <div style="display:flex;gap:6px;align-items:center;">
                <button type="button" id="noxPrevPage" class="thx-btn thx-btn--secondary" style="min-height:38px;padding:6px 12px;">&lsaquo; Prev</button>
                <span id="noxPageIndicator" class="thx-tabular" style="font-size:.84rem;font-weight:700;padding:0 6px;">Page 1 of 1</span>
                <button type="button" id="noxNextPage" class="thx-btn thx-btn--secondary" style="min-height:38px;padding:6px 12px;">Next &rsaquo;</button>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" id="noxZoomFit" class="thx-btn thx-btn--secondary" style="min-height:38px;padding:6px 12px;">Fit page</button>
                <button type="button" id="noxZoomIn" class="thx-btn thx-btn--secondary" style="min-height:38px;padding:6px 12px;">Zoom +</button>
              </div>
            </div>

            <div id="noxEmptyCanvas" class="nox-empty-canvas">
              <strong style="display:block;color:var(--thx-navy);margin-bottom:6px;">No local PDF loaded yet</strong>
              Select a PDF file on the left to inspect pages, detect encryption or existing signatures, and verify SHA-256 locally without uploading.
            </div>

            <div id="noxCanvasWrap" class="nox-canvas-wrap" hidden>
              <canvas id="noxPreviewCanvas"></canvas>
            </div>
          </div>

          <!-- Right Panel: Selected Tool Specification & Action Boundaries -->
          <div class="nox-wb-right">
            <div>
              <span class="thx-badge thx-badge--upcoming" style="margin-bottom:8px;">Selected Utility Guide</span>
              <h2 id="noxActiveToolTitle" style="margin:0 0 8px;font-size:1.12rem;color:var(--thx-navy);">Merge PDF</h2>
              <p id="noxActiveToolSummary" style="margin:0 0 12px;font-size:.86rem;color:var(--thx-muted);">
                Combine multiple PDF files in chosen order while keeping original files untouched.
              </p>
              <p id="noxActiveToolGateNote" class="nox-wb-status">
                Preflight &amp; page inspection run locally now; interactive multi-file assembly &amp; download builder is scheduled under upcoming NOX tools rollout.
              </p>
            </div>

            <div style="display:grid;gap:8px;">
              <a class="thx-btn thx-btn--primary" href="/e-stamp/">Use File in E-Stamp Preview &rarr;</a>
              <a class="thx-btn thx-btn--secondary" href="/dde/">View All Paid &amp; Free Services</a>
            </div>
          </div>
        </div>

        <div class="nox-wb-footer">
          <div id="noxCounterLine" class="nox-counter-line thx-tabular">0/20 files &bull; 0/300 pages &bull; 0.00 MB used</div>
          <p id="noxWbStatus" class="nox-wb-status" role="status" aria-live="polite" style="margin:0;"></p>
        </div>
      </section>

      <!-- Band 3: Searchable Approved PDF Utility Directory -->
      <section aria-labelledby="nox-catalog-heading">
        <div class="nox-catalog-head">
          <div>
            <h2 id="nox-catalog-heading">Approved NOX PDF Utilities</h2>
            <p style="margin:4px 0 0;font-size:.88rem;color:var(--thx-muted);">
              Click any utility below to review its browser-local capabilities or test your PDF in the local preflight canvas above.
            </p>
          </div>
          <span class="thx-badge thx-badge--local">Browser-Local Engine</span>
        </div>

        <div class="nox-filter-row">
          <div class="nox-search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <label for="noxSearchInput" class="thx-sr-only">Filter approved tools</label>
            <input id="noxSearchInput" type="search" placeholder="Search approved tools (merge, split, pagination, index, annexures)...">
          </div>
          <button id="noxSearchReset" type="button" class="thx-btn thx-btn--secondary" hidden>Clear filter</button>
        </div>

        <div class="nox-tools-grid">
          <button
            type="button"
            id="tool-merge"
            class="nox-tool-btn is-selected"
            aria-pressed="true"
            data-tool-name="Merge PDF"
            data-tool-summary="Multi-file selection, ordering &amp; page preview completely in browser memory without overwriting originals."
            data-tool-status-note="Local preflight ready above; browser multi-file merge export unlocks in the upcoming core utilities release."
            data-search="merge pdf combine join files organise documents">
            <div>
              <span class="nox-tool-cat">Organise documents</span>
              <h3>Merge PDF</h3>
              <p>Combine multiple PDF files locally while keeping all originals untouched.</p>
            </div>
            <div class="nox-tool-foot">
              <span class="thx-badge thx-badge--upcoming">Upcoming Builder</span>
              <span style="font-size:.8rem;font-weight:700;color:var(--thx-navy);">Preflight Ready</span>
            </div>
          </button>

          <button
            type="button"
            id="tool-split"
            class="nox-tool-btn"
            aria-pressed="false"
            data-tool-name="Split PDF"
            data-tool-summary="Extract explicit page ranges or separate sections accurately with validation against out-of-range inputs."
            data-tool-status-note="Local preflight checks page count above; range extractor unlocks in the upcoming core utilities release."
            data-search="split pdf extract pages range divide organise documents">
            <div>
              <span class="nox-tool-cat">Organise documents</span>
              <h3>Split PDF</h3>
              <p>Extract page ranges or separate PDFs cleanly inside browser memory.</p>
            </div>
            <div class="nox-tool-foot">
              <span class="thx-badge thx-badge--upcoming">Upcoming Builder</span>
              <span style="font-size:.8rem;font-weight:700;color:var(--thx-navy);">Preflight Ready</span>
            </div>
          </button>

          <button
            type="button"
            id="tool-rearrange"
            class="nox-tool-btn"
            aria-pressed="false"
            data-tool-name="Rearrange Pages"
            data-tool-summary="Drag-and-drop &amp; keyboard page ordering, rotate, delete and undo with lazy thumbnail rendering."
            data-tool-status-note="Single-page inspection available above; three-panel thumbnail sorter unlocks in upcoming core utilities."
            data-search="rearrange pages reorder rotate delete undo thumbnails organise documents">
            <div>
              <span class="nox-tool-cat">Organise documents</span>
              <h3>Rearrange Pages</h3>
              <p>Reorder, rotate, or delete pages with accessible keyboard move controls.</p>
            </div>
            <div class="nox-tool-foot">
              <span class="thx-badge thx-badge--upcoming">Upcoming Builder</span>
              <span style="font-size:.8rem;font-weight:700;color:var(--thx-navy);">Preflight Ready</span>
            </div>
          </button>

          <button
            type="button"
            id="tool-pagination"
            class="nox-tool-btn"
            aria-pressed="false"
            data-tool-name="Pagination"
            data-tool-summary="Configure start number, placement position and index page exclusions directly before local output."
            data-tool-status-note="Local inspection available above; pagination stamping unlocks in the upcoming legal preparation release."
            data-search="pagination page numbering numbers header footer legal document preparation">
            <div>
              <span class="nox-tool-cat">Legal document preparation</span>
              <h3>Pagination</h3>
              <p>Apply deterministic page numbers across assembled documents locally.</p>
            </div>
            <div class="nox-tool-foot">
              <span class="thx-badge thx-badge--upcoming">Upcoming Builder</span>
              <span style="font-size:.8rem;font-weight:700;color:var(--thx-navy);">Preflight Ready</span>
            </div>
          </button>

          <button
            type="button"
            id="tool-legal-index"
            class="nox-tool-btn"
            aria-pressed="false"
            data-tool-name="Legal Index"
            data-tool-summary="Editable section titles and dynamically computed page ranges in a tabular legal index preview."
            data-tool-status-note="Unlocks in upcoming legal preparation module with stale-index safety guard."
            data-search="legal index table of contents toc page ranges navigation">
            <div>
              <span class="nox-tool-cat">Index &amp; navigation</span>
              <h3>Legal Index</h3>
              <p>Generate editable brief indices with deterministic page range calculation.</p>
            </div>
            <div class="nox-tool-foot">
              <span class="thx-badge thx-badge--upcoming">Upcoming Builder</span>
              <span style="font-size:.8rem;font-weight:700;color:var(--thx-navy);">Preflight Ready</span>
            </div>
          </button>

          <button
            type="button"
            id="tool-annexures"
            class="nox-tool-btn"
            aria-pressed="false"
            data-tool-name="Annexures"
            data-tool-summary="Alphabetical or numeric annexure numbering with divider sheets and duplicate label detection."
            data-tool-status-note="Unlocks in the upcoming legal document preparation release."
            data-search="annexures exhibits divider alphabetical numeric legal document preparation">
            <div>
              <span class="nox-tool-cat">Legal document preparation</span>
              <h3>Annexures</h3>
              <p>Insert alphabetical/numeric annexure labels and clean divider sheets locally.</p>
            </div>
            <div class="nox-tool-foot">
              <span class="thx-badge thx-badge--upcoming">Upcoming Builder</span>
              <span style="font-size:.8rem;font-weight:700;color:var(--thx-navy);">Preflight Ready</span>
            </div>
          </button>

          <button
            type="button"
            id="tool-bookmarks"
            class="nox-tool-btn"
            aria-pressed="false"
            data-tool-name="Bookmarks"
            data-tool-summary="Editable document outline titles and destination page mapping validated for clickable reader outlines."
            data-tool-status-note="Scheduled for upcoming release following reader outline compatibility checks."
            data-search="bookmarks outline navigation clickable toc index">
            <div>
              <span class="nox-tool-cat">Index &amp; navigation</span>
              <h3>Bookmarks</h3>
              <p>Author clickable PDF outline destinations aligned with index entries.</p>
            </div>
            <div class="nox-tool-foot">
              <span class="thx-badge thx-badge--upcoming">Upcoming Builder</span>
              <span style="font-size:.8rem;font-weight:700;color:var(--thx-navy);">Preflight Ready</span>
            </div>
          </button>

          <button
            type="button"
            id="tool-regenerate"
            class="nox-tool-btn"
            aria-pressed="false"
            data-tool-name="Regenerate Index"
            data-tool-summary="Contextual workbench action recomputing page offsets, pagination and outlines whenever pages change."
            data-tool-status-note="Contextual action inside the assembly workbench blocking stale index exports until regenerated."
            data-search="regenerate index refresh recalculate offsets table of contents navigation">
            <div>
              <span class="nox-tool-cat">Index &amp; navigation</span>
              <h3>Regenerate Index</h3>
              <p>Recompute numbering &amp; ranges cleanly after rearranging or inserting pages.</p>
            </div>
            <div class="nox-tool-foot">
              <span class="thx-badge thx-badge--upcoming">Contextual Tool</span>
              <span style="font-size:.8rem;font-weight:700;color:var(--thx-navy);">Preflight Ready</span>
            </div>
          </button>
        </div>

        <div id="noxSearchEmpty" class="nox-workbench" style="padding:22px;text-align:center;" hidden>
          <p style="margin:0 0 10px;font-weight:700;color:var(--thx-navy);">No approved utilities match your search.</p>
          <button id="noxEmptyReset" type="button" class="thx-btn thx-btn--navy">Reset tool filter</button>
        </div>
      </section>

      <!-- Band 4: Privacy Guarantees (§23) -->
      <section id="privacy-guarantees" aria-labelledby="nox-priv-heading">
        <h2 id="nox-priv-heading" style="margin:0 0 14px;font-size:1.3rem;color:var(--thx-navy);">Device-Local Privacy Boundaries</h2>
        <div class="nox-privacy-grid">
          <article class="nox-privacy-card">
            <h3>Zero Uploads &amp; Zero Cloud History</h3>
            <p>PDF files, filenames, page counts, and hashes stay exclusively inside browser memory. NOX free tools never write database rows or cloud objects.</p>
          </article>
          <article class="nox-privacy-card">
            <h3>No Login, Ads, or Trackers</h3>
            <p>All fonts and PDF scripts in NOX LegalDesk are self-hosted with zero third-party ad scripts, analytics beacons, or mandatory sign-in gates.</p>
          </article>
          <article class="nox-privacy-card">
            <h3>Consent-Authorized Paid Transfer</h3>
            <p>When moving a document into E-Stamp or future paid execution, files upload only after explicit customer review and unchecked consent confirmation.</p>
          </article>
        </div>
      </section>

    </div>
  </main>

  <footer class="thx-footer">
    <div class="thx-container">
      <div class="thx-footer-grid">
        <div>
          <span class="thx-footer-logo-pill">
            <img src="/1000081988-removebg-preview.png" alt="Thrunox Systems LLP">
          </span>
          <p style="margin:0 0 8px;font-size:.86rem;max-width:34ch;">
            Notions in Motion. Results in Reality. Privacy-first PDF utilities &amp; Digital Document Execution by Thrunox Systems LLP.
          </p>
        </div>

        <div>
          <h3>Digital Execution</h3>
          <ul>
            <li><a href="/dde/">DDE Product Home</a></li>
            <li><a href="/e-stamp/">E-Stamp Preview</a></li>
            <li><a href="/e-stamp/drafts/">Customer Portal / Drafts</a></li>
          </ul>
        </div>

        <div>
          <h3>NOX Free Tools</h3>
          <ul>
            <li><a href="#tool-merge">Merge &amp; Split PDF</a></li>
            <li><a href="#tool-rearrange">Rearrange &amp; Pagination</a></li>
            <li><a href="#tool-legal-index">Legal Index &amp; Annexures</a></li>
          </ul>
        </div>

        <div>
          <h3>Company &amp; Governance</h3>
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
        <span>DPIIT Recognised Startup (DIPP291502) &bull; Local preflight processes 0 bytes on external servers.</span>
      </div>
    </div>
  </footer>

  <script src="/shared/shell.js" defer></script>
  <script type="module" src="/nox/nox.js"></script>
</body>
</html>
