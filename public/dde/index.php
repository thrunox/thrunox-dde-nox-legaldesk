<?php
$v = fn(string $rel): string => $rel . '?v=' . (@filemtime(__DIR__ . '/..' . $rel) ?: '20261204');
$routeKey = 'dde';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thrunox Digital Document Execution (DDE) + NOX LegalDesk</title>
  <meta name="description" content="From paperwork to progress. Prepare, stamp, sign and manage your documents in one unified workspace with browser-local NOX PDF preparation by Thrunox Systems LLP.">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="stylesheet" href="<?= $v('/shared/fonts.css') ?>">
  <link rel="stylesheet" href="<?= $v('/shared/tokens.css') ?>">
  <link rel="stylesheet" href="<?= $v('/shared/shell.css') ?>">
  <link rel="stylesheet" href="<?= $v('/dde/dde.css') ?>">
</head>
<body class="thx-app-body">
<?php
require __DIR__ . '/../shared/landing/header_hero_services.php';
require __DIR__ . '/../shared/landing/product_tour.php';
require __DIR__ . '/../shared/landing/promos_ad.php';
?>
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

          <a class="dde-tool-card" href="/nox/split-pdf/" data-search="split pdf extract pages range divide organise documents">
            <div>
              <span class="dde-tool-cat">Organise documents</span>
              <h3>Split PDF</h3>
              <p>Extract page ranges or separate sections accurately inside browser memory.</p>
            </div>
            <span class="dde-tool-action">Select files &rarr;</span>
          </a>

          <a class="dde-tool-card" href="/nox/organize/?mode=rearrange" data-search="rearrange pages reorder rotate delete undo thumbnails organise documents">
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
<?php require __DIR__ . '/../shared/landing/bottom_sections.php'; ?>
  <script src="<?= $v('/shared/shell.js') ?>" defer></script>
  <script src="<?= $v('/dde/dde.js') ?>" defer></script>
</body>
</html>
