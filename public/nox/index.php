<?php
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
$v = fn(string $rel): string => $rel . '?v=' . (@filemtime(__DIR__ . '/..' . $rel) ?: '20261204');
$routeKey = 'nox';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <script>
    (function () {
      var h = location.hash;
      var q = location.search;
      if ((!h || h === '#home') && q.indexOf('workspace=1') === -1) {
        document.documentElement.style.visibility = 'hidden';
        location.replace('/nox/hero/');
      }
    })();
  </script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>NOX LegalDesk &amp; Thrunox DDE &mdash; Action-First Digital Execution &amp; Free PDF Workspace</title>
  <meta name="description" content="Prepare, stamp, sign and manage your documents in one unified workspace. Launch NOX LegalDesk browser-local PDF tools (0 bytes uploaded) alongside E-Stamp and upcoming Digital Execution.">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="stylesheet" href="<?= $v('/shared/fonts.css') ?>">
  <link rel="stylesheet" href="<?= $v('/shared/tokens.css') ?>">
  <link rel="stylesheet" href="<?= $v('/shared/nox-brand.css') ?>">
  <link rel="stylesheet" href="<?= $v('/shared/shell.css') ?>">
  <link rel="stylesheet" href="<?= $v('/dde/dde.css') ?>">
  <link rel="stylesheet" href="<?= $v('/nox/nox.css') ?>">
  <link rel="stylesheet" href="<?= $v('/nox/workspace.css') ?>">
  <link rel="stylesheet" href="<?= $v('/nox/hero-atmosphere.css') ?>">
  <link rel="stylesheet" href="<?= $v('/nox/desktop-home.css') ?>" media="(min-width: 1024px)">
  <link rel="stylesheet" href="<?= $v('/nox/demo-entry.css') ?>">
  <link rel="stylesheet" href="<?= $v('/nox/hero-showcase.css') ?>">
  <link rel="stylesheet" href="<?= $v('/nox/tool-info.css') ?>">
  <link rel="stylesheet" href="<?= $v('/nox/legaldesk.css') ?>">
  <link rel="stylesheet" href="<?= $v('/nox/toolkit.css') ?>">
  <link rel="stylesheet" href="<?= $v('/nox/mobile-home.css') ?>" media="(max-width: 1023px)">
<link rel="modulepreload" href="/nox/guide.js?v=quiet-ui1">
<link rel="stylesheet" href="/nox/ui-polish.css?v=1">
<link rel="stylesheet" href="/shared/theme.css?v=2">
<script src="/shared/theme.js?v=1"></script>
<script defer src="/shared/activity.js"></script>
</head>
<body class="thx-app-body nox-page">
<?php require __DIR__ . '/workspace.php'; ?>
<?php require __DIR__ . '/../shared/landing/dialogs.php'; ?>
  <div id="noxToolInfoPopup" popover="manual" hidden aria-hidden="true">
    <div class="nox-tool-info-bubble"><strong></strong><p></p></div>
  </div>
  <!-- On-Demand Local PDF Preflight Dialog (Opens when user selects a tool or clicks Inspect PDF Locally) -->
  <dialog id="noxInspectorDialog" class="nox-inspector-dialog" aria-labelledby="noxWbToolLabel">
    <div class="nox-workbench" id="nox-workbench">
      <div class="nox-wb-topbar">
        <div class="nox-wb-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
          <span id="noxWbToolLabel">Inspect PDF locally</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <span class="thx-badge thx-badge--local">Local Engine Ready &bull; 0 Bytes Uploaded</span>
          <button type="button" id="noxClearBtn" class="thx-btn thx-btn--secondary" style="min-height:38px;padding:6px 12px;font-size:.82rem;" disabled>Clear Files</button>
          <button type="button" id="noxInspectorClose" class="thx-btn thx-btn--navy" style="min-height:38px;padding:6px 12px;font-size:.82rem;">Close</button>
        </div>
      </div>

      <div class="nox-wb-body">
        <div class="nox-wb-left">
          <div id="noxDropzone" class="nox-dropzone">
            <p>Choose PDF files<br><span style="font-weight:500;color:var(--thx-muted);">or drag them here.</span></p>
            <div class="ld-pdf-limits" id="noxInspectorLimits"></div>
            <input aria-describedby="noxInspectorLimits" id="noxFileInput" type="file" accept="application/pdf,.pdf" multiple class="thx-sr-only">
            <button type="button" id="noxSelectFilesBtn" aria-describedby="noxInspectorLimits" class="thx-btn thx-btn--navy" style="width:100%;">
              Select files
            </button>
          </div>

          <div id="noxSigWarning" class="nox-wb-status is-warning" hidden>
            Digital signature marker detected. Free inspection leaves originals intact; editing signed PDFs will invalidate prior cryptographic signatures.
          </div>

          <ul id="noxFileList" class="nox-file-list" aria-live="polite"></ul>
        </div>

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

        <div class="nox-wb-right">
          <div>
            <span class="thx-badge thx-badge--upcoming" style="margin-bottom:8px;">Selected Utility Guide</span>
            <h3 id="noxActiveToolTitle" style="margin:0 0 8px;font-size:1.12rem;color:var(--thx-navy);">Inspect PDF locally</h3>
            <p id="noxActiveToolSummary" style="margin:0 0 12px;font-size:.86rem;color:var(--thx-muted);">
              Review PDF pages and check file details on your device.
            </p>
            <p id="noxActiveToolGateNote" class="nox-wb-status">
              Use Merge PDF from the toolkit to organize and download a combined document.
            </p>
          </div>

          <div style="display:grid;gap:8px;">
            <a class="thx-btn thx-btn--primary" href="/nox/demo/?mode=upload&amp;flow=stamp">Use File in E-Stamp Preview &rarr;</a>
            <a class="thx-btn thx-btn--secondary" href="/support/">Enterprise Support Desk</a>
          </div>
        </div>
      </div>

      <div class="nox-wb-footer">
        <div id="noxCounterLine" class="nox-counter-line thx-tabular">0/20 files &bull; 0/300 pages &bull; 0.00 MB used</div>
        <p id="noxWbStatus" class="nox-wb-status" role="status" aria-live="polite" style="margin:0;"></p>
      </div>
    </div>
  </dialog>

  <script src="<?= $v('/shared/shell.js') ?>" defer></script>
  <script src="<?= $v('/dde/dde.js') ?>" defer></script>
  <script type="module" src="<?= $v('/nox/hero-motion.js') ?>"></script>
  <script type="module" src="<?= $v('/nox/nox.js') ?>"></script>
  <script type="module" src="<?= $v('/nox/workspace.js') ?>"></script>
  <script type="module" src="<?= $v('/nox/hero-showcase.js') ?>"></script>
  <script type="module" src="<?= $v('/nox/tool-info.js') ?>"></script>
<script type="module" async src="/nox/guide.js?v=quiet-ui1"></script>
</body>
</html>
