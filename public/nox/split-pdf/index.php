<?php
declare(strict_types=1);

header("Content-Security-Policy: default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self' blob:; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'");
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
$canonical = 'https://thrunoxsystems.in/nox/split-pdf/';
$asset = static fn(string $file): string => $file . '?v=' . filemtime(__DIR__ . '/' . $file);
$methods = [
    'visual' => ['Visual split', 'Place cuts between pages in the thumbnail grid.'],
    'custom-ranges' => ['Custom page ranges', 'Build separate files from ranges you set.'],
    'fixed-count' => ['Fixed page count', 'Split into equal-sized parts and keep the last remainder.'],
    'extract' => ['Extract selected pages', 'Choose individual pages and save them together or separately.'],
    'every-page' => ['Every page', 'Create a separate PDF for each page.'],
    'odd-even' => ['Odd and even pages', 'Extract either set, or put each set in its own file.'],
];
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Split PDF Online Without Uploading | NOX LegalDesk</title>
  <meta name="description" content="Separate a PDF by visual cuts, page ranges, fixed count or selected pages. Preview actual pages and download PDFs or a ZIP directly from your browser.">
  <link rel="canonical" href="<?= $canonical ?>">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Split PDF | NOX LegalDesk">
  <meta property="og:description" content="Separate pages or extract exactly what you need with a private, browser-based PDF splitter.">
  <meta property="og:url" content="<?= $canonical ?>">
  <meta property="og:site_name" content="Thrunox Systems LLP">
  <meta property="og:image" content="https://thrunoxsystems.in/logo.png">
  <link rel="icon" href="/logo.png">
  <link rel="stylesheet" href="/shared/fonts.css">
  <link rel="stylesheet" href="/shared/tokens.css">
  <link rel="stylesheet" href="/shared/nox-brand.css">
  <link rel="stylesheet" href="/shared/shell.css">
  <link rel="stylesheet" href="<?= $asset('split.css') ?>">
  <script type="module" src="<?= $asset('split.js') ?>&amp;preview=<?= filemtime(__DIR__ . '/view.js') ?>"></script>
<link rel="modulepreload" href="/nox/guide.js?v=quiet-ui1">
<link rel="stylesheet" href="/nox/ui-polish.css?v=1">
<link rel="stylesheet" href="/shared/theme.css?v=1">
<script src="/shared/theme.js?v=1"></script>
<script defer src="/shared/activity.js"></script>
</head>
<body class="sp-body">
  <a class="sp-skip" href="#sp-main">Skip to Split PDF</a>
  <?php require __DIR__ . '/../../e-stamp/header.php'; ?>
  <main class="sp-main" id="sp-main" data-state="empty">
    <nav class="sp-crumbs" aria-label="Breadcrumb">
      <a href="/nox/">NOX LegalDesk</a><span aria-hidden="true">/</span>
      <a href="/nox/tools/">PDF Tools</a><span aria-hidden="true">/</span>
      <span aria-current="page">Split PDF</span>
    </nav>
    <p id="sp-error" class="sp-message sp-error" role="alert" tabindex="-1"></p>
    <p id="sp-status" class="sp-message sp-status" role="status"></p>

    <section id="sp-landing" aria-labelledby="sp-title">
      <div class="sp-intro">
        <p class="sp-label">NOX LegalDesk · PDF Toolkit</p>
        <h1 id="sp-title">Split PDF</h1>
        <h2>Separate pages. Extract what matters.</h2>
        <p>Split a PDF into separate documents or extract the pages you need.</p>
      </div>

      <div class="sp-drop" id="sp-drop">
        <div class="sp-drop-icon" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h11l6 6v19H8zM19 3v7h6M16 22v-8m-3 3 3-3 3 3"/></svg>
        </div>
        <h3>Drop a PDF here</h3>
        <button type="button" id="sp-pick" aria-describedby="sp-limits" class="thx-btn thx-btn--primary" disabled>Select PDF file</button>
        <p id="sp-limits">One PDF · Up to 40 MB · 300 pages maximum</p>
      </div>
      <p class="sp-privacy" id="sp-local-claim" hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5l-8-3Z"/><path d="m8 12 3 3 5-6"/></svg>
        Your files stay on your device. No document uploads required.
      </p>
      <noscript><p class="sp-message sp-error">Enable JavaScript to process PDFs on this device.</p></noscript>

      <div class="sp-information">
        <section aria-labelledby="sp-how"><h2 id="sp-how">How to split a PDF</h2>
          <ol><li>Select one PDF.</li><li>Choose a splitting method and review the planned pages.</li><li>Split your PDF and download the files you need.</li></ol>
        </section>
        <section aria-labelledby="sp-methods"><h2 id="sp-methods">Available splitting methods</h2>
          <dl class="sp-methods"><?php foreach ($methods as [$label, $description]): ?>
            <div><dt><?= htmlspecialchars($label) ?></dt><dd><?= htmlspecialchars($description) ?></dd></div>
          <?php endforeach; ?></dl>
        </section>
        <section aria-labelledby="sp-uses"><h2 id="sp-uses">Separate documents for professional use</h2>
          <p>Separate annexures from an agreement, extract the pages of a filing you need to share, or divide a scanned bundle into individual documents. Check each output against the original before relying on it.</p>
        </section>
        <section aria-labelledby="sp-privacy-title"><h2 id="sp-privacy-title">Document privacy</h2>
          <p>The splitter uses your browser to read, preview and create copies. It does not require an account and does not transmit the PDF or save it to browser storage. You choose when to download the results.</p>
        </section>
        <section aria-labelledby="sp-faq"><h2 id="sp-faq">Frequently asked questions</h2>
          <details><summary>Can I split a signed or protected PDF?</summary><p>The workspace blocks signed, certified, encrypted and restricted PDFs. Keep the original and use an authorized unsigned and unencrypted copy.</p></details>
          <details><summary>What page numbers does the splitter use?</summary><p>Page numbering starts at the first physical page. Numbering printed on a page or shown in a document’s bookmarks may differ.</p></details>
          <details><summary>Can I recover skipped pages from the original?</summary><p>Yes. The splitter creates new files and leaves your source PDF unchanged. Extracting pages is not a redaction or sanitization method.</p></details>
        </section>
        <section aria-labelledby="sp-related"><h2 id="sp-related">Related NOX tools</h2><p><a href="/nox/#tool-merge">Merge PDFs on your device</a> · <a href="/nox/tools/">Explore the PDF Toolkit</a></p></section>
      </div>
    </section>

    <section id="sp-workspace" aria-labelledby="sp-workspace-title" hidden>
      <div class="sp-source">
        <div>
          <h1 id="sp-workspace-title" tabindex="-1">Split PDF</h1>
          <strong id="sp-source-name" class="sp-filename"></strong>
          <span id="sp-source-meta"></span>
        </div>
        <div class="sp-actions">
          <button type="button" class="thx-btn thx-btn--secondary" id="sp-source-preview" data-lock>Preview PDF</button>
          <button type="button" class="thx-btn thx-btn--secondary" id="sp-replace" data-lock>Replace PDF</button>
          <button type="button" class="thx-btn thx-btn--ghost" id="sp-clear" data-lock>Clear workspace</button>
        </div>
      </div>

      <div class="sp-layout">
        <section class="sp-settings" aria-labelledby="sp-settings-title">
          <h2 id="sp-settings-title">Split settings</h2>
          <fieldset id="sp-fields">
            <label for="sp-mode">Splitting method</label>
            <select id="sp-mode">
              <?php foreach ($methods as $id => [$label]): ?><option value="<?= $id ?>"><?= htmlspecialchars($label) ?></option><?php endforeach; ?>
            </select>
            <details id="sp-mode-settings" open>
              <summary>Method settings</summary>
              <p id="sp-mode-help"></p>
              <div data-settings="custom-ranges" hidden>
                <div id="sp-ranges"></div>
                <button type="button" class="thx-btn thx-btn--secondary" id="sp-add-range">Add range</button>
              </div>
              <div data-settings="fixed-count" hidden>
                <label for="sp-fixed">Pages per output file</label>
                <input type="text" id="sp-fixed" inputmode="numeric" maxlength="15" value="5">
                <p id="sp-remainder" class="sp-note"></p>
              </div>
              <div data-settings="extract" hidden>
                <label for="sp-extract-format">Selected pages</label>
                <select id="sp-extract-format"><option value="combined">Combine into one PDF</option><option value="individual">Save each page separately</option></select>
              </div>
              <div data-settings="odd-even" hidden>
                <label for="sp-parity">Physical page positions</label>
                <select id="sp-parity"><option value="both">Separate odds and evens</option><option value="odd">Extract odd pages</option><option value="even">Extract even pages</option></select>
              </div>
            </details>
            <details id="sp-naming">
              <summary>Output filenames</summary>
              <label for="sp-prefix">Filename prefix</label>
              <input id="sp-prefix" maxlength="140" placeholder="Original filename">
              <label for="sp-naming-format">Naming style</label>
              <select id="sp-naming-format"><option value="sequence">Sequential numbering</option><option value="pages">Source page numbers</option></select>
            </details>
            <div class="sp-review sp-warn" id="sp-review" hidden>
              <p id="sp-review-note"></p><label><input type="checkbox" id="sp-review-consent"> Continue with these document limitations</label>
            </div>
            <div class="sp-review sp-warn" id="sp-overlap" hidden>
              <p id="sp-overlap-note">Overlapping ranges repeat source pages across output files.</p>
              <label><input type="checkbox" id="sp-overlap-consent"> Allow duplicated pages across files</label>
            </div>
          </fieldset>

          <div class="sp-summary">
            <h3>Output preview</h3>
            <dl><div><dt>PDF files</dt><dd id="sp-count">0</dd></div><div><dt>Included pages</dt><dd id="sp-included">0</dd></div><div><dt>Excluded pages</dt><dd id="sp-excluded">0</dd></div></dl>
            <p id="sp-omitted" class="sp-note"></p>
            <p id="sp-plan-note" class="sp-note"></p>
          </div>
          <div id="sp-processing" class="sp-processing" hidden>
            <p id="sp-progress-text" role="status">Preparing your document…</p>
            <progress id="sp-progress" aria-label="Split progress"></progress>
            <button type="button" class="thx-btn thx-btn--secondary" id="sp-cancel">Cancel processing</button>
          </div>
          <div id="sp-submit-bar" class="sp-submit">
            <span id="sp-submit-count">0 PDF files</span>
            <button type="button" class="thx-btn thx-btn--primary" id="sp-split" disabled>Split PDF</button>
          </div>
          <details id="sp-output-details" class="sp-summary sp-planned" hidden><summary>View planned files</summary><ol id="sp-output-plan" role="list"></ol></details>
        </section>
        <div class="sp-pages" aria-labelledby="sp-pages-title">
          <div class="sp-page-heading">
            <div><h2 id="sp-pages-title">Document pages</h2><p id="sp-page-help"></p></div>
            <div class="sp-actions sp-page-actions">
              <label>Thumbnail size <select id="sp-size"><option value="small">Small</option><option value="medium" selected>Medium</option><option value="large">Large</option></select></label>
              <form id="sp-jump"><label for="sp-jump-value">Jump to page</label><div><input id="sp-jump-value" type="text" inputmode="numeric" maxlength="3" required><button type="submit" class="thx-btn thx-btn--secondary">Go</button></div></form>
            </div>
          </div>
          <div id="sp-page-edit" class="sp-page-edit">
            <div id="sp-visual-actions" class="sp-actions">
              <button type="button" id="sp-undo" class="thx-btn thx-btn--secondary" data-lock>Undo</button>
              <button type="button" id="sp-redo" class="thx-btn thx-btn--secondary" data-lock>Redo</button>
            </div>
            <div id="sp-extract-actions" class="sp-actions" hidden>
              <button type="button" class="thx-btn thx-btn--secondary" data-pick-pages="all" data-lock>Select all</button>
              <button type="button" class="thx-btn thx-btn--secondary" data-pick-pages="none" data-lock>Deselect all</button>
              <button type="button" class="thx-btn thx-btn--secondary" data-pick-pages="invert" data-lock>Invert</button>
              <button type="button" class="thx-btn thx-btn--secondary" data-pick-pages="odd" data-lock>Odd pages</button>
              <button type="button" class="thx-btn thx-btn--secondary" data-pick-pages="even" data-lock>Even pages</button>
              <button type="button" class="thx-btn thx-btn--secondary" id="sp-select-range" data-lock>Select range</button>
            </div>
            <button type="button" class="thx-btn thx-btn--ghost" id="sp-reset" data-lock>Reset selections</button>
          </div>
          <p id="sp-page-status" class="thx-sr-only" role="status"></p>
          <ol id="sp-grid" role="list" class="sp-grid" data-size="medium"></ol>
        </div>
      </div>
    </section>

    <section id="sp-results" class="sp-results" aria-labelledby="sp-results-title" hidden>
      <div class="sp-result-head">
        <p class="sp-result-check" aria-hidden="true">✓</p>
        <h1 id="sp-results-title" tabindex="-1">Your PDF has been split.</h1>
        <p id="sp-result-source" class="sp-filename"></p>
        <p id="sp-result-summary"></p>
        <div class="sp-actions">
          <button type="button" class="thx-btn thx-btn--secondary" id="sp-modify">Modify Split Settings</button>
          <button type="button" class="thx-btn thx-btn--secondary" id="sp-another">Split Another PDF</button>
        </div>
      </div>
      <div class="sp-zip" id="sp-zip" hidden>
        <label for="sp-zip-name">ZIP filename</label>
        <input id="sp-zip-name" maxlength="140" autocomplete="off">
        <button type="button" class="thx-btn thx-btn--primary" id="sp-build-zip">Prepare ZIP</button>
        <button type="button" class="thx-btn thx-btn--secondary" id="sp-cancel-zip" hidden>Cancel ZIP</button>
        <a class="thx-btn thx-btn--primary" id="sp-download-zip" hidden>Download All as ZIP</a>
        <p id="sp-zip-status" role="status"></p>
      </div>
      <ol id="sp-output-list" role="list" class="sp-output-list"></ol>
      <p><a href="/nox/#tool-merge">Merge PDF</a> · <a href="/nox/tools/">Explore PDF tools</a></p>
    </section>

    <input id="sp-file" type="file" accept=".pdf,application/pdf" hidden>
    <dialog id="sp-preview" class="sp-preview" aria-labelledby="sp-preview-title">
      <div class="sp-preview-head">
        <h2 id="sp-preview-title" class="sp-filename">PDF preview</h2>
        <form method="dialog"><button class="thx-btn thx-btn--secondary" autofocus>Close preview</button></form>
      </div>
      <div class="sp-preview-tools sp-actions">
        <button type="button" class="thx-btn thx-btn--secondary" id="sp-prev">Previous</button>
        <span id="sp-preview-page" aria-live="polite"></span>
        <button type="button" class="thx-btn thx-btn--secondary" id="sp-next">Next</button>
        <button type="button" class="thx-btn thx-btn--secondary" id="sp-zoom-out" aria-label="Zoom out">−</button>
        <button type="button" class="thx-btn thx-btn--secondary" id="sp-zoom-in" aria-label="Zoom in">+</button>
        <button type="button" class="thx-btn thx-btn--secondary" id="sp-fit">Fit width</button>
      </div>
      <div class="sp-preview-paper" id="sp-preview-paper"><p id="sp-preview-status" role="status"></p></div>
    </dialog>

    <dialog id="sp-confirm" class="sp-dialog" aria-labelledby="sp-confirm-title">
      <h2 id="sp-confirm-title"></h2><p id="sp-confirm-note"></p>
      <form method="dialog" class="sp-actions">
        <button value="cancel" class="thx-btn thx-btn--secondary" autofocus>Cancel</button>
        <button value="confirm" id="sp-confirm-action" class="thx-btn thx-btn--primary">Confirm</button>
      </form>
    </dialog>

    <dialog id="sp-range-dialog" class="sp-dialog" aria-labelledby="sp-range-title">
      <h2 id="sp-range-title">Select a page range</h2>
      <form id="sp-range-form">
        <div class="sp-range-fields"><label>From <input name="from" inputmode="numeric" maxlength="3" required autofocus></label><label>To <input name="to" inputmode="numeric" maxlength="3" required></label></div>
        <p id="sp-range-error" role="alert"></p>
        <div class="sp-actions"><button type="button" class="thx-btn thx-btn--secondary" id="sp-range-cancel">Cancel</button><button type="submit" class="thx-btn thx-btn--primary">Add to selection</button></div>
      </form>
    </dialog>
    <dialog id="sp-rename-dialog" class="sp-dialog" aria-labelledby="sp-rename-title">
      <h2 id="sp-rename-title">Name this output</h2>
      <form id="sp-rename-form">
        <label>PDF filename <input name="filename" maxlength="140" autofocus></label>
        <div class="sp-actions"><button type="button" class="thx-btn thx-btn--secondary" id="sp-rename-cancel">Cancel</button><button type="submit" class="thx-btn thx-btn--primary">Save filename</button></div>
      </form>
    </dialog>
  </main>
<script type="module" async src="/nox/guide.js?v=quiet-ui1"></script>
</body>
</html>
