<?php
/**
 * NOX LegalDesk — Desktop Branded Landing Experience (>= 1024px)
 * Preserves mobile (.noxm-home-mobile) untouched below 1024px.
 * Reuses workspace.php icons/guides, existing #tool-merge, #noxInspectorDialog, /nox/demo/, and /e-stamp/.
 */

$noxDesktopStatusMeta = [
    'available' => ['Available', 'is-available'],
    'preview' => ['Preview', 'is-preview'],
    'upcoming' => ['Upcoming', 'is-upcoming'],
];

$noxDesktopActionCards = [
    [
        'title' => 'Inspect PDF',
        'icon' => 'pdf',
        'status' => 'available',
        'description' => 'Check your PDF pages before sharing a document.',
        'note' => 'Runs in browser memory. Detects digital signature markers and SHA-256 checksums.',
        'ctaLabel' => 'Inspect PDF',
        'href' => '',
        'actionAttr' => 'data-open-inspector',
        'btnClass' => 'thx-btn thx-btn--navy',
    ],
    [
        'title' => 'Merge PDF',
        'icon' => 'merge',
        'status' => 'available',
        'description' => 'Combine agreements, supporting documents and annexures into one organised PDF.',
        'note' => 'Reorder files cleanly, generate a merged copy on this device, and keep originals unchanged.',
        'ctaLabel' => 'Merge PDFs',
        'href' => '#tool-merge',
        'actionAttr' => '',
        'btnClass' => 'thx-btn thx-btn--navy',
    ],
    [
        'title' => 'Create a sample agreement',
        'icon' => 'legal',
        'status' => 'preview',
        'description' => 'Explore how an agreement can be prepared through a structured document workflow.',
        'note' => 'Uses fictional company, party, and fee details in browser memory only.',
        'ctaLabel' => 'Try sample agreement',
        'href' => '/nox/demo/?mode=create',
        'actionAttr' => '',
        'btnClass' => 'thx-btn thx-btn--secondary',
    ],
    [
        'title' => 'E-Stamp preview',
        'icon' => 'stamp',
        'status' => 'preview',
        'description' => 'Explore document details, placement and sample fees before a simulated order.',
        'note' => 'Demo only. No payment collected or legal stamp issued.',
        'ctaLabel' => 'Explore preview',
        'href' => '/e-stamp/',
        'actionAttr' => '',
        'btnClass' => 'thx-btn thx-btn--secondary',
    ],
];

$noxDesktopToolkitCategories = [
    [
        'id' => 'available',
        'title' => 'Available tools',
        'caption' => 'Verified functionality running directly inside your browser.',
        'tools' => [
            ['Merge PDF', 'merge', 'Combine multiple PDFs in chosen order on this device without uploading files.', 'available', 'link', '#tool-merge', 'Merge PDFs'],
            ['Inspect PDF', 'pdf', 'Inspect PDF pages locally, verify SHA-256 hashes, and detect digital signature markers.', 'available', 'inspector', '', 'Open PDF inspection'],
        ],
    ],
    [
        'id' => 'organise',
        'title' => 'Organise documents',
        'caption' => 'Structure packets, annexures, and bundles cleanly.',
        'tools' => [
            ['Merge PDF', 'merge', 'Combine agreements and annexures into one ordered PDF locally.', 'available', 'link', '#tool-merge', 'Merge PDFs'],
            ['Split PDF', 'split', 'Inspect document page count ahead of range separation.', 'preview', 'preview', 'tool-split', 'Open PDF inspection'],
            ['Rearrange pages', 'layers', 'Inspect page sequence locally prior to full page-level sorting.', 'preview', 'preview', 'tool-rearrange', 'Open PDF inspection'],
            ['Extract pages', 'copy', 'Export selected page subsets into standalone clean PDFs.', 'upcoming', 'none', '', ''],
            ['Rotate pages', 'rotate', 'Fix sideways scanned exhibits and landscape pages before filing.', 'upcoming', 'none', '', ''],
        ],
    ],
    [
        'id' => 'legal-prep',
        'title' => 'Legal document preparation',
        'caption' => 'Tools tailored for court bundles, schedules, and commercial contracts.',
        'tools' => [
            ['Pagination', 'list', 'Review document page flow ahead of automated page numbering.', 'preview', 'preview', 'tool-pagination', 'Open PDF inspection'],
            ['Legal Index', 'list', 'Preview structured index range checks during document review.', 'preview', 'preview', 'tool-legal-index', 'Open PDF inspection'],
            ['Annexures', 'pdf', 'Inspect supporting schedules and attachment ordering locally.', 'preview', 'preview', 'tool-annexures', 'Open PDF inspection'],
            ['Bookmarks', 'bookmark', 'Inspect document sections ahead of clickable outline tagging.', 'preview', 'preview', 'tool-bookmarks', 'Open PDF inspection'],
            ['Court formatting', 'legal', 'Prepare margin, header, and bundle formatting for court submissions.', 'upcoming', 'none', '', ''],
        ],
    ],
    [
        'id' => 'advanced',
        'title' => 'Advanced document tools',
        'caption' => 'Planned document analysis and protection utilities.',
        'tools' => [
            ['Compare PDF', 'copy', 'Highlight textual and structural differences between two revisions.', 'upcoming', 'none', '', ''],
            ['OCR', 'scan', 'Convert scanned paper agreements into machine-readable text.', 'upcoming', 'none', '', ''],
            ['Searchable PDF', 'search', 'Add selectable embedded text layers to scanned filings.', 'upcoming', 'none', '', ''],
            ['Compression', 'layers', 'Reduce PDF byte weight for portal uploads while preserving legibility.', 'upcoming', 'none', '', ''],
            ['Watermark', 'stamp', 'Apply configurable draft or confidentiality stamps across pages.', 'upcoming', 'none', '', ''],
        ],
    ],
];

$noxDesktopAudiences = [
    [
        'title' => 'Advocates & Law Firms',
        'icon' => 'legal',
        'description' => 'Review agreements, prepare document bundles and organise supporting files.',
        'ctaLabel' => 'Merge filing PDFs',
        'href' => '#tool-merge',
        'attr' => '',
    ],
    [
        'title' => 'Corporate Legal Teams',
        'icon' => 'folder',
        'description' => 'Explore structured document preparation and future execution workflows.',
        'ctaLabel' => 'Explore E-Stamp preview',
        'href' => '/e-stamp/',
        'attr' => '',
    ],
    [
        'title' => 'Startups & Businesses',
        'icon' => 'flow',
        'description' => 'Prepare and review business documents before sharing.',
        'ctaLabel' => 'Try sample agreement',
        'href' => '/nox/demo/?mode=create',
        'attr' => '',
    ],
    [
        'title' => 'Individuals',
        'icon' => 'account',
        'description' => 'Check personal PDFs and explore sample agreements without unnecessary complexity.',
        'ctaLabel' => 'Open PDF inspection',
        'href' => '',
        'attr' => 'data-open-inspector',
    ],
];

$noxDesktopFutureStages = [
    [
        'stage' => 'Prepare',
        'status' => 'available',
        'summary' => 'Combine, reorder, and inspect PDFs directly on your device before sharing or moving to execution.',
        'href' => '#tool-merge',
        'ctaLabel' => 'Open Merge PDF',
    ],
    [
        'stage' => 'E-Stamp',
        'status' => 'preview',
        'summary' => 'Explore Page-1 stamp placement, party details, and sample fee estimates in staging without real charges or statutory issuance.',
        'href' => '/e-stamp/',
        'ctaLabel' => 'Open E-Stamp preview',
    ],
    [
        'stage' => 'E-Sign',
        'status' => 'upcoming',
        'summary' => 'Collect structured electronic signatures from counterparties once execution partner integrations launch.',
        'href' => '',
        'ctaLabel' => '',
    ],
    [
        'stage' => 'Combined execution',
        'status' => 'upcoming',
        'summary' => 'Connect document preparation, E-Stamp, and E-Sign inside one consent-authorised workflow.',
        'href' => '',
        'ctaLabel' => '',
    ],
    [
        'stage' => 'Contract lifecycle management',
        'status' => 'upcoming',
        'summary' => 'Organise executed agreements, party records, and upcoming renewal schedules in a unified register.',
        'href' => '',
        'ctaLabel' => '',
    ],
];

$noxDesktopFaq = [
    [
        'Do I need an account?',
        'No account or sign-in is required to inspect PDFs, merge PDFs locally, or explore the browser-only sample agreement workflow. Authentication is used only when saving drafts or reviewing portal records under /e-stamp/drafts/.',
        true,
    ],
    [
        'Are my PDFs uploaded?',
        'No for browser-local NOX PDF tools. Inspect PDF, Merge PDF, and the agreement demo process selected PDFs in browser memory with zero file bytes uploaded. Separate future online execution workflows will require explicit user consent before transfer.',
        false,
    ],
    [
        'Which tools are available?',
        'Merge PDF and Inspect PDF are verified available on this device. Sample Agreement creation and E-Stamp placement are interactive previews. Split, Rearrange, Pagination, Legal Index, Annexures, and Bookmarks open local PDF preflight inspection (Preview), while Extract, Rotate, Court Formatting, Compare PDF, OCR, Searchable PDF, Compression, Watermark, E-Sign, Combined execution, and CLM remain Upcoming.',
        false,
    ],
    [
        'Does E-Stamp issue a real stamp today?',
        'No. The E-Stamp experience on staging is a demonstration preview using sample fee rules. No payment is collected and no statutory stamp certificate is issued.',
        false,
    ],
    [
        'What file limits apply?',
        'Browser safety caps allow up to 40 MB per file, 100 MB combined job size, 20 files, and 300 pages on desktop (15 MB per file, 30 MB combined, 10 files, and 100 pages on mobile).',
        false,
    ],
    [
        'What happens when I edit a digitally signed PDF?',
        'Inspecting a PDF never modifies your file. Merging or generating a modified PDF creates a new copy and invalidates existing cryptographic signatures inside the output file. NOX automatically checks for PDF signature markers and displays a warning before generation.',
        false,
    ],
];
?>
<div class="nox-desktop" id="noxDesktopLanding">

  <!-- Desktop Section 2: Premium Branded Hero -->
  <section class="nox-d-hero" aria-labelledby="noxDesktopHomeTitle">
    <div class="nox-d-container nox-d-hero-grid">
      <div class="nox-d-hero-copy">
        <p class="nox-d-eyebrow">NOX LEGALDESK BY THRUNOX</p>
        <h1 id="noxDesktopHomeTitle" tabindex="-1">Prepare your legal documents. Keep control of your files.</h1>
        <p class="nox-d-hero-sub">
          Check, organise and prepare your legal and business documents in one professional workspace. Start with your own PDF or explore a sample agreement.
        </p>
        <div class="nox-d-hero-ctas">
          <a class="thx-btn thx-btn--primary" href="#tool-merge">Merge PDFs on this device</a>
          <a class="thx-btn thx-btn--ghost-dark" href="/nox/demo/?mode=create">Try with a sample document</a>
        </div>
        <div class="nox-d-hero-meta">
          <span class="nox-d-trust-inline">
            <?= $mobileIcon('check') ?>
            <span>No sign-in needed for local PDF inspection.</span>
          </span>
          <button type="button" class="nox-d-link-btn" data-open-inspector>Inspect a single PDF locally &rarr;</button>
        </div>
      </div>

      <!-- Right Side: Verified Merge PDF UI Demonstration using Fictional Sample Files -->
      <aside id="noxDesktopHeroDemo" class="nox-d-hero-demo" aria-label="Sample browser-local document merge demonstration" data-stage="0">
        <div class="nox-d-demo-topbar">
          <div class="nox-d-demo-title">
            <?= $mobileIcon('merge') ?>
            <div>
              <strong>NOX Merge &amp; Preflight</strong>
              <span>Browser-local assembly &bull; 0 bytes uploaded</span>
            </div>
          </div>
          <span class="nox-d-sample-pill">Sample demonstration &bull; Fictional files</span>
        </div>

        <div class="nox-d-demo-body">
          <div class="nox-d-demo-queue-head">
            <span>Document Queue</span>
            <span class="thx-tabular" id="noxHeroDemoSummary">3 fictional PDFs &bull; 7 pages</span>
          </div>

          <ul class="nox-d-demo-list" id="noxHeroDemoList">
            <li class="nox-d-demo-item is-primary" data-demo-doc="0">
              <div class="nox-d-thumb" aria-hidden="true"><span>P1</span></div>
              <div class="nox-d-doc-info">
                <strong>Service Agreement.pdf</strong>
                <span>4 pages &bull; PDF verified locally</span>
              </div>
              <div class="nox-d-doc-order" aria-hidden="true">
                <span class="nox-d-order-badge">1</span>
                <span class="nox-d-key">↑ ↓</span>
              </div>
            </li>
            <li class="nox-d-demo-item" data-demo-doc="1">
              <div class="nox-d-thumb" aria-hidden="true"><span>A1</span></div>
              <div class="nox-d-doc-info">
                <strong>Annexure A.pdf</strong>
                <span>2 pages &bull; PDF verified locally</span>
              </div>
              <div class="nox-d-doc-order" aria-hidden="true">
                <span class="nox-d-order-badge" id="noxHeroOrderA">2</span>
                <span class="nox-d-key">↑ ↓</span>
              </div>
            </li>
            <li class="nox-d-demo-item" data-demo-doc="2">
              <div class="nox-d-thumb" aria-hidden="true"><span>B1</span></div>
              <div class="nox-d-doc-info">
                <strong>Annexure B.pdf</strong>
                <span>1 page &bull; PDF verified locally</span>
              </div>
              <div class="nox-d-doc-order" aria-hidden="true">
                <span class="nox-d-order-badge" id="noxHeroOrderB">3</span>
                <span class="nox-d-key">↑ ↓</span>
              </div>
            </li>
          </ul>

          <div class="nox-d-demo-review">
            <span><strong>Review checks:</strong> Unencrypted PDF &bull; Originals unchanged &bull; Reorder ready</span>
          </div>

          <div class="nox-d-demo-result" id="noxHeroDemoResult">
            <div class="nox-d-demo-result-main">
              <?= $mobileIcon('check') ?>
              <div>
                <strong id="noxHeroDemoResultTitle">Merged_Document.pdf (Sample Output)</strong>
                <span id="noxHeroDemoResultMeta">7 pages verified &bull; Ready to download on device</span>
              </div>
            </div>
            <a class="nox-d-demo-open" href="#tool-merge">Open Merge Tool &rarr;</a>
          </div>
        </div>

        <div class="nox-d-demo-footer">
          <div class="nox-d-demo-stages" role="tablist" aria-label="Sample workflow stages">
            <button type="button" role="tab" class="is-active" data-hero-stage="0" aria-selected="true">1. Select files</button>
            <button type="button" role="tab" data-hero-stage="1" aria-selected="false">2. Organise order</button>
            <button type="button" role="tab" data-hero-stage="2" aria-selected="false">3. Result ready</button>
          </div>
          <button type="button" id="noxHeroDemoPause" class="nox-d-demo-pause" aria-pressed="false">Pause</button>
        </div>
      </aside>
    </div>
  </section>

  <!-- Desktop Section 3: Immediate Trust and Benefits Strip -->
  <section class="nox-d-trust" aria-label="Verified platform benefits">
    <div class="nox-d-container nox-d-trust-grid">
      <div class="nox-d-trust-item">
        <span class="nox-d-trust-ico" aria-hidden="true"><?= $mobileIcon('pdf') ?></span>
        <div>
          <strong>Browser-local PDF inspection</strong>
          <span>Pages, headers, and SHA-256 inspected locally in browser memory</span>
        </div>
      </div>
      <div class="nox-d-trust-item">
        <span class="nox-d-trust-ico" aria-hidden="true"><?= $mobileIcon('check') ?></span>
        <div>
          <strong>No sign-in required for inspection</strong>
          <span>Check or merge documents on this device without registering</span>
        </div>
      </div>
      <div class="nox-d-trust-item">
        <span class="nox-d-trust-ico" aria-hidden="true"><?= $mobileIcon('copy') ?></span>
        <div>
          <strong>Original files remain unchanged</strong>
          <span>Merging outputs a new PDF download while source files stay untouched</span>
        </div>
      </div>
      <div class="nox-d-trust-item">
        <span class="nox-d-trust-ico" aria-hidden="true"><?= $mobileIcon('list') ?></span>
        <div>
          <strong>Clear service availability</strong>
          <span>Working utilities, interactive previews, and upcoming tools clearly labelled</span>
        </div>
      </div>
    </div>
  </section>

  <!-- Desktop Section 4: What would you like to do today? -->
  <section id="noxDesktopActions" class="nox-d-section" aria-labelledby="noxDesktopActionsHeading">
    <div class="nox-d-container">
      <div class="nox-d-head">
        <div>
          <span class="nox-d-kicker">START IN SECONDS</span>
          <h2 id="noxDesktopActionsHeading" class="nox-d-title">What would you like to do today?</h2>
          <p class="nox-d-sub">Launch a verified browser-local PDF tool immediately or explore an interactive staging preview.</p>
        </div>
      </div>

      <div class="nox-d-cards-4">
        <?php foreach ($noxDesktopActionCards as $card):
            [$statusText, $statusClass] = $noxDesktopStatusMeta[$card['status']];
        ?>
          <article class="nox-d-card">
            <div class="nox-d-card-top">
              <span class="nox-d-card-ico" aria-hidden="true"><?= $mobileIcon($card['icon']) ?></span>
              <span class="nox-d-status <?= $statusClass ?>"><?= $statusText ?></span>
            </div>
            <h3><?= htmlspecialchars($card['title']) ?></h3>
            <p class="nox-d-card-desc"><?= htmlspecialchars($card['description']) ?></p>
            <p class="nox-d-card-note"><?= htmlspecialchars($card['note']) ?></p>
            <div class="nox-d-card-foot">
              <?php if ($card['href']): ?>
                <a class="<?= $card['btnClass'] ?>" href="<?= htmlspecialchars($card['href']) ?>"><?= htmlspecialchars($card['ctaLabel']) ?> &rarr;</a>
              <?php else: ?>
                <button type="button" class="<?= $card['btnClass'] ?>" <?= $card['actionAttr'] ?>><?= htmlspecialchars($card['ctaLabel']) ?> &rarr;</button>
              <?php endif; ?>
            </div>
          </article>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- Desktop Section 5: Demonstrate the Problem We Solve -->
  <section class="nox-d-section nox-d-section--alt" aria-labelledby="noxDesktopProblemHeading">
    <div class="nox-d-container">
      <div class="nox-d-head">
        <div>
          <span class="nox-d-kicker">WHY NOX LEGALDESK</span>
          <h2 id="noxDesktopProblemHeading" class="nox-d-title">From scattered files to organised documents.</h2>
          <p class="nox-d-sub">Spend less effort switching between document preparation tools and coordinating files manually.</p>
        </div>
      </div>

      <div class="nox-d-compare-grid">
        <div class="nox-d-compare-card">
          <div class="nox-d-compare-head">
            <span class="nox-d-status is-upcoming">Before NOX</span>
            <h3>Manual coordination across disconnected files</h3>
          </div>
          <ul class="nox-d-compare-list">
            <li><?= $mobileIcon('pdf') ?><span>Multiple separate PDF files across folders and threads</span></li>
            <li><?= $mobileIcon('search') ?><span>Manual document checking without quick integrity overview</span></li>
            <li><?= $mobileIcon('layers') ?><span>Scattered supporting attachments and annexures</span></li>
            <li><?= $mobileIcon('next') ?><span>Repeated tool switching between utilities</span></li>
            <li><?= $mobileIcon('list') ?><span>Unclear document preparation stages</span></li>
          </ul>
        </div>

        <div class="nox-d-compare-card is-nox">
          <div class="nox-d-compare-head">
            <span class="nox-d-status is-available">With NOX</span>
            <h3>Structured preparation inside one workspace</h3>
          </div>
          <ul class="nox-d-compare-list">
            <li><?= $mobileIcon('folder') ?><span>A dedicated document workspace for agreements and annexures</span></li>
            <li><?= $mobileIcon('check') ?><span>Structured document review with local page &amp; signature checks</span></li>
            <li><?= $mobileIcon('merge') ?><span>Organised preparation workflow with visual ordering</span></li>
            <li><?= $mobileIcon('flow') ?><span>Clear next steps across local tools and staged previews</span></li>
            <li><?= $mobileIcon('hash') ?><span>Greater control over verified local operations</span></li>
          </ul>
        </div>
      </div>
    </div>
  </section>

  <!-- Desktop Section 6: Real Product Walkthrough (3 Verified App Screenshots) -->
  <section id="noxDesktopWalkthrough" class="nox-d-section" aria-labelledby="noxDesktopWalkthroughHeading">
    <div class="nox-d-container">
      <div class="nox-d-head">
        <div>
          <span class="nox-d-kicker">REAL APPLICATION WALKTHROUGH</span>
          <h2 id="noxDesktopWalkthroughHeading" class="nox-d-title">See how your next document comes together.</h2>
          <p class="nox-d-sub">Captured directly from the verified Merge PDF workflow using fictional sample files &mdash; 0 bytes uploaded.</p>
        </div>
        <div class="nox-d-wt-actions">
          <span id="noxDwBadge" class="nox-d-step-pill thx-tabular">Step 01 / 03</span>
          <button type="button" id="noxDwToggle" class="thx-btn thx-btn--secondary" aria-pressed="false">Pause</button>
          <button type="button" id="noxDwReplay" class="thx-btn thx-btn--secondary">Replay</button>
        </div>
      </div>

      <div class="nox-d-wt-shell" id="noxDesktopWalkthroughBox">
        <div class="nox-d-wt-steps" role="tablist" aria-label="Document merge walkthrough steps">
          <button type="button" role="tab" class="nox-d-wt-step is-active" data-dw-step="0" aria-selected="true">
            <span class="nox-d-wt-num">Step 1 &mdash; Select</span>
            <strong>Choose an agreement and supporting documents.</strong>
            <small>Select fictional files such as Service Agreement.pdf, Annexure A.pdf, and Annexure B.pdf right in your browser.</small>
          </button>
          <button type="button" role="tab" class="nox-d-wt-step" data-dw-step="1" aria-selected="false">
            <span class="nox-d-wt-num">Step 2 &mdash; Review</span>
            <strong>Inspect documents and organise them where supported.</strong>
            <small>Reorder files via keyboard or pointer drag, confirm page totals, set output filename, and generate locally.</small>
          </button>
          <button type="button" role="tab" class="nox-d-wt-step" data-dw-step="2" aria-selected="false">
            <span class="nox-d-wt-num">Step 3 &mdash; Result</span>
            <strong>Download the prepared document from this device.</strong>
            <small>Save Service_Agreement_Bundle.pdf directly and choose whether to proceed to E-Stamp Preview or PDF Tools.</small>
          </button>

          <div class="nox-d-wt-cta">
            <a class="thx-btn thx-btn--primary" href="#tool-merge">Merge PDFs now &rarr;</a>
            <button type="button" class="thx-btn thx-btn--secondary" data-open-inspector>Inspect a PDF</button>
          </div>
        </div>

        <div class="nox-d-wt-viewer">
          <div class="nox-d-wt-bar">
            <span id="noxDwCaption">ACTUAL APP VIEW &bull; STEP 1: SELECT FILES LOCALLY</span>
            <span class="nox-d-sample-pill">Fictional sample files</span>
          </div>
          <div class="nox-d-wt-frame">
            <img class="is-active" data-dw-img="0" data-desktop-src="/nox/images/walkthrough-step-1-select.png" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Actual NOX Merge PDF Step 1 showing Service Agreement.pdf, Annexure A.pdf, and Annexure B.pdf selected locally" width="1048" height="538">
            <img data-dw-img="1" data-desktop-src="/nox/images/walkthrough-step-2-review.png" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Actual NOX Merge PDF Step 2 showing Annexure B moved to position 2 and output filename Service_Agreement_Bundle.pdf ready to generate" width="1048" height="538" hidden>
            <img data-dw-img="2" data-desktop-src="/nox/images/walkthrough-step-3-result.png" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Actual NOX Document Ready Step 3 showing Service_Agreement_Bundle.pdf (4 pages) ready to download locally" width="1048" height="538" hidden>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Desktop Section 7: PDF & Legal Toolkit -->
  <section id="noxDesktopToolkit" class="nox-d-section nox-d-section--alt" aria-labelledby="noxDesktopToolkitHeading">
    <div class="nox-d-container">
      <div class="nox-d-head">
        <div>
          <span class="nox-d-kicker">DOCUMENT UTILITIES</span>
          <h2 id="noxDesktopToolkitHeading" class="nox-d-title">Professional document tools. One workspace.</h2>
          <p class="nox-d-sub">Choose the right tool for your next document task. Status labels reflect current verified availability.</p>
        </div>
        <div class="nox-d-legend" aria-label="Tool availability legend">
          <span class="nox-d-status is-available">Available</span>
          <span class="nox-d-status is-preview">Preview</span>
          <span class="nox-d-status is-upcoming">Upcoming</span>
        </div>
      </div>

      <div class="nox-d-tk-groups">
        <?php foreach ($noxDesktopToolkitCategories as $cat): ?>
          <div class="nox-d-tk-group">
            <div class="nox-d-tk-group-head">
              <h3><?= htmlspecialchars($cat['title']) ?></h3>
              <span><?= htmlspecialchars($cat['caption']) ?></span>
            </div>
            <div class="nox-d-tk-grid">
              <?php foreach ($cat['tools'] as $t):
                  [$tName, $tIcon, $tDesc, $tStatus, $tType, $tTarget, $tCta] = $t;
                  [$stLabel, $stClass] = $noxDesktopStatusMeta[$tStatus];
              ?>
                <div class="nox-d-tk-card">
                  <div class="nox-d-tk-top">
                    <span class="nox-d-card-ico" aria-hidden="true"><?= $mobileIcon($tIcon) ?></span>
                    <span class="nox-d-status <?= $stClass ?>"><?= $stLabel ?></span>
                  </div>
                  <h4><?= htmlspecialchars($tName) ?></h4>
                  <p><?= htmlspecialchars($tDesc) ?></p>
                  <div class="nox-d-tk-foot">
                    <?php if ($tType === 'link'): ?>
                      <a class="nox-d-tk-btn is-primary-link" href="<?= htmlspecialchars($tTarget) ?>"><?= htmlspecialchars($tCta) ?> &rarr;</a>
                    <?php elseif ($tType === 'inspector'): ?>
                      <button type="button" class="nox-d-tk-btn is-primary-link" data-open-inspector><?= htmlspecialchars($tCta) ?> &rarr;</button>
                    <?php elseif ($tType === 'preview'):
                        [$gTitle, $gSummary, $gNote] = $previewGuides[$tTarget];
                    ?>
                      <button type="button" class="nox-d-tk-btn" data-nox-preview="<?= htmlspecialchars($tTarget) ?>"
                        data-tool-name="<?= htmlspecialchars($gTitle) ?>"
                        data-tool-summary="<?= htmlspecialchars($gSummary) ?>"
                        data-tool-status-note="<?= htmlspecialchars($gNote) ?>"><?= htmlspecialchars($tCta) ?> &rarr;</button>
                    <?php else: ?>
                      <span class="nox-d-tk-planned">In development &bull; Upcoming</span>
                    <?php endif; ?>
                  </div>
                </div>
              <?php endforeach; ?>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- Desktop Section 8: Who is NOX built for? -->
  <section class="nox-d-section" aria-labelledby="noxDesktopAudienceHeading">
    <div class="nox-d-container">
      <div class="nox-d-head">
        <div>
          <span class="nox-d-kicker">BUILT FOR REAL TEAMS</span>
          <h2 id="noxDesktopAudienceHeading" class="nox-d-title">Who is NOX built for?</h2>
          <p class="nox-d-sub">Designed around real legal preparation and agreement review tasks without unnecessary clutter.</p>
        </div>
      </div>

      <div class="nox-d-cards-4">
        <?php foreach ($noxDesktopAudiences as $aud): ?>
          <article class="nox-d-card">
            <div class="nox-d-card-top">
              <span class="nox-d-card-ico" aria-hidden="true"><?= $mobileIcon($aud['icon']) ?></span>
            </div>
            <h3><?= htmlspecialchars($aud['title']) ?></h3>
            <p class="nox-d-card-desc"><?= htmlspecialchars($aud['description']) ?></p>
            <div class="nox-d-card-foot">
              <?php if ($aud['href']): ?>
                <a class="thx-btn thx-btn--secondary" href="<?= htmlspecialchars($aud['href']) ?>"><?= htmlspecialchars($aud['ctaLabel']) ?> &rarr;</a>
              <?php else: ?>
                <button type="button" class="thx-btn thx-btn--secondary" <?= $aud['attr'] ?>><?= htmlspecialchars($aud['ctaLabel']) ?> &rarr;</button>
              <?php endif; ?>
            </div>
          </article>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- Desktop Section 9: Future of Digital Execution (Below Working Tools) -->
  <section id="noxDesktopExecute" class="nox-d-section nox-d-section--alt" tabindex="-1" aria-labelledby="noxDesktopExecuteHeading">
    <div class="nox-d-container">
      <div class="nox-d-head">
        <div>
          <span class="nox-d-kicker">CONNECTED EXECUTION ROADMAP</span>
          <h2 id="noxDesktopExecuteHeading" class="nox-d-title">Beyond document preparation.</h2>
          <p class="nox-d-sub">Thrunox is building a connected experience for document preparation, stamping, signing and contract management.</p>
        </div>
        <a class="thx-btn thx-btn--secondary" href="/roadmap/">View Release Roadmap &rarr;</a>
      </div>

      <ol class="nox-d-pipeline" aria-label="Document execution stages">
        <li><span>01</span><strong>Prepare</strong><small class="nox-d-status is-available">Available</small></li>
        <li class="nox-d-pipe-arrow" aria-hidden="true">&rarr;</li>
        <li><span>02</span><strong>E-Stamp</strong><small class="nox-d-status is-preview">Preview</small></li>
        <li class="nox-d-pipe-arrow" aria-hidden="true">&rarr;</li>
        <li><span>03</span><strong>E-Sign</strong><small class="nox-d-status is-upcoming">Upcoming</small></li>
        <li class="nox-d-pipe-arrow" aria-hidden="true">&rarr;</li>
        <li><span>04</span><strong>Manage</strong><small class="nox-d-status is-upcoming">Upcoming</small></li>
      </ol>

      <div class="nox-d-future-grid">
        <?php foreach ($noxDesktopFutureStages as $st):
            [$stLabel, $stClass] = $noxDesktopStatusMeta[$st['status']];
        ?>
          <div class="nox-d-future-card">
            <div class="nox-d-future-top">
              <h3><?= htmlspecialchars($st['stage']) ?></h3>
              <span class="nox-d-status <?= $stClass ?>"><?= $stLabel ?></span>
            </div>
            <p><?= htmlspecialchars($st['summary']) ?></p>
            <?php if ($st['href']): ?>
              <a class="nox-d-tk-btn" href="<?= htmlspecialchars($st['href']) ?>"><?= htmlspecialchars($st['ctaLabel']) ?> &rarr;</a>
            <?php endif; ?>
          </div>
        <?php endforeach; ?>
      </div>

      <p class="nox-d-future-note">
        Notice: Only local PDF inspection and Merge PDF are currently available for user documents. E-Stamp on staging is a simulation preview; statutory stamping, e-signing, and contract lifecycle management are not yet live for binding execution.
      </p>
    </div>
  </section>

  <!-- Desktop Section 10: Privacy and Document Control -->
  <section class="nox-d-section" aria-labelledby="noxDesktopPrivacyHeading">
    <div class="nox-d-container">
      <div class="nox-d-head">
        <div>
          <span class="nox-d-kicker">PRIVACY BOUNDARY</span>
          <h2 id="noxDesktopPrivacyHeading" class="nox-d-title">Your documents. Your control.</h2>
          <p class="nox-d-sub">Local document preparation and future online execution are separated intentionally.</p>
        </div>
      </div>

      <div class="nox-d-privacy-grid">
        <div class="nox-d-zone-card is-local">
          <div class="nox-d-zone-head">
            <span class="nox-d-status is-available">Zone A &bull; Browser-Local</span>
            <h3>Verified browser-local tools</h3>
          </div>
          <ul>
            <li><strong>On-device execution:</strong> Merge PDF and Inspect PDF run inside browser memory using self-hosted scripts with zero file bytes uploaded.</li>
            <li><strong>No login required:</strong> Select, reorder, inspect pages, verify SHA-256 hashes, and download merged copies without an account.</li>
            <li><strong>Originals remain unchanged:</strong> Local checks and merges never overwrite your source files; downloads generate a fresh copy locally.</li>
          </ul>
        </div>

        <div class="nox-d-zone-gate">
          <strong>Explicit Consent Boundary</strong>
          <span>Future paid execution services are kept separate and will transfer documents only after explicit user consent.</span>
        </div>

        <div class="nox-d-zone-card is-future">
          <div class="nox-d-zone-head">
            <span class="nox-d-status is-preview">Zone B &bull; Online Workflows</span>
            <h3>Future online execution</h3>
          </div>
          <ul>
            <li><strong>Separate authorized flow:</strong> Future E-Stamp, E-Sign, and portal workflows operate in an authenticated workspace (<span class="thx-mono">/e-stamp/drafts/</span>) rather than inside free tools.</li>
            <li><strong>Consent before transfer:</strong> Sending a document for online execution will require explicit review and user confirmation prior to upload.</li>
            <li><strong>Transparent staging status:</strong> Staging E-Stamp uses test fixtures for fee preview only &mdash; no live provider transmission occurs today.</li>
          </ul>
        </div>
      </div>
    </div>
  </section>

  <!-- Desktop Section 11: Thrunox Credibility -->
  <section class="nox-d-section nox-d-section--alt" aria-label="Company recognition">
    <div class="nox-d-container">
      <div class="nox-d-cred-box">
        <div class="nox-d-cred-left">
          <img src="/images/dpiit-startup-india@2x.png" alt="DPIIT Startup India Recognition Logo" loading="lazy">
          <div>
            <strong>THRUNOX SYSTEMS LLP &bull; DPIIT Recognised Startup</strong>
            <span>Certificate Reference: <span class="thx-tabular">DIPP291502</span> &bull; Government of India</span>
            <small>DPIIT recognition verifies corporate entity startup status and is distinct from product security certification or statutory e-stamping/e-signing licensing.</small>
          </div>
        </div>
        <div class="nox-d-cred-links">
          <a class="thx-btn thx-btn--secondary" href="https://www.startupindia.gov.in/content/sih/en/block-chain-recognised-certificate.html?DIPP=DIPP291502" target="_blank" rel="noopener noreferrer">Verify DPIIT Record</a>
          <a class="thx-btn thx-btn--secondary" href="/thrunox-systems-dpiit-certificate.pdf" target="_blank" rel="noopener noreferrer">View Certificate PDF</a>
        </div>
      </div>
    </div>
  </section>

  <!-- Desktop Section 12: FAQ & Closing Navy CTA -->
  <section id="noxDesktopFaq" class="nox-d-section" aria-labelledby="noxDesktopFaqHeading">
    <div class="nox-d-container">
      <div class="nox-d-head">
        <div>
          <span class="nox-d-kicker">QUESTIONS &amp; ANSWERS</span>
          <h2 id="noxDesktopFaqHeading" class="nox-d-title">Frequently asked questions</h2>
          <p class="nox-d-sub">Direct answers on accounts, file privacy, available tools, and staging boundaries.</p>
        </div>
        <a class="thx-btn thx-btn--secondary" href="/support/">Enterprise Support Desk &rarr;</a>
      </div>

      <div class="nox-d-faq-list">
        <?php foreach ($noxDesktopFaq as [$q, $a, $isOpen]): ?>
          <details class="nox-d-faq-item"<?= $isOpen ? ' open' : '' ?>>
            <summary><span><?= htmlspecialchars($q) ?></span><span aria-hidden="true">+</span></summary>
            <p><?= htmlspecialchars($a) ?></p>
          </details>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <section class="nox-d-closing" aria-labelledby="noxDesktopClosingTitle">
    <div class="nox-d-container">
      <h2 id="noxDesktopClosingTitle">Your next document starts with NOX.</h2>
      <p class="nox-d-closing-sub">Explore a smarter way to prepare and review your documents.</p>
      <div class="nox-d-closing-ctas">
        <a class="thx-btn thx-btn--primary" href="#tool-merge">Start with a PDF</a>
        <a class="thx-btn thx-btn--ghost-dark" href="/nox/demo/?mode=create">Explore sample agreement</a>
      </div>
      <p class="nox-d-closing-brand">NOX LegalDesk by Thrunox &mdash; Prepare with confidence. Execute with clarity.</p>
    </div>
  </section>

  <footer class="nox-d-footer">
    <div class="nox-d-container nox-d-footer-inner">
      <div>
        <strong>Thrunox Systems LLP</strong> &bull; NOX LegalDesk by Thrunox
      </div>
      <nav aria-label="Footer links">
        <a href="/support/">Enterprise Support</a>
        <a href="/roadmap/">Release Roadmap</a>
        <a href="/privacy-policy.pdf" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
        <a href="/terms-and-conditions.pdf" target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</a>
        <a href="/">Thrunox Corporate Site</a>
      </nav>
    </div>
  </footer>

</div>
