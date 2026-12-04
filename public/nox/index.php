<?php
$v = fn(string $rel): string => $rel . '?v=' . (@filemtime(__DIR__ . '/..' . $rel) ?: '20261204');
$routeKey = 'nox';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NOX LegalDesk &amp; Thrunox DDE &mdash; Action-First Digital Execution &amp; Free PDF Workspace</title>
  <meta name="description" content="Prepare, stamp, sign and manage your documents in one unified workspace. Launch NOX LegalDesk browser-local PDF tools (0 bytes uploaded) alongside E-Stamp and upcoming Digital Execution.">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="stylesheet" href="<?= $v('/shared/fonts.css') ?>">
  <link rel="stylesheet" href="<?= $v('/shared/tokens.css') ?>">
  <link rel="stylesheet" href="<?= $v('/shared/shell.css') ?>">
  <link rel="stylesheet" href="<?= $v('/dde/dde.css') ?>">
  <link rel="stylesheet" href="<?= $v('/nox/nox.css') ?>">
</head>
<body class="thx-app-body">
<?php require __DIR__ . '/../shared/landing/header_hero_services.php'; ?>

    <!-- Live NOX LegalDesk Preflight Workbench & Searchable Approved Utilities -->
    <section id="nox-tools" class="nox-main-band" style="background:var(--thx-bg-subtle);border-bottom:1px solid var(--thx-border);" aria-labelledby="nox-heading">
      <div class="thx-container">
        <div class="dde-nox-head" style="margin-bottom:14px;">
          <div class="dde-nox-title-row">
            <h2 id="nox-heading" class="dde-section-title">NOX LegalDesk &mdash; Free PDF &amp; Legal Tools</h2>
            <span class="thx-badge thx-badge--local">Free &bull; On-device &bull; No sign-in required</span>
          </div>
          <button type="button" class="thx-btn thx-btn--secondary" data-open-limits>Device Limits &amp; Privacy Help</button>
        </div>
        <p class="dde-section-sub" style="margin-bottom:18px;max-width:74ch;">
          Inspect PDFs locally, compute client-side SHA-256 checksums, and prepare legal briefs right in your browser. Zero document bytes, filenames, text, or previews leave your device unless you explicitly authorize paid execution.
        </p>

        <!-- Shared On-Device PDF Inspector & Preflight Workbench -->
        <div class="nox-workbench" id="nox-workbench" aria-labelledby="noxWbToolLabel">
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
                <h3 id="noxActiveToolTitle" style="margin:0 0 8px;font-size:1.12rem;color:var(--thx-navy);">Merge PDF</h3>
                <p id="noxActiveToolSummary" style="margin:0 0 12px;font-size:.86rem;color:var(--thx-muted);">
                  Combine multiple PDF files in chosen order while keeping original files untouched.
                </p>
                <p id="noxActiveToolGateNote" class="nox-wb-status">
                  Preflight &amp; page inspection run locally now; interactive multi-file assembly &amp; download builder is scheduled under upcoming NOX tools rollout.
                </p>
              </div>

              <div style="display:grid;gap:8px;">
                <a class="thx-btn thx-btn--primary" href="/e-stamp/">Use File in E-Stamp Preview &rarr;</a>
                <a class="thx-btn thx-btn--secondary" href="/support/">Enterprise Support Desk</a>
              </div>
            </div>
          </div>

          <div class="nox-wb-footer">
            <div id="noxCounterLine" class="nox-counter-line thx-tabular">0/20 files &bull; 0/300 pages &bull; 0.00 MB used</div>
            <p id="noxWbStatus" class="nox-wb-status" role="status" aria-live="polite" style="margin:0;"></p>
          </div>
        </div>

        <!-- Searchable Approved NOX Utilities Selector -->
        <div class="nox-catalog-head">
          <div>
            <h3 id="nox-catalog-heading" style="margin:0;color:var(--thx-navy);font-size:1.18rem;">Approved NOX PDF Utilities</h3>
            <p style="margin:4px 0 0;font-size:.88rem;color:var(--thx-muted);">
              Click any utility card to inspect its local workflow specification and test PDFs directly above.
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
          <button type="button" id="tool-merge" class="nox-tool-btn is-selected" aria-pressed="true"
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

          <button type="button" id="tool-split" class="nox-tool-btn" aria-pressed="false"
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

          <button type="button" id="tool-rearrange" class="nox-tool-btn" aria-pressed="false"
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

          <button type="button" id="tool-pagination" class="nox-tool-btn" aria-pressed="false"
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

          <button type="button" id="tool-legal-index" class="nox-tool-btn" aria-pressed="false"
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

          <button type="button" id="tool-annexures" class="nox-tool-btn" aria-pressed="false"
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

          <button type="button" id="tool-bookmarks" class="nox-tool-btn" aria-pressed="false"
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

          <button type="button" id="tool-regenerate" class="nox-tool-btn" aria-pressed="false"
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
      </div>
    </section>

<?php
require __DIR__ . '/../shared/landing/product_tour.php';
require __DIR__ . '/../shared/landing/promos_ad.php';
require __DIR__ . '/../shared/landing/bottom_sections.php';
?>
  <script src="<?= $v('/shared/shell.js') ?>" defer></script>
  <script src="<?= $v('/dde/dde.js') ?>" defer></script>
  <script type="module" src="<?= $v('/nox/nox.js') ?>"></script>
</body>
</html>
