<?php
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; font-src 'self'; worker-src 'self' blob:; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
$asset = static fn(string $path): string => $path . '?v=' . filemtime(__DIR__ . '/../../' . $path);
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Execute · Stamp &amp; sign | Thrunox NOX LegalDesk</title>
  <link rel="icon" href="/logo.png">
  <link rel="stylesheet" href="<?= $asset('/shared/fonts.css') ?>">
  <link rel="stylesheet" href="<?= $asset('/shared/tokens.css') ?>">
  <link rel="stylesheet" href="<?= $asset('/shared/nox-brand.css') ?>">
  <link rel="stylesheet" href="<?= $asset('/nox/demo/workspace.css') ?>">
  <link rel="stylesheet" href="<?= $asset('/nox/legaldesk.css') ?>">
  <link rel="stylesheet" href="<?= $asset('/nox/demo/execution.css') ?>">
  <link rel="stylesheet" href="<?= $asset('/nox/demo/placement.css') ?>">
  <link rel="modulepreload" href="./model.js">
  <link rel="modulepreload" href="./dom.js">
  <link rel="modulepreload" href="./assistant.js">
  <link rel="modulepreload" href="./draft.js">
  <link rel="modulepreload" href="../handoff.js">
  <link rel="modulepreload" href="../pdf-limits.js">
  <link rel="stylesheet" href="<?= $asset('/nox/demo/execute-shell.css') ?>">
  <script type="module" src="<?= $asset('/nox/guide.js') ?>"></script>
  <script type="module" src="<?= $asset('/nox/demo/workspace.js') ?>&amp;signing=<?= max(filemtime(__DIR__.'/preview-pdf.js'),filemtime(__DIR__.'/output-guide.js'),filemtime(__DIR__.'/draft.js'),filemtime(__DIR__.'/sandbox.js'),filemtime(__DIR__.'/stamp.js'),filemtime(__DIR__.'/signing.js'),filemtime(__DIR__.'/routing.js'),filemtime(__DIR__.'/reader.js'),filemtime(__DIR__.'/placement.js'),filemtime(__DIR__.'/fields.js'),filemtime(__DIR__.'/journey.js')) ?>"></script>
<link rel="stylesheet" href="/nox/ui-polish.css?v=1">
<link rel="stylesheet" href="/shared/theme.css?v=1">
<script src="/shared/theme.js?v=1"></script>
<script defer src="/shared/activity.js"></script>
</head>
<body>
<header class="exec-bar">
 <div class="exec-inner">
  <a class="exec-brand" href="/nox/#home"><span><img src="/1000081988-removebg-preview.png" alt="">Thrunox Systems</span><strong>NOX <b>LegalDesk</b><small>By Thrunox</small></strong></a>
  <nav aria-label="NOX navigation">
    <a href="/nox/#home"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/></svg>Home</a>
    <a href="/nox/tools/"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h7l2 3h9v12H3z"/></svg>PDF Tools</a>
    <a href="/nox/templates/"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/></svg>Templates</a>
    <a href="/nox/demo/?mode=upload" aria-current="page"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M10 4H4v16h16v-6M8 15l1-4L18 2l4 4-9 9-5 1z"/></svg>Execute</a>
    <a href="/nox/#manage"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>My Docs</a>
    <a href="/e-stamp/drafts/"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>Account</a>
  </nav>
  <a class="exec-account" href="/e-stamp/drafts/">Account</a>
 </div>
</header>
<main id="workspace">
  <div class="notice"><span class="tag">Test workspace</span><span>Use fictional data and sample PDFs only. Do not enter real customer information.</span><button type="button" id="reset" class="text-button">Reset demo</button></div>
  <p id="boot" role="status">Opening your document workspace…</p>
  <div class="saved-bar" id="saved-bar" hidden>
    <span id="saved-label"></span><button class="btn" id="resume">Resume draft</button><button id="forget" class="text-button">Delete</button>
  </div>
  <section id="entry" class="entry" aria-labelledby="entry-title" hidden>
    <h1 id="entry-title" tabindex="-1">Prepare a document</h1>
    <p>Start with a PDF or build an agreement to preview stamping, signing or both.</p>
    <div class="entry-options">
      <button type="button" class="entry-option" data-start="upload"><b>Upload an existing document</b><span>Review a PDF from your device or try a sample.</span></button>
      <button type="button" class="entry-option" data-start="create"><b>Create a new document</b><span>Choose a template, enter the terms, and preview your agreement.</span></button>
    </div>
  </section>

  <section id="templates" class="entry" aria-labelledby="templates-title" hidden>
    <button id="library-back" type="button" class="text-button">← Start options</button>
    <h1 id="templates-title" tabindex="-1">Agreement templates</h1>
    <p>Use a sample structure to prepare your document. All template text is illustrative and has not been legally reviewed.</p>
    <div id="template-grid" class="template-grid"></div>
  </section>

  <section id="editor" aria-labelledby="editor-title" hidden>
    <div id="ld-steps" hidden><nav aria-label="Document workflow" class="journey">
      <b aria-current="step">1 &nbsp; Document</b><span>2 &nbsp; Details</span><span>3 &nbsp; Review</span><span>4 &nbsp; Result</span>
    </nav></div>
    <div class="workspace-heading">
      <div><h1 id="editor-title" tabindex="-1">Service Agreement</h1><p id="doc-status" role="status">Draft in this tab</p></div>
      <div class="actions"><button id="exec-help" class="btn" type="button" hidden>✦ Guide me</button><a id="use-template" class="btn" href="?mode=create">Use a template</a><button id="save-local" class="btn" type="button">Save draft</button><button id="download-draft" class="btn" type="button">Download draft</button><button id="review" disabled class="btn primary" type="button">Choose execution</button></div>
    </div>
    <nav class="mobile-tabs" aria-label="Workspace views">
      <button type="button" data-pane="details" aria-pressed="true">Details</button>
      <button type="button" data-pane="preview" aria-pressed="false">Preview</button>
      <button type="button" data-pane="assistant" aria-pressed="false">Clauses</button>
    </nav>
    <div id="editor-grid" class="editor-grid" data-pane="details">
      <section class="panel details" aria-label="Document details">
        <div id="create-controls">
          <div class="panel-heading"><b>Agreement details</b><span id="required-progress"></span></div>
          <div class="panel-padding"><button id="load-sample" type="button" class="btn">Load sample agreement</button></div>
          <div id="form-sections"></div>
        </div>
        <div id="upload-controls" hidden>
          <div class="panel-heading"><b>Your PDF</b><span id="quick-meta">PDF only</span></div>
          <div class="panel-padding">
            <div id="dropzone" class="dropzone">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M4 15v5h16v-5"/></svg><b>Drop a PDF here</b><span id="upload-limits"></span>
              <label for="pick-file" class="sr">Choose PDF</label><input id="pick-file" type="file" accept=".pdf,application/pdf" hidden>
              <button id="browse-file" class="btn primary" type="button">Choose PDF</button>
            </div>
            <button id="sample-file" class="btn" type="button">Use a sample PDF</button>
            <button id="resume-sign" class="text-button" type="button">Resume sandbox signing</button>
            <p id="upload-status" role="status"></p>
            <div id="uploaded-file" hidden>
              <button id="remove-file" class="btn" type="button">Remove PDF</button>
            </div>

            <label class="field-row" id="rename" hidden><span>Document name</span><input maxlength="120" id="document-name" autocomplete="off" required></label>
          </div>
        </div>
        <p id="validation" class="panel-padding validation" role="status" hidden></p>
      </section>

      <section class="panel details ld-summary" hidden id="ld-summary" aria-label="Document properties">
            <details><summary class="panel-heading">File information</summary>
            <dl class="ld-data">
              <div><dt>File name</dt><dd id="upload-name">—</dd></div>
              <div><dt>File size</dt><dd id="upload-meta">—</dd></div>
              <div><dt>Pages</dt><dd id="ld-pages">—</dd></div>
              <div><dt>Signature markers</dt><dd id="ld-signature">—</dd></div>
              <div><dt>Encryption</dt><dd id="ld-encryption">—</dd></div>
              <div><dt>SHA-256</dt><dd id="ld-hash">—</dd></div>
            </dl></details>
      </section>

      <section class="panel preview" aria-label="Document preview">
        <div class="panel-heading"><b>Document preview</b><span id="ld-paper-size">A4 for generated agreements</span></div>
        <div id="reader-slot">
          <p id="preview-empty">Choose a PDF to review its pages here.</p>
          <div id="reader" hidden>
            <div class="preview-bar">
              <button class="btn" id="toggle-pages" aria-controls="thumbs">Pages</button>
              <strong id="page-indicator"></strong>
              <div class="magnify"><button class="btn" id="zoom-out" aria-label="Zoom out">−</button><span id="zoom-level">100%</span><button class="btn" id="zoom-in" aria-label="Zoom in">+</button></div>
              <button id="fit" class="btn">Fit width</button><button id="fullscreen" class="btn">Fullscreen</button>
            </div>
            <div class="sheets"><nav id="thumbs" aria-label="Page thumbnails"></nav><div id="page-view" role="region" aria-label="Document pages" tabindex="0"></div></div>
          </div>
        </div>
        <details id="transcript" class="transcript"><summary>Read agreement text</summary><div id="agreement-text"></div></details>
      </section>

      <section class="panel assistant" aria-label="Agreement help">
        <div class="panel-heading"><b>Agreement help</b><span class="tag">Demo mode</span><button id="assistant-toggle" class="text-button" type="button" aria-expanded="true" aria-controls="assistant-body">Collapse</button></div>
        <div id="assistant-body" class="assistant-body">
          <div id="chat" class="chat" role="log" aria-label="Assistant conversation"></div>
          <div id="prompts" class="prompts" aria-label="Suggested questions"></div>
          <button id="reset-chat" class="text-button" type="button">Reset suggestions</button>
        </div>
      </section>
    </div>
    <button type="button" class="btn primary" id="mobile-continue" hidden>Choose execution ↓</button>
    <section id="ld-execution" hidden aria-labelledby="ld-choose">
      <h2 id="ld-choose">Choose how to proceed</h2>
      <div class="ld-options" role="group" aria-labelledby="ld-choose">
        <button type="button" class="ld-action" id="ld-stamp" disabled><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v-2a2 2 0 0 1 2-2h4l-1-5a3 3 0 0 1 6 0l-1 5h4a2 2 0 0 1 2 2v2zm1 4h14"/></svg><span>eStamp only<small>View test stock or make a local preview. No stamp is issued.</small></span></button>
        <button type="button" class="ld-action" id="ld-sign" disabled><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H4v16h16v-6M8 15l1-4L18 2l4 4-9 9-5 1z"/></svg><span>eSign only<small>One signer identified by email. Sign with Virtual Sign in the sandbox.</small></span></button>
        <button type="button" class="ld-action" id="ld-both" disabled><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v17M8 20h8M3 7h18M6 7l-3 7h6zm12 0-3 7h6z"/></svg><span>eStamp + eSign<small>Existing matching stamp series, unused stock and one email signer</small></span></button>
      </div>
      <button class="btn primary" type="button" id="continue-flow" disabled>Continue →</button>
      <p role="status" id="ld-hint">Choose a PDF to preview stamping, signing or both.</p>
    </section>
  </section>

  <section id="workflow" class="workflow" aria-labelledby="workflow-title" hidden>
    <button id="back-editor" class="text-button" type="button">← Back to document</button>
    <h1 id="workflow-title" tabindex="-1">Simulated E-Stamp workflow</h1>
    <p id="workflow-document"></p>
    <ol id="workflow-steps" aria-label="Execution progress"></ol>
    <div class="workflow-card" id="workflow-card"></div>
    <p class="warning">Your PDF stays in this browser until you confirm a sandbox send. Stock checks do not upload it. Use fictional data only.</p>
  </section>
</main>

<dialog id="template-dialog" aria-labelledby="template-preview-title">
  <div class="dialog-heading"><h2 id="template-preview-title">Template preview</h2><button class="btn icon" data-close="template-dialog" type="button" aria-label="Close template preview">×</button></div>
  <div id="template-preview"></div>
  <button id="template-preview-create" class="btn primary" type="button">Create document</button>
</dialog>
<dialog id="fullscreen-dialog" aria-labelledby="full-title">
  <div class="dialog-heading"><h2 id="full-title">Document preview</h2><button class="btn icon" data-close="fullscreen-dialog" type="button" aria-label="Close fullscreen preview">×</button></div>

</dialog>
<dialog id="reset-dialog" aria-labelledby="reset-title">
  <h2 id="reset-title">Reset this demo?</h2><p>This clears the current tab. A saved device draft remains until you delete it.</p>
  <div class="actions"><button type="button" data-close="reset-dialog" class="btn">Keep working</button><button type="button" id="confirm-reset" class="btn primary">Reset demo</button></div>
</dialog>
<noscript><p class="warning">Enable JavaScript to use the document demo.</p></noscript>

</body>
</html>
