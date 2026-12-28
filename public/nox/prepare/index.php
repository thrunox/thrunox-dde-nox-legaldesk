<?php
header("Content-Security-Policy: default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self' blob:; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
$version = max(filemtime(__DIR__.'/court.js'), filemtime(__DIR__.'/rebuild.js'), filemtime(__DIR__.'/bundle.js'), filemtime(__FILE__), filemtime(__DIR__.'/editor.js'), filemtime(__DIR__.'/write.js'), filemtime(__DIR__.'/editor.css'), filemtime(__DIR__.'/../split-pdf/view.js'));
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Legal document preparation | NOX LegalDesk</title>
<link rel="stylesheet" href="/shared/fonts.css">
<link rel="stylesheet" href="/shared/tokens.css">
<link rel="stylesheet" href="../split-pdf/split.css?v=<?= $version ?>">
<link rel="stylesheet" href="editor.css?v=<?= $version ?>">
<script type="module" src="editor.js?v=<?= $version ?>"></script>
<link rel="modulepreload" href="/nox/guide.js?v=welcome-1">
<link rel="stylesheet" href="/shared/theme.css?v=1">
<script src="/shared/theme.js?v=1"></script>
<script defer src="/shared/activity.js"></script>
</head>
<body>
<header><a href="/nox/">NOX <strong>LegalDesk</strong></a><a href="/nox/tools/">← PDF tools</a></header>
<main>
<div class="top">
  <div><h1>Legal document preparation</h1><p id="filename">Number pages, link sections and organize supporting PDFs.</p></div>
  <button id="reset" hidden>Start over</button>
</div>
<nav aria-label="Preparation tools">
  <button id="pagination" aria-pressed="true">Pagination</button>
  <button id="bookmarks" aria-pressed="false">Bookmarks</button>
  <button id="index" aria-pressed="false">Auto Index</button>
  <button id="annexures" aria-pressed="false">Annexures</button>
  <button id="rebuild" aria-pressed="false">Rebuild Index</button>
  <button id="court" aria-pressed="false">Court Formatting</button>
</nav>
<div id="feedback" role="status"></div>
<section id="pick">
  <svg width="60" height="60" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M10 4h18l10 10v30H10zM28 4v11h10M24 36V21m-7 7 7-7 7 7"/></svg>
  <h2 id="intro">Add page numbers</h2>
  <p id="hint">Choose a range, starting number and position. Check the result before downloading.</p>
  <button class="primary" id="choose" disabled aria-describedby="limits">Choose PDF</button>
  <input type="file" id="file" accept=".pdf,application/pdf" hidden>
  <p id="limits">Drop one PDF here · 40 MB maximum · Up to 300 pages</p>
  <p class="muted">Processed in your browser. Use an unsigned, unencrypted PDF without forms, links or annotations. Your original stays unchanged.</p>
  <noscript>Enable JavaScript to use the editor.</noscript>
</section>
<section id="bundle" hidden>
  <fieldset id="arrange">
    <div class="top"><div><h2>Arrange sections</h2><p class="muted" id="totals"></p></div>
      <button id="more">+ Add PDFs</button>
    </div>
    <p class="muted">40 MB per file · 100 MB combined · 20 PDFs · 300 source pages</p>
    <div class="choices">
      <label class="check"><input id="include" type="checkbox" checked> Clickable index</label>
      <label class="check"><input id="dividers" type="checkbox"> Annexure dividers</label>
      <label>Annexure labels<select id="style"><option value="P-">P-1, P-2, P-3</option><option value="alpha">A, B, C</option><option value="">1, 2, 3</option></select></label>
    </div>
    <p class="muted">Edit titles or split a document into sections. With one PDF, Auto Index uses existing bookmark pages as section starts. Index ranges use PDF page positions, including divider sheets. Moving annexures updates their labels, so check references in your text.</p>
    <div id="changes" hidden>
      <div class="top"><strong id="delta" role="status"></strong><button id="revert">Restore last build</button></div>
      <p id="impact"></p>
      <ul id="removed"></ul>
    </div>
    <div id="entries"></div>
    <div class="row"><button id="back" hidden>Discard changes</button><button id="make" class="primary">Build and review PDF</button></div>
    <p id="notice" class="muted">New bundles use section titles as bookmarks. Check the outline before sharing. Original PDF metadata and custom page labels are not copied.</p>
  </fieldset>
  <button id="stop" hidden>Cancel processing</button>
</section>
<div id="editor" hidden>
  <section class="side">
    <button class="mobile" id="review">View pages ↓</button>
    <div id="checks" hidden>
      <h2>Filing review</h2>
      <p id="snapshot"></p>
      <p class="muted">General PDF checks only. Verify the rules for your court and case type separately.</p>
      <p id="progress" role="status"></p>
      <div id="results"></div>
      <details open>
        <summary>Margin guides (mm)</summary>
        <p class="muted">25 mm is an example. Enter your own margins. The dashed line is a preview only. Check for content outside it.</p>
        <div class="pair">
          <label>Left<input type="number" id="leftGuide" min="0" max="200" value="25"></label>
          <label>Right<input type="number" id="rightGuide" min="0" max="200" value="25"></label>
          <label>Top<input type="number" id="topGuide" min="0" max="200" value="25"></label>
          <label>Bottom<input type="number" id="bottomGuide" min="0" max="200" value="25"></label>
        </div>
        <label class="check"><input type="checkbox" id="guides"> Show guides on pages</label>
        <p id="guideError" role="status"></p>
      </details>
      <details open id="manual">
        <summary>Manual checklist</summary>
        <label class="check"><input type="checkbox"> Court and case filing limits</label>
        <label class="check"><input type="checkbox"> Margins, orientation and legibility</label>
        <label class="check"><input type="checkbox"> Search accuracy and page numbers</label>
        <label class="check"><input type="checkbox"> Index links and annexure order</label>
        <p class="muted">Checks reset when the PDF changes.</p>
      </details>
    </div>
    <fieldset id="controls">
      <div id="numbers">
        <label class="check"><input id="enabled" type="checkbox"> Add page numbers</label>
        <div id="options">
          <div class="pair"><label>From PDF page<input id="from" type="number" value="1" min="1"></label><label>Through page<input id="to" type="number" min="1"></label></div>
          <p class="muted">Set “From PDF page” to 2 to skip a cover. Existing numbers stay visible.</p>
          <div class="pair"><label>First number<input id="start" type="number" min="1" max="99999" value="1"></label><label>Size (pt)<input id="size" type="number" min="8" max="32" value="12"></label></div>
          <label>Number style<select id="format"><option value="n">1, 2, 3</option><option value="page">Page 1</option><option value="total">Page 1 of 10</option></select></label>
          <label>Position<select id="position"><option>Bottom right</option><option>Bottom center</option><option>Bottom left</option><option>Top right</option><option>Top center</option><option>Top left</option></select></label>
          <details><summary>Font and spacing</summary>
          <label>Font<select id="font"><option>Helvetica</option><option>Times-Roman</option><option>Courier</option></select></label>
          <label>Edge margin (mm)<input type="number" id="margin" value="10" min="2" max="50"></label></details>
        </div>
      </div>
      <div id="outline" hidden>
        <h2>Bookmarks</h2>
        <p class="muted">Scroll to a page and add its title. Select a bookmark to edit it. Subsections belong to the section above them.</p>
        <p id="locked" hidden>This outline contains unsupported destinations or nesting. It will be kept unchanged.</p>
        <div id="markForm">
          <label>Section title<input id="name" placeholder="e.g. Supporting affidavit" maxlength="200"></label>
          <div class="pair"><label>PDF page<input type="number" min="1" id="target" value="1"></label><label>Level<select id="level"><option value="0">Section</option><option value="1">Subsection</option></select></label></div>
          <div class="row"><button id="add">Add bookmark</button><button id="cancelEdit" hidden>Cancel</button></div>
          <div id="marks"></div>
          <p class="muted" id="warning" hidden>Editing replaces the original bookmark destinations with page links. Custom zoom and styling will reset.</p>
        </div>
      </div>
    </fieldset>
    <div class="actions">
      <p id="summary"></p>
      <button id="build" class="primary">Prepare PDF</button>
      <a class="primary" id="download" hidden>Download PDF</a>
      <div class="row" id="handoff" hidden><button data-flow="stamp">eStamp</button><button data-flow="sign">eSign</button><button data-flow="both">Both</button></div>
      <button id="cancel" hidden>Cancel processing</button>
    </div>
  </section>
  <section class="viewer">
    <button class="mobile" id="settings">↑ Back to settings</button>
    <div class="toolbar"><button id="pages" aria-controls="rail" aria-expanded="true">Pages</button><strong id="count"></strong><button id="minus" aria-label="Zoom out">−</button><button id="fit">Fit width</button><button id="plus" aria-label="Zoom in">+</button></div>
    <div class="sp-reader"><nav class="sp-rail" id="rail" aria-label="Page thumbnails"></nav><div tabindex="0" role="region" aria-label="PDF pages" class="sp-preview-paper" id="paper"></div></div>
  </section>
</div>
</main>
<script type="module" async src="/nox/guide.js?v=welcome-1"></script>
</body></html>
