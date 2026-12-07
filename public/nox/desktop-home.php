<?php
/**
 * NOX LegalDesk — Visual-First Desktop Experience (>= 1024px)
 * 70% visuals / 30% concise copy. Preserves mobile (.noxm-home-mobile) untouched below 1024px.
 * Merge PDF & individual PDF utilities live strictly inside the dedicated PDF & Legal Toolkit (§9).
 */

$noxStatusMeta = [
    'available' => ['Available', 'is-available'],
    'preview' => ['Preview', 'is-preview'],
    'upcoming' => ['Upcoming', 'is-upcoming'],
];

// Full curated PDF & Legal Toolkit inventory (Merge PDF lives strictly in this section)
$noxToolkitItems = [
    ['Inspect PDF', 'pdf', 'Check pages, SHA-256 & signatures locally.', 'available', 'organise', true, 'inspector', '', 'Open PDF inspection'],
    ['Merge PDF', 'merge', 'Combine PDFs in chosen order on-device.', 'available', 'organise', true, 'link', '#tool-merge', 'Merge PDFs'],
    ['Split PDF', 'split', 'Inspect pages ahead of range split.', 'preview', 'organise', true, 'preview', 'tool-split', 'Open PDF inspection'],
    ['Rearrange PDF', 'layers', 'Check page order prior to sorting.', 'preview', 'organise', true, 'preview', 'tool-rearrange', 'Open PDF inspection'],
    ['Pagination', 'list', 'Preview numbering rules before output.', 'preview', 'legal', true, 'preview', 'tool-pagination', 'Open PDF inspection'],
    ['Legal Index', 'list', 'Inspect structured table of contents.', 'preview', 'legal', true, 'preview', 'tool-legal-index', 'Open PDF inspection'],
    ['Annexures', 'pdf', 'Review attached schedule dividers.', 'preview', 'legal', true, 'preview', 'tool-annexures', 'Open PDF inspection'],
    ['Compare PDF', 'copy', 'Spot text & layout diffs across revisions.', 'upcoming', 'advanced', true, 'none', '', ''],
    ['Extract pages', 'copy', 'Pull selected pages into a separate PDF.', 'upcoming', 'organise', false, 'none', '', ''],
    ['Rotate PDF', 'rotate', 'Fix landscape or sideways exhibits.', 'upcoming', 'organise', false, 'none', '', ''],
    ['Bookmarks', 'bookmark', 'Preview outline section navigation.', 'preview', 'legal', false, 'preview', 'tool-bookmarks', 'Open PDF inspection'],
    ['Court Formatting', 'legal', 'Format margins & filing bundles.', 'upcoming', 'legal', false, 'none', '', ''],
    ['OCR', 'scan', 'Recognise text in scanned documents.', 'upcoming', 'advanced', false, 'none', '', ''],
    ['Searchable PDF', 'search', 'Embed selectable text over scans.', 'upcoming', 'advanced', false, 'none', '', ''],
    ['Compress PDF', 'layers', 'Reduce PDF weight for filings.', 'upcoming', 'advanced', false, 'none', '', ''],
    ['Watermark', 'stamp', 'Apply draft/confidentiality overlays.', 'upcoming', 'advanced', false, 'none', '', ''],
];

$noxUseCases = [
    [
        'Advocates and law firms',
        'Review case bundles, annexures, and filings locally without uploading client documents.',
        '/nox/images/usecase-advocates.svg',
        'Advocate reviewing indexed court filing documents at a chambers desk',
    ],
    [
        'Corporate legal teams',
        'Standardise agreement preparation and explore connected stamping and signing workflows.',
        '/nox/images/usecase-corporate.svg',
        'Corporate counsel reviewing digital contracts across a dual workspace monitor',
    ],
    [
        'Startups and businesses',
        'Prepare commercial agreements cleanly and verify supporting schedules before sharing.',
        '/nox/images/usecase-startups.svg',
        'Startup founder reviewing a commercial agreement beside a laptop',
    ],
    [
        'Individuals',
        'Check personal rental agreements and forms privately in browser memory without sign-in.',
        '/nox/images/usecase-individuals.svg',
        'Individual verifying a personal agreement privately on a tablet',
    ],
];
?>
<div class="nox-desktop" id="noxDesktopLanding">

  <!-- §6 Hero Section — Three-Layer Brand Advertisement + 16s Legal Ecosystem Loop -->
  <section id="noxDesktopHero" class="nox-v-hero" data-bg-paused="false" data-cycle-stage="0" aria-labelledby="noxDesktopHomeTitle">
    <!-- Layer 1: Deep Navy Surface, Subtle Architectural Grid, Soft Gold Lighting & Ambient Particles -->
    <div class="nox-bg-layer1" aria-hidden="true">
      <div class="nox-bg-grid"></div>
      <div class="nox-bg-glow nox-bg-glow--left"></div>
      <div class="nox-bg-glow nox-bg-glow--right"></div>
      <div class="nox-bg-particles">
        <span class="nox-pt is-gold p1"></span>
        <span class="nox-pt is-teal p2"></span>
        <span class="nox-pt is-gold p3"></span>
        <span class="nox-pt is-gold p4"></span>
        <span class="nox-pt is-teal p5"></span>
        <span class="nox-pt is-gold p6"></span>
        <span class="nox-pt is-teal p7"></span>
        <span class="nox-pt is-gold p8"></span>
        <span class="nox-pt is-gold p9"></span>
        <span class="nox-pt is-teal p10"></span>
      </div>
    </div>

    <!-- Layer 2: Legal Document Ecosystem Storytelling (16s Loop: Prepare -> E-Stamp -> E-Sign -> Contracts) -->
    <div class="nox-bg-layer2" aria-hidden="true">
      <!-- Flanking Peripheral Vector Compositions (Positioned strictly beside outer hero margins, never over text) -->
      <svg class="nox-bg-svg" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMin slice" fill="none">
        <defs>
          <linearGradient id="noxGoldTrail" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#eac47b" stop-opacity="0"/>
            <stop offset="45%" stop-color="#eac47b" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#5eead4" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="noxGoldLine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#c89641" stop-opacity="0.35"/>
            <stop offset="50%" stop-color="#eac47b" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#0d7a72" stop-opacity="0.35"/>
          </linearGradient>
        </defs>

        <!-- Glowing Golden Workflow Connections Linking Prepare -> Stamp -> Sign -> Manage -->
        <path class="nox-trail-base" d="M 190 190 C 310 190, 290 385, 370 435"/>
        <path class="nox-trail-base" d="M 1050 435 C 1165 390, 1175 215, 1245 190"/>
        <path class="nox-trail-base" d="M 1110 535 C 1200 535, 1215 475, 1265 445"/>
        <path class="nox-trail-base" d="M 1125 630 C 1205 630, 1225 610, 1275 585"/>

        <path class="nox-trail-pulse pulse-1" pathLength="100" d="M 190 190 C 310 190, 290 385, 370 435"/>
        <path class="nox-trail-pulse pulse-2" pathLength="100" d="M 1050 435 C 1165 390, 1175 215, 1245 190"/>
        <path class="nox-trail-pulse pulse-3" pathLength="100" d="M 1110 535 C 1200 535, 1215 475, 1265 445"/>
        <path class="nox-trail-pulse pulse-4" pathLength="100" d="M 1125 630 C 1205 630, 1225 610, 1275 585"/>

        <!-- Outer Left Wing: Organised Folder & Stacked Annexures (Stage 1 Visual) -->
        <g class="nox-eco-node eco-prepare">
          <rect x="34" y="114" width="154" height="122" rx="12" fill="#132433" fill-opacity="0.92" stroke="#3b5a74" stroke-width="1.3"/>
          <path d="M 48 103 h 48 l 12 11 h -60 z" fill="#1e364a" stroke="#c89641" stroke-opacity="0.65"/>
          <rect x="52" y="132" width="106" height="8" rx="4" fill="#eac47b" fill-opacity="0.88"/>
          <rect x="52" y="150" width="90" height="5" rx="2.5" fill="#cbd5e1" fill-opacity="0.45"/>
          <rect x="52" y="162" width="102" height="5" rx="2.5" fill="#cbd5e1" fill-opacity="0.35"/>
          <rect x="52" y="174" width="78" height="5" rx="2.5" fill="#cbd5e1" fill-opacity="0.28"/>
          <rect x="52" y="196" width="114" height="24" rx="6" fill="#0d7a72" fill-opacity="0.3" stroke="#5eead4" stroke-opacity="0.65"/>
          <text x="109" y="212" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" font-weight="700" fill="#5eead4">ANNEXURES · READY</text>
        </g>

        <!-- Outer Right Wing Top: Digital Stamp Preview Emblem (Stage 2 Visual) -->
        <g class="nox-eco-node eco-stamp">
          <rect x="1248" y="110" width="158" height="114" rx="12" fill="#132433" fill-opacity="0.92" stroke="#c89641" stroke-opacity="0.62"/>
          <rect x="1264" y="126" width="126" height="24" rx="6" fill="#fcf5e8" fill-opacity="0.14" stroke="#eac47b" stroke-opacity="0.65"/>
          <text x="1327" y="141" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" font-weight="700" fill="#eac47b">E-STAMP · PREVIEW</text>
          <rect x="1264" y="162" width="108" height="5" rx="2.5" fill="#cbd5e1" fill-opacity="0.42"/>
          <rect x="1264" y="174" width="84" height="5" rx="2.5" fill="#cbd5e1" fill-opacity="0.3"/>
          <rect x="1264" y="190" width="96" height="18" rx="5" fill="#1b3142" stroke="#c89641" stroke-opacity="0.35"/>
          <text x="1312" y="202" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8" font-weight="600" fill="#f2ca81">SAMPLE PLACEMENT</text>
        </g>

        <!-- Outer Right Mid Digital Signature Curve Wave (Stage 3 Visual) -->
        <g class="nox-eco-node eco-sign">
          <rect x="1266" y="388" width="144" height="78" rx="10" fill="#132433" fill-opacity="0.9" stroke="#3b5a74" stroke-width="1.2"/>
          <path d="M 1284 434 q 14 -18 24 -2 t 22 -8 t 26 4" stroke="#eac47b" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.82"/>
          <line x1="1282" y1="446" x2="1390" y2="446" stroke="#94a3b8" stroke-opacity="0.5" stroke-dasharray="3 3"/>
          <text x="1282" y="408" font-family="ui-monospace,monospace" font-size="8" font-weight="700" fill="#cbd5e1">E-SIGN · UPCOMING</text>
        </g>
      </svg>
    </div>

    <!-- Layer 3: Foreground Branding, Calm Contrast Backdrop Mask, Headlines, CTAs & Accessible Controls -->
    <div class="nox-v-container nox-v-hero-fg">
      <div class="nox-v-hero-head">
        <p class="nox-v-eyebrow">NOX LEGALDESK BY THRUNOX</p>
        <h1 id="noxDesktopHomeTitle" tabindex="-1">
          Your Documents. Simplified.<br>
          Your Workflows. Connected.
        </h1>
        <p class="nox-v-hero-sub">Prepare documents today. Explore the future of digital execution.</p>
        <div class="nox-v-hero-ctas">
          <a class="thx-btn thx-btn--primary" href="#noxDesktopCapabilities">Explore NOX LegalDesk</a>
          <a class="thx-btn thx-btn--ghost-dark" href="#noxDesktopWalkthrough">See how it works</a>
        </div>

        <!-- Subtle 16s Narrative Stage Legend & Accessible Motion Toggle -->
        <div class="nox-bg-bar" aria-label="Ecosystem animation controls">
          <div class="nox-bg-stages" id="noxBgStagePills">
            <span class="nox-bg-pill is-active" data-cycle-pill="0">1. Preparation <em>Available</em></span>
            <span class="nox-bg-sep" aria-hidden="true">&rarr;</span>
            <span class="nox-bg-pill" data-cycle-pill="1">2. E-Stamp <em>Preview</em></span>
            <span class="nox-bg-sep" aria-hidden="true">&rarr;</span>
            <span class="nox-bg-pill" data-cycle-pill="2">3. E-Sign <em>Upcoming</em></span>
            <span class="nox-bg-sep" aria-hidden="true">&rarr;</span>
            <span class="nox-bg-pill" data-cycle-pill="3">4. Contracts <em>Upcoming</em></span>
          </div>
          <button type="button" id="noxBgAnimToggle" class="nox-bg-toggle" aria-pressed="false">Pause Background</button>
        </div>
      </div>

      <!-- Layered Multi-Panel Platform Showcase Visual -->
      <div class="nox-v-showcase" aria-label="NOX LegalDesk platform architecture preview using fictional data">
        <!-- Left Floating Document Preview Sheet -->
        <div class="nox-v-float-doc" data-hero-card="0" aria-hidden="true">
          <div class="nox-v-doc-head">
            <span class="nox-v-mono-tag">FICTIONAL SAMPLE</span>
            <span class="nox-v-status is-available">Local Check</span>
          </div>
          <strong>Service Agreement.pdf</strong>
          <div class="nox-v-doc-lines">
            <span class="w-90 is-dark"></span>
            <span class="w-70"></span>
            <span class="w-85"></span>
            <span class="w-60"></span>
            <span class="w-95"></span>
          </div>
          <div class="nox-v-doc-meta">
            <span>2 Pages &bull; Clean</span>
            <span class="thx-mono">SHA-256 Verified</span>
          </div>
        </div>

        <!-- Center Primary Workspace Screenshot (Actual App UI) -->
        <div class="nox-v-main-frame" data-hero-card="0">
          <div class="nox-v-frame-chrome">
            <div class="nox-v-frame-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            <span class="nox-v-frame-label">NOX LegalDesk &bull; Document Preparation Workspace</span>
            <span class="nox-v-status is-available">Available Now</span>
          </div>
          <div class="nox-v-frame-shot">
            <img data-desktop-src="/nox/images/inspector-real-preview.png" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Actual NOX LegalDesk PDF inspection and preparation interface rendering a sample Service Agreement locally" width="1120" height="888">
          </div>
        </div>

        <!-- Right Floating Stack: E-Stamp Preview + Upcoming E-Sign & Contract Management -->
        <div class="nox-v-float-stack">
          <div class="nox-v-mini-panel is-preview-card" data-hero-card="1">
            <div class="nox-v-mini-top">
              <strong>E-Stamp Workspace</strong>
              <span class="nox-v-status is-preview">Preview</span>
            </div>
            <p>Sample Page-1 stamp layout &amp; test fee simulation.</p>
            <div class="nox-v-stamp-strip" aria-hidden="true">
              <span>Certificate Header &bull; Page 1</span>
              <span>Demo Only</span>
            </div>
          </div>

          <div class="nox-v-mini-panel is-upcoming-card" data-hero-card="2">
            <div class="nox-v-mini-top">
              <strong>E-Signature</strong>
              <span class="nox-v-status is-upcoming">Upcoming</span>
            </div>
            <p>Sequential &amp; parallel signer flows.</p>
          </div>

          <div class="nox-v-mini-panel is-upcoming-card" data-hero-card="3">
            <div class="nox-v-mini-top">
              <strong>Contract Management</strong>
              <span class="nox-v-status is-upcoming">Upcoming</span>
            </div>
            <p>Central agreement register &amp; renewals.</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- §7 Platform Capabilities — Visual Bento Grid -->
  <section id="noxDesktopCapabilities" class="nox-v-section" tabindex="-1" aria-labelledby="noxCapHeading">
    <div class="nox-v-container">
      <div class="nox-v-sec-head">
        <div>
          <p class="nox-v-kicker">PLATFORM CAPABILITIES</p>
          <h2 id="noxCapHeading" class="nox-v-title">One workspace. Multiple possibilities.</h2>
        </div>
        <div class="nox-v-legend" aria-label="Capability status legend">
          <span class="nox-v-status is-available">Available</span>
          <span class="nox-v-status is-preview">Preview</span>
          <span class="nox-v-status is-upcoming">Upcoming</span>
        </div>
      </div>

      <div class="nox-v-bento">
        <!-- Bento 1 (Wide 7 cols): Document Preparation (Available — Actual Screenshot) -->
        <article class="nox-v-bento-card is-span-7 is-highlight">
          <div class="nox-v-bento-visual is-shot">
            <img data-desktop-src="/nox/images/inspector-real-preview.png" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="NOX document preparation interface showing local PDF review with SHA-256 fingerprint" width="1120" height="888">
          </div>
          <div class="nox-v-bento-body">
            <div class="nox-v-bento-meta">
              <h3>Document Preparation</h3>
              <span class="nox-v-status is-available">Available</span>
            </div>
            <p>Review and prepare your documents directly on this device.</p>
            <div class="nox-v-bento-links">
              <button type="button" class="thx-btn thx-btn--navy" data-open-inspector>Inspect a PDF locally &rarr;</button>
              <a class="thx-btn thx-btn--secondary" href="#noxDesktopToolkit">Open PDF Toolkit</a>
            </div>
          </div>
        </article>

        <!-- Bento 2 (5 cols): E-Stamp (Preview) -->
        <article class="nox-v-bento-card is-span-5">
          <div class="nox-v-bento-visual is-art" aria-hidden="true">
            <div class="nox-v-art-stamp">
              <div class="nox-v-art-banner">
                <span>E-STAMP PLACEMENT PREVIEW</span>
                <span>SAMPLE ONLY</span>
              </div>
              <div class="nox-v-art-lines">
                <span class="is-strong"></span>
                <span></span>
                <span class="short"></span>
              </div>
              <div class="nox-v-art-row">
                <span>Sample Fee Fixture</span>
                <strong>&#8377;125.00</strong>
              </div>
            </div>
          </div>
          <div class="nox-v-bento-body">
            <div class="nox-v-bento-meta">
              <h3>E-Stamp</h3>
              <span class="nox-v-status is-preview">Preview</span>
            </div>
            <p>Explore the digital stamping journey.</p>
            <div class="nox-v-bento-links">
              <a class="thx-btn thx-btn--secondary" href="/e-stamp/">Explore preview &rarr;</a>
              <span class="nox-v-mini-note">Demo only &bull; No legal stamp</span>
            </div>
          </div>
        </article>

        <!-- Bento 3 (5 cols): E-Signature (Upcoming) -->
        <article class="nox-v-bento-card is-span-5">
          <div class="nox-v-bento-visual is-art" aria-hidden="true">
            <div class="nox-v-art-sign">
              <div class="nox-v-signer">
                <span class="nox-v-avatar">A</span>
                <div><strong>Party One</strong><small>Signature anchor</small></div>
                <span class="nox-v-line-sig"></span>
              </div>
              <div class="nox-v-signer">
                <span class="nox-v-avatar">B</span>
                <div><strong>Party Two</strong><small>Counterparty review</small></div>
                <span class="nox-v-line-sig"></span>
              </div>
            </div>
          </div>
          <div class="nox-v-bento-body">
            <div class="nox-v-bento-meta">
              <h3>E-Signature</h3>
              <span class="nox-v-status is-upcoming">Upcoming</span>
            </div>
            <p>Digital signing workflows.</p>
          </div>
        </article>

        <!-- Bento 4 (Wide 7 cols): Contract Management (Upcoming) -->
        <article class="nox-v-bento-card is-span-7">
          <div class="nox-v-bento-visual is-art" aria-hidden="true">
            <div class="nox-v-art-clm">
              <div class="nox-v-clm-row is-hd">
                <span>Agreement Sample</span><span>Counterparty</span><span>Status</span>
              </div>
              <div class="nox-v-clm-row">
                <strong>Service Agreement.pdf</strong><span>ABC Tech (Sample)</span><span class="nox-v-pill">Prepared</span>
              </div>
              <div class="nox-v-clm-row">
                <strong>Commercial Lease.pdf</strong><span>Sample Holdings</span><span class="nox-v-pill">Stamping Roadmap</span>
              </div>
              <div class="nox-v-clm-row">
                <strong>Mutual NDA.pdf</strong><span>Demo Partner</span><span class="nox-v-pill">Renewal Tracking</span>
              </div>
            </div>
          </div>
          <div class="nox-v-bento-body">
            <div class="nox-v-bento-meta">
              <h3>Contract Management</h3>
              <span class="nox-v-status is-upcoming">Upcoming</span>
            </div>
            <p>Organise agreements throughout their lifecycle.</p>
          </div>
        </article>
      </div>
    </div>
  </section>

  <!-- §8 Interactive Workflow Visual -->
  <section id="noxDesktopExecute" class="nox-v-section nox-v-section--alt" tabindex="-1" aria-labelledby="noxWorkflowHeading">
    <div class="nox-v-container">
      <div class="nox-v-sec-head">
        <div>
          <p class="nox-v-kicker">CONNECTED PLATFORM VISION &bull; CHOOSE INDIVIDUAL SERVICES WHERE AVAILABLE</p>
          <h2 id="noxWorkflowHeading" class="nox-v-title">From document to execution.</h2>
        </div>
        <div class="nox-v-controls">
          <button type="button" id="noxWfToggle" class="thx-btn thx-btn--secondary" aria-pressed="false">Pause</button>
          <button type="button" id="noxWfReplay" class="thx-btn thx-btn--secondary">Replay</button>
        </div>
      </div>

      <div class="nox-v-wf-shell" id="noxWorkflowShell" data-wf-step="0">
        <div class="nox-v-wf-track" role="tablist" aria-label="Document execution lifecycle">
          <button type="button" role="tab" class="nox-v-wf-step is-active" data-wf-btn="0" aria-selected="true">
            <div class="nox-v-wf-top"><span>01</span><span class="nox-v-status is-available">Available</span></div>
            <strong>Prepare</strong>
            <small>Review &amp; assemble locally</small>
          </button>
          <button type="button" role="tab" class="nox-v-wf-step" data-wf-btn="1" aria-selected="false">
            <div class="nox-v-wf-top"><span>02</span><span class="nox-v-status is-preview">Preview</span></div>
            <strong>Stamp</strong>
            <small>Sample placement &amp; fee check</small>
          </button>
          <button type="button" role="tab" class="nox-v-wf-step" data-wf-btn="2" aria-selected="false">
            <div class="nox-v-wf-top"><span>03</span><span class="nox-v-status is-upcoming">Upcoming</span></div>
            <strong>Sign</strong>
            <small>Counterparty signing roadmap</small>
          </button>
          <button type="button" role="tab" class="nox-v-wf-step" data-wf-btn="3" aria-selected="false">
            <div class="nox-v-wf-top"><span>04</span><span class="nox-v-status is-upcoming">Upcoming</span></div>
            <strong>Manage</strong>
            <small>Lifecycle archive roadmap</small>
          </button>
        </div>

        <div class="nox-v-wf-stage" aria-live="polite">
          <!-- Stage 0 Visual -->
          <div class="nox-v-wf-pane is-active" data-wf-pane="0">
            <div class="nox-v-wf-canvas">
              <div class="nox-v-wf-card">
                <span class="nox-v-mono-tag">LOCAL PREPARATION &bull; AVAILABLE NOW</span>
                <h4>Service Agreement + Annexures</h4>
                <p>Inspect PDF pages, verify SHA-256 hashes, check signature warnings, or merge clean PDF packets right in your browser.</p>
                <div class="nox-v-wf-actions">
                  <button type="button" class="thx-btn thx-btn--navy" data-open-inspector>Open PDF Inspection</button>
                  <a class="thx-btn thx-btn--secondary" href="/nox/demo/?mode=create">Try Sample Agreement</a>
                </div>
              </div>
              <div class="nox-v-wf-illus" aria-hidden="true">
                <div class="nox-v-sheet is-front">
                  <div class="nox-v-sheet-bar"></div>
                  <strong>Service Agreement.pdf</strong>
                  <span>2 pages &bull; Verified locally</span>
                </div>
                <div class="nox-v-sheet is-back">
                  <span>+ Annexure A.pdf &bull; Annexure B.pdf</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Stage 1 Visual -->
          <div class="nox-v-wf-pane" data-wf-pane="1" hidden>
            <div class="nox-v-wf-canvas">
              <div class="nox-v-wf-card">
                <span class="nox-v-mono-tag">STAGING SIMULATION &bull; PREVIEW ONLY</span>
                <h4>Explore E-Stamp Placement</h4>
                <p>Preview state selection, party details, Page-1 header overlay, and mock fee calculations. No real money or statutory certificate issued.</p>
                <div class="nox-v-wf-actions">
                  <a class="thx-btn thx-btn--navy" href="/e-stamp/">Explore E-Stamp Preview &rarr;</a>
                </div>
              </div>
              <div class="nox-v-wf-illus" aria-hidden="true">
                <div class="nox-v-sheet is-front">
                  <div class="nox-v-art-banner" style="margin-bottom:10px;">
                    <span>E-STAMP SAMPLE</span><span>NON-BINDING</span>
                  </div>
                  <strong>Page-1 Margin Placement</strong>
                  <span>Test Fee Fixture: &#8377;125.00</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Stage 2 Visual -->
          <div class="nox-v-wf-pane" data-wf-pane="2" hidden>
            <div class="nox-v-wf-canvas">
              <div class="nox-v-wf-card">
                <span class="nox-v-mono-tag">PLATFORM VISION &bull; UPCOMING</span>
                <h4>Planned Electronic Signature Routing</h4>
                <p>Future E-Sign integration will route explicitly consented documents to authorised signatories after partner onboarding.</p>
              </div>
              <div class="nox-v-wf-illus" aria-hidden="true">
                <div class="nox-v-sheet is-front">
                  <strong>Signatory Anchors (Upcoming)</strong>
                  <span>Signer 1 &bull; Signer 2 &bull; Audit Trail Planned</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Stage 3 Visual -->
          <div class="nox-v-wf-pane" data-wf-pane="3" hidden>
            <div class="nox-v-wf-canvas">
              <div class="nox-v-wf-card">
                <span class="nox-v-mono-tag">PLATFORM VISION &bull; UPCOMING</span>
                <h4>Planned Contract Lifecycle Archive</h4>
                <p>Track party records, renewal timelines, and portal execution history once live E-Sign and CLM modules launch.</p>
              </div>
              <div class="nox-v-wf-illus" aria-hidden="true">
                <div class="nox-v-sheet is-front">
                  <strong>Contract Register (Upcoming)</strong>
                  <span>Portal Storage &bull; Status History &bull; Expiry Reminders</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p class="nox-v-vision-note">
        Platform vision: Choose available preparation tools independently today. E-Sign and Contract Management are upcoming roadmap capabilities, not live operational features.
      </p>
    </div>
  </section>

  <!-- §9 Dedicated PDF & Legal Toolkit (Merge PDF + All Utilities) -->
  <section id="noxDesktopToolkit" class="nox-v-section" tabindex="-1" aria-labelledby="noxToolkitHeading">
    <div class="nox-v-container">
      <div class="nox-v-sec-head">
        <div>
          <p class="nox-v-kicker">DEDICATED PDF &amp; LEGAL TOOLKIT</p>
          <h2 id="noxToolkitHeading" class="nox-v-title">The right tool for every document.</h2>
        </div>
        <div class="nox-v-tk-tabs" role="tablist" aria-label="Filter toolkit category">
          <button type="button" role="tab" class="is-active" data-tk-cat="featured" aria-selected="true">Featured (8)</button>
          <button type="button" role="tab" data-tk-cat="organise" aria-selected="false">Organise</button>
          <button type="button" role="tab" data-tk-cat="legal" aria-selected="false">Legal Prep</button>
          <button type="button" role="tab" data-tk-cat="advanced" aria-selected="false">Advanced</button>
          <button type="button" role="tab" data-tk-cat="all" aria-selected="false">All (16)</button>
        </div>
      </div>

      <div class="nox-v-tk-grid" id="noxDesktopToolkitGrid">
        <?php foreach ($noxToolkitItems as $idx => [$tName, $tIcon, $tBenefit, $tStatus, $tCat, $isFeat, $tActionType, $tTarget, $tCta]):
            [$stLabel, $stClass] = $noxStatusMeta[$tStatus];
        ?>
          <article class="nox-v-tk-card" data-tk-item data-cat="<?= $tCat ?>" data-featured="<?= $isFeat ? '1' : '0' ?>"<?= $isFeat ? '' : ' hidden' ?>>
            <div class="nox-v-tk-head">
              <span class="nox-v-tk-ico is-<?= $tStatus ?>" aria-hidden="true"><?= $mobileIcon($tIcon) ?></span>
              <span class="nox-v-status <?= $stClass ?>"><?= $stLabel ?></span>
            </div>
            <h3><?= htmlspecialchars($tName) ?></h3>
            <p><?= htmlspecialchars($tBenefit) ?></p>
            <div class="nox-v-tk-foot">
              <?php if ($tActionType === 'link'): ?>
                <a class="nox-v-tk-act is-avail" href="<?= htmlspecialchars($tTarget) ?>"><?= htmlspecialchars($tCta) ?> &rarr;</a>
              <?php elseif ($tActionType === 'inspector'): ?>
                <button type="button" class="nox-v-tk-act is-avail" data-open-inspector><?= htmlspecialchars($tCta) ?> &rarr;</button>
              <?php elseif ($tActionType === 'preview'):
                  [$gTitle, $gSummary, $gNote] = $previewGuides[$tTarget];
              ?>
                <button type="button" class="nox-v-tk-act" data-nox-preview="<?= htmlspecialchars($tTarget) ?>"
                  data-tool-name="<?= htmlspecialchars($gTitle) ?>"
                  data-tool-summary="<?= htmlspecialchars($gSummary) ?>"
                  data-tool-status-note="<?= htmlspecialchars($gNote) ?>"><?= htmlspecialchars($tCta) ?> &rarr;</button>
              <?php else: ?>
                <span class="nox-v-tk-soon">Upcoming utility</span>
              <?php endif; ?>
            </div>
          </article>
        <?php endforeach; ?>
      </div>

      <div class="nox-v-tk-more">
        <button type="button" id="noxViewAllToolsBtn" class="thx-btn thx-btn--secondary">View All 16 Tools Inline</button>
        <a class="thx-btn thx-btn--navy" href="#nox-tools">Open Full Toolkit Workspace &rarr;</a>
      </div>
    </div>
  </section>

  <!-- §10 Real-World Use Cases (Image-Led Editorial Scenes) -->
  <section class="nox-v-section nox-v-section--alt" aria-labelledby="noxUseCaseHeading">
    <div class="nox-v-container">
      <div class="nox-v-sec-head">
        <div>
          <p class="nox-v-kicker">REAL-WORLD USE CASES</p>
          <h2 id="noxUseCaseHeading" class="nox-v-title">Built for the way you work.</h2>
        </div>
      </div>

      <div class="nox-v-uc-grid">
        <?php foreach ($noxUseCases as [$ucTitle, $ucDesc, $ucImg, $ucAlt]): ?>
          <article class="nox-v-uc-card">
            <div class="nox-v-uc-media">
              <img data-desktop-src="<?= htmlspecialchars($ucImg) ?>" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="<?= htmlspecialchars($ucAlt) ?>" width="420" height="240">
            </div>
            <div class="nox-v-uc-copy">
              <h3><?= htmlspecialchars($ucTitle) ?></h3>
              <p><?= htmlspecialchars($ucDesc) ?></p>
            </div>
          </article>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- §11 Visual Product Demonstration (One Focused Showcase Using 3 Real App Screens) -->
  <section id="noxDesktopWalkthrough" class="nox-v-section" tabindex="-1" aria-labelledby="noxDemoHeading">
    <div class="nox-v-container">
      <div class="nox-v-sec-head">
        <div>
          <p class="nox-v-kicker">VERIFIED BROWSER WORKFLOW</p>
          <h2 id="noxDemoHeading" class="nox-v-title">See NOX in action.</h2>
        </div>
        <div class="nox-v-controls">
          <span id="noxDwBadge" class="nox-v-step-pill thx-tabular">Step 01 / 03</span>
          <button type="button" id="noxDwToggle" class="thx-btn thx-btn--secondary" aria-pressed="false">Pause</button>
          <button type="button" id="noxDwReplay" class="thx-btn thx-btn--secondary">Replay</button>
        </div>
      </div>

      <div id="noxDesktopWalkthroughBox" class="nox-v-demo-stage">
        <div class="nox-v-demo-steps" role="tablist" aria-label="Verified three-step workflow demonstration">
          <button type="button" role="tab" class="is-active" data-dw-step="0" aria-selected="true">
            <span class="nox-v-demo-num">01 Select</span>
            <strong>Choose fictional agreement &amp; annexures</strong>
          </button>
          <button type="button" role="tab" data-dw-step="1" aria-selected="false">
            <span class="nox-v-demo-num">02 Review</span>
            <strong>Reorder packet &amp; confirm pages locally</strong>
          </button>
          <button type="button" role="tab" data-dw-step="2" aria-selected="false">
            <span class="nox-v-demo-num">03 Result</span>
            <strong>Download prepared PDF cleanly</strong>
          </button>
        </div>

        <div class="nox-v-demo-viewer">
          <div class="nox-v-frame-chrome">
            <div class="nox-v-frame-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            <span id="noxDwCaption" class="nox-v-frame-label">ACTUAL APP SCREEN &bull; STEP 1: SELECT FICTIONAL FILES LOCALLY</span>
            <span class="nox-v-status is-available">0 Bytes Uploaded</span>
          </div>
          <div class="nox-v-demo-imgwrap">
            <img class="is-active" data-dw-img="0" data-desktop-src="/nox/images/walkthrough-step-1-select.png" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Actual NOX Merge workspace showing Service Agreement.pdf, Annexure A.pdf, and Annexure B.pdf selected locally" width="1048" height="538">
            <img data-dw-img="1" data-desktop-src="/nox/images/walkthrough-step-2-review.png" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Actual NOX Merge workspace showing reordered document list ready for generation" width="1048" height="538" hidden>
            <img data-dw-img="2" data-desktop-src="/nox/images/walkthrough-step-3-result.png" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Actual NOX Document Ready view showing Service_Agreement_Bundle.pdf ready to download" width="1048" height="538" hidden>
          </div>
        </div>
      </div>

      <div class="nox-v-demo-bar">
        <div class="nox-v-demo-alts">
          <span>Also explore separately:</span>
          <a href="/nox/demo/?mode=create">Interactive Sample Agreement Demo &rarr;</a>
          <a href="/e-stamp/">E-Stamp Placement Preview &rarr;</a>
          <span class="nox-v-demo-disclaimer">Demo only. No payment collected or legal stamp issued.</span>
        </div>
        <a class="thx-btn thx-btn--primary" href="#tool-merge">Try Local Merge Tool &rarr;</a>
      </div>
    </div>
  </section>

  <!-- §12 Privacy and Trust -->
  <section class="nox-v-section nox-v-section--alt" aria-labelledby="noxPrivacyHeading">
    <div class="nox-v-container">
      <div class="nox-v-priv-grid">
        <div class="nox-v-priv-visual">
          <img data-desktop-src="/nox/images/privacy-shield-boundary.svg" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Diagram separating browser-local PDF tools on your device from explicit consent online execution" width="560" height="300">
        </div>

        <div class="nox-v-priv-copy">
          <p class="nox-v-kicker">PRIVACY &amp; DOCUMENT CONTROL</p>
          <h2 id="noxPrivacyHeading" class="nox-v-title">Your documents. Your control.</h2>
          <ul class="nox-v-priv-points">
            <li><?= $mobileIcon('check') ?><span><strong>Verified local PDF tools:</strong> Inspection and merge run inside browser memory without sign-in or server upload.</span></li>
            <li><?= $mobileIcon('legal') ?><span><strong>Explicit consent boundary:</strong> Future online stamping, signing, and portal transfers stay separate until you approve.</span></li>
            <li><?= $mobileIcon('copy') ?><span><strong>Originals unchanged:</strong> Local checks read files safely and generated outputs create a new copy on your device.</span></li>
          </ul>
        </div>
      </div>

      <!-- Verified Company Entity Recognition -->
      <div class="nox-v-cred">
        <div class="nox-v-cred-id">
          <img data-desktop-src="/images/dpiit-startup-india@2x.png" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="DPIIT Startup India Recognition" width="68" height="44">
          <div>
            <strong>THRUNOX SYSTEMS LLP &bull; DPIIT Recognised Startup (<span class="thx-tabular">DIPP291502</span>)</strong>
            <span>Company recognition confirms Startup India entity status; it does not certify software security or statutory stamping authority.</span>
          </div>
        </div>
        <div class="nox-v-cred-acts">
          <a class="thx-btn thx-btn--secondary" href="https://www.startupindia.gov.in/content/sih/en/block-chain-recognised-certificate.html?DIPP=DIPP291502" target="_blank" rel="noopener noreferrer">Verify DPIIT Record</a>
          <a class="thx-btn thx-btn--secondary" href="/thrunox-systems-dpiit-certificate.pdf" target="_blank" rel="noopener noreferrer">View Certificate PDF</a>
        </div>
      </div>
    </div>
  </section>

  <!-- §13 Final Brand CTA & Concise Enterprise Footer -->
  <section class="nox-v-closing" aria-labelledby="noxFinalCtaHeading">
    <div class="nox-v-container">
      <h2 id="noxFinalCtaHeading">Make your next document digital.</h2>
      <p>Discover a simpler way to prepare and review documents.</p>
      <div class="nox-v-closing-ctas">
        <button type="button" class="thx-btn thx-btn--primary" data-open-inspector>Get started with NOX</button>
        <a class="thx-btn thx-btn--ghost-dark" href="#noxDesktopToolkit">Explore PDF Tools</a>
      </div>
    </div>
  </section>

  <footer class="nox-v-footer">
    <div class="nox-v-container nox-v-footer-row">
      <div><strong>Thrunox Systems LLP</strong> &bull; NOX LegalDesk by Thrunox</div>
      <nav aria-label="Footer links">
        <a href="/support/">Support</a>
        <a href="/roadmap/">Roadmap</a>
        <a href="/e-stamp/drafts/">Customer Portal</a>
        <a href="/privacy-policy.pdf" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
        <a href="/terms-and-conditions.pdf" target="_blank" rel="noopener noreferrer">Terms</a>
        <a href="/">Thrunox Corporate</a>
      </nav>
    </div>
  </footer>

</div>
