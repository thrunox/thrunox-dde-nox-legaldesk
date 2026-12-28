<?php
declare(strict_types=1);
header("Content-Security-Policy: default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self' blob:; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'");
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
$modes = [
    'rearrange' => ['Rearrange PDF pages', 'Put every page in the right place.', 'Rearrange'],
    'extract' => ['Extract PDF pages', 'Save only the pages you need.', 'Extract Pages'],
    'delete' => ['Delete PDF pages', 'Remove unwanted pages from your document.', 'Delete Pages'],
    'rotate' => ['Rotate PDF pages', 'Correct page orientation in seconds.', 'Rotate Pages'],
];
$requested = $_SERVER['QUERY_STRING'] ?? '';
parse_str($requested, $params);
$mode = $params['mode'] ?? 'rearrange';
if (!is_string($mode) || !isset($modes[$mode])) $mode = 'rearrange';
[$title, $description] = $modes[$mode];
$version = max(filemtime(__FILE__), filemtime(__DIR__ . '/organizer.js'), filemtime(__DIR__ . '/grid.js'),
    filemtime(__DIR__ . '/../split-pdf/view.js'), filemtime(__DIR__ . '/../split-pdf/processing.js'));
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title><?= htmlspecialchars($title) ?> | NOX LegalDesk</title>
  <meta name="description" content="<?= htmlspecialchars($description) ?> Organize and save a PDF on your device.">
  <link rel="icon" href="/logo.png">
  <link rel="stylesheet" href="/shared/fonts.css">
  <link rel="stylesheet" href="/shared/tokens.css">
  <link rel="stylesheet" href="/shared/nox-brand.css">
  <link rel="stylesheet" href="/shared/shell.css">
  <link rel="stylesheet" href="../split-pdf/split.css">
  <link rel="stylesheet" href="organizer.css?v=<?= filemtime(__DIR__ . '/organizer.css') ?>">
  <script type="module" src="organizer.js?v=<?= $version ?>"></script>
<link rel="modulepreload" href="/nox/guide.js?v=welcome-1">
<link rel="stylesheet" href="/shared/theme.css?v=1">
<script src="/shared/theme.js?v=1"></script>
<script defer src="/shared/activity.js"></script>
</head>
<body class="sp-body org-body">
  <a class="sp-skip" href="#org-main">Skip to organizer</a>
  <?php require __DIR__ . '/../../e-stamp/header.php'; ?>
  <main class="sp-main" id="org-main" data-mode="<?= $mode ?>">
    <nav class="sp-crumbs" aria-label="Breadcrumb">
      <a href="/nox/">NOX LegalDesk</a><span aria-hidden="true">/</span>
      <a href="/nox/tools/">PDF Tools</a><span aria-hidden="true">/</span>
      <span aria-current="page" id="org-crumb"><?= htmlspecialchars($modes[$mode][2]) ?></span>
    </nav>
    <p id="org-error" class="sp-message sp-error" role="alert" tabindex="-1"></p>
    <p id="org-status" class="sp-message sp-status" role="status"></p>
    <section id="org-landing" aria-labelledby="org-title">
      <div class="sp-intro">
        <p class="sp-label">NOX LegalDesk · Organize Documents</p>
        <h1 id="org-title"><?= htmlspecialchars($title) ?></h1>
        <h2><?= htmlspecialchars($description) ?></h2>
      </div>
      <div id="org-drop" class="sp-drop">
        <div class="sp-drop-icon" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 3h11l6 6v19H8zM19 3v7h6M16 22v-8m-3 3 3-3 3 3"/></svg>
        </div>
        <h3>Drop a PDF here</h3>
        <button type="button" id="org-pick" aria-describedby="org-limits" class="thx-btn thx-btn--primary" disabled>Select PDF file</button>
        <input id="org-file" type="file" accept=".pdf,application/pdf" hidden>
        <p id="org-limits">One PDF · Up to 40 MB · 300 pages maximum</p>
      </div>
      <p class="sp-privacy">Your files stay on your device. No sign-in or upload is required.</p>
      <noscript><p class="sp-message sp-error">Enable JavaScript to organize PDFs on this device.</p></noscript>
      <div class="sp-information">
        <section><h2>How to use the organizer</h2><ol><li>Open one PDF.</li><li>Use the page thumbnails and switch tools as needed.</li><li>Review the source page numbers and save your output.</li></ol></section>
        <section><h2>Frequently asked questions</h2>
          <details><summary>What happens to my original file?</summary><p>The organizer creates a new PDF. Keep the original with your records.</p></details>
          <details><summary>Which documents can I edit?</summary><p>Use an unsigned, unencrypted PDF. Files with signatures, permission restrictions, forms, annotations, attachments or unsupported structures are blocked.</p></details>
          <details><summary>Which page numbers do selections use?</summary><p>Ranges and odd/even shortcuts use the current retained positions. Each thumbnail also shows its original page number.</p></details>
          <details><summary>Can I use deletion to redact content?</summary><p>Page removal can leave shared resources in the output. Use a verified redaction workflow for confidential content.</p></details>
        </section>
        <section><h2>Related NOX tools</h2><p><a href="/nox/#tool-merge">Merge PDF</a> · <a href="/nox/split-pdf/">Split PDF</a></p></section>
      </div>
    </section>

    <section id="org-workspace" hidden aria-labelledby="org-work-title">
      <header class="sp-source">
        <div><h1 id="org-work-title" tabindex="-1">Page Organizer</h1><strong class="sp-filename" id="org-filename"></strong><span id="org-meta"></span></div>
        <div class="sp-actions">
          <button type="button" data-action="preview" class="thx-btn thx-btn--secondary">Document preview</button>
          <button type="button" data-action="reset" class="thx-btn thx-btn--secondary">Reset document</button>
          <button type="button" data-action="another" class="thx-btn thx-btn--ghost">Start another PDF</button>
        </div>
      </header>
      <div class="org-layout">
        <section class="sp-pages org-pages" aria-labelledby="org-pages-title">
          <div class="sp-page-heading"><div><h2 id="org-pages-title">Document pages</h2><p id="org-instructions"></p></div>
            <label>Thumbnail size <select id="org-size"><option value="small">Small</option><option value="medium" selected>Medium</option><option value="large">Large</option></select></label>
          </div>
          <div class="sp-actions org-toolbar" role="group" aria-label="Document history and page selection">
            <button type="button" data-action="undo" class="thx-btn thx-btn--secondary">Undo</button>
            <button type="button" data-action="redo" class="thx-btn thx-btn--secondary">Redo</button>
            <button type="button" data-select="all" class="thx-btn thx-btn--secondary">Select all</button>
            <button type="button" data-select="none" class="thx-btn thx-btn--secondary">Deselect all</button>
            <button type="button" data-select="invert" class="thx-btn thx-btn--secondary">Invert</button>
            <button type="button" data-select="odd" class="thx-btn thx-btn--secondary">Odd positions</button>
            <button type="button" data-select="even" class="thx-btn thx-btn--secondary">Even positions</button>
          </div>
          <form id="org-range" class="sp-actions org-inline-form">
            <label>From position <input name="from" inputmode="numeric" size="4" maxlength="3" required></label>
            <label>To position <input name="to" inputmode="numeric" size="4" maxlength="3" required></label>
            <button class="thx-btn thx-btn--secondary" type="submit">Select range</button>
            <button class="thx-btn thx-btn--secondary" type="submit" value="delete" id="org-delete-range" hidden>Delete range</button>
          </form>
          <ul id="org-grid" class="sp-grid" data-size="medium" role="list"></ul>
          <details id="org-recovery" hidden><summary id="org-recovery-title">Deleted pages</summary>
            <button type="button" data-action="restore-all" class="thx-btn thx-btn--secondary">Restore all deleted pages</button>
            <ul id="org-deleted" class="org-deleted"></ul>
          </details>
        </section>

        <section class="sp-settings org-settings" aria-labelledby="org-settings-title">
          <h2 id="org-settings-title">Organize pages</h2>
          <label for="org-mode">Active tool</label>
          <select id="org-mode"><?php foreach ($modes as $key => [, , $label]): ?>
            <option value="<?= $key ?>"<?= $key === $mode ? ' selected' : '' ?>><?= htmlspecialchars($label) ?></option>
          <?php endforeach; ?></select>
          <section data-panel="rearrange" class="org-controls" aria-label="Rearrange settings">
            <div class="sp-actions">
              <button type="button" data-action="earlier" class="thx-btn thx-btn--secondary">Move earlier</button>
              <button type="button" data-action="later" class="thx-btn thx-btn--secondary">Move later</button>
              <button type="button" data-action="first" class="thx-btn thx-btn--secondary">Move to first</button>
              <button type="button" data-action="last" class="thx-btn thx-btn--secondary">Move to last</button>
            </div>
            <form id="org-position" class="sp-actions org-inline-form">
              <label>Final starting position <input name="position" inputmode="numeric" maxlength="3" size="4" required></label>
              <button type="submit" class="thx-btn thx-btn--secondary">Move group</button>
            </form>
            <div class="sp-actions">
              <button type="button" data-action="reverse" class="thx-btn thx-btn--secondary">Reverse order</button>
              <button type="button" data-action="original" class="thx-btn thx-btn--secondary">Restore original order</button>
            </div>
          </section>
          <section data-panel="extract" class="org-controls" aria-label="Extract settings" hidden>
            <label for="org-format">Extract as</label>
            <select id="org-format"><option value="one">One PDF</option><option value="individual">One PDF per page</option></select>
          </section>
          <section data-panel="delete" class="org-controls" aria-label="Delete settings" hidden>
            <button type="button" data-action="delete-selected" class="thx-btn thx-btn--secondary">Delete selected pages</button>
            <p class="sp-note">Deleted pages can be restored during this editing session.</p>
          </section>
          <section data-panel="rotate" class="org-controls" aria-label="Rotate settings" hidden>
            <label for="org-rotate-target">Pages to rotate</label>
            <select id="org-rotate-target"><option value="selected">Selected pages</option><option value="all">All retained pages</option><option value="odd">Odd positions</option><option value="even">Even positions</option></select>
            <div class="sp-actions org-toolbar">
              <button type="button" data-rotation="-90" class="thx-btn thx-btn--secondary">Left 90°</button>
              <button type="button" data-rotation="90" class="thx-btn thx-btn--secondary">Right 90°</button>
              <button type="button" data-rotation="180" class="thx-btn thx-btn--secondary">Turn 180°</button>
              <button type="button" data-rotation="reset" class="thx-btn thx-btn--secondary">Reset rotations for target</button>
              <button type="button" data-action="reset-rotations" class="thx-btn thx-btn--secondary">Reset all rotations</button>
            </div>
          </section>
          <details class="sp-summary org-output" id="org-output-details" open><summary>Output settings and preview</summary>
            <label for="org-output-name">Output filename</label>
            <input id="org-output-name" maxlength="100" autocomplete="off" spellcheck="false">
            <dl id="org-summary"></dl>
            <p class="sp-note" id="org-order"></p>
            <button type="button" data-action="preview-plan" class="thx-btn thx-btn--secondary">Preview planned output</button>
          </details>
          <p class="sp-note" id="org-review-text" hidden>Page edits can change bookmarks, page labels, metadata and document accessibility structure. Keep the original.</p>
          <label id="org-review-label" hidden><input id="org-review" type="checkbox"> Continue with these document limitations</label>
          <div class="sp-submit org-submit">
            <span id="org-output-count" class="sp-note"></span>
            <button type="button" id="org-save" class="thx-btn thx-btn--primary">Save Rearranged PDF</button>
            <button type="button" id="org-cancel" class="thx-btn thx-btn--secondary" hidden>Cancel processing</button>
          </div>
        </section>
      </div>
    </section>

    <section id="org-results" class="sp-results" aria-labelledby="org-results-title" hidden>
      <div class="sp-result-head">
        <span class="sp-result-check" aria-hidden="true">✓</span>
        <h1 id="org-results-title" tabindex="-1">Your PDF output is ready</h1>
        <p id="org-result-meta"></p>
        <div class="sp-actions org-toolbar">
          <button type="button" data-action="continue" class="thx-btn thx-btn--secondary">Continue editing</button>
          <button type="button" data-action="another" class="thx-btn thx-btn--secondary">Start another PDF</button>
        </div>
      </div>
      <div id="org-zip" class="sp-zip" hidden></div>
      <ul id="org-files" class="sp-output-list" role="list"></ul>
    </section>
    <dialog id="org-preview" class="sp-preview" aria-labelledby="org-preview-title">
      <div class="sp-preview-head"><h2 id="org-preview-title" class="sp-filename">PDF preview</h2>
        <form method="dialog"><button class="thx-btn thx-btn--secondary" autofocus>Close preview</button></form>
      </div>
      <div class="sp-preview-tools sp-actions">
        <button type="button" id="org-prev" class="thx-btn thx-btn--secondary">Previous</button><span id="org-preview-page" aria-live="polite"></span>
        <button type="button" id="org-next" class="thx-btn thx-btn--secondary">Next</button>
        <button type="button" id="org-zoom-out" class="thx-btn thx-btn--secondary" aria-label="Zoom out">−</button>
        <button type="button" id="org-zoom-in" class="thx-btn thx-btn--secondary" aria-label="Zoom in">+</button>
        <button type="button" id="org-fit" class="thx-btn thx-btn--secondary">Fit width</button>
      </div>
      <div id="org-paper" class="sp-preview-paper"><p id="org-preview-status" role="status"></p></div>
    </dialog>
    <dialog id="org-confirm" class="sp-dialog" aria-labelledby="org-confirm-title">
      <h2 id="org-confirm-title">Confirm change</h2><p id="org-confirm-text"></p>
      <form method="dialog" class="sp-actions org-toolbar">
        <button value="cancel" class="thx-btn thx-btn--secondary" autofocus>Cancel</button>
        <button value="confirm" class="thx-btn thx-btn--primary" id="org-confirm-action">Confirm</button>
      </form>
    </dialog>
  </main>
<script type="module" async src="/nox/guide.js?v=welcome-1"></script>
</body>
</html>
