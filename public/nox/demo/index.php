<?php
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; font-src 'self'; worker-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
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
  <title>Document workspace demo | Thrunox NOX LegalDesk</title>
  <link rel="icon" href="/logo.png">
  <link rel="stylesheet" href="<?= $asset('/shared/fonts.css') ?>">
  <link rel="stylesheet" href="<?= $asset('/shared/tokens.css') ?>">
  <link rel="stylesheet" href="<?= $asset('/shared/nox-brand.css') ?>">
  <link rel="stylesheet" href="<?= $asset('/nox/demo/workspace.css') ?>">
  <link rel="stylesheet" href="<?= $asset('/nox/legaldesk.css') ?>">
  <script type="module" src="<?= $asset('/nox/demo/workspace.js') ?>"></script>
</head>
<body>
<header class="topbar">
  <a class="brand" href="/nox/"><span class="brand-mark"><img src="/1000081988-removebg-preview.png" alt=""></span><span>NOX <b>LegalDesk</b><small>Thrunox Systems LLP</small></span></a>
  <a class="back-link" href="/nox/">← Back to NOX</a>
  <button type="button" id="reset" class="btn subtle">Reset demo</button>
</header>
<main id="workspace">
  <div class="notice"><span class="tag">Internal demo</span><span>Use fictional data and sample PDFs only. Do not enter real customer information.</span></div>
  <section id="entry" class="entry" aria-labelledby="entry-title" hidden>
    <h1 id="entry-title" tabindex="-1">Prepare a document</h1>
    <p>Start with a PDF or build an agreement for the simulated E-Stamp workflow.</p>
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
    <div id="ld-steps" hidden><nav class="ld-nav" aria-label="Document workflow">
        <a href="/nox/#nox-tools">01. Prepare</a>
        <a href="/nox/demo/?mode=upload" aria-current="step">02. Execute</a>
        <a href="/nox/#manage">03. Manage</a>
      </nav></div>
    <div class="workspace-heading">
      <div><h1 id="editor-title" tabindex="-1">Service Agreement</h1><p id="doc-status" role="status">Draft in this tab</p></div>
      <div class="actions"><button id="download-draft" class="btn" type="button">Download draft</button><button id="review" disabled class="btn primary" type="button">Review &amp; stamp</button></div>
    </div>
    <nav class="mobile-tabs" aria-label="Workspace views">
      <button type="button" data-pane="details" aria-pressed="true">Details</button>
      <button type="button" data-pane="preview" aria-pressed="false">Preview</button>
      <button type="button" data-pane="assistant" aria-pressed="false">Assistant</button>
    </nav>
    <div id="editor-grid" class="editor-grid" data-pane="details">
      <section class="panel details" aria-label="Document details">
        <div id="create-controls">
          <div class="panel-heading"><b>Agreement details</b><span id="required-progress"></span></div>
          <div class="panel-padding"><button id="load-sample" type="button" class="btn">Load sample agreement</button></div>
          <div id="form-sections"></div>
        </div>
        <div id="upload-controls" hidden>
          <div class="panel-heading"><b>Document upload</b><span>PDF only</span></div>
          <div class="panel-padding">
            <div id="dropzone" class="dropzone">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M4 15v5h16v-5"/></svg><b>Select a PDF or drop it here</b><span id="upload-limits"></span>
              <label for="pick-file" class="sr">Choose PDF</label><input id="pick-file" type="file" accept=".pdf,application/pdf" hidden>
              <button id="browse-file" class="btn primary" type="button">Browse files</button>
            </div>
            <button id="sample-file" class="btn" type="button">Use a sample PDF</button>
            <p id="upload-status" role="status"></p>
            <div id="uploaded-file" hidden>
              <button id="remove-file" class="btn" type="button">Remove PDF</button>
            </div>

          </div>
        </div>
        <p id="validation" class="panel-padding validation" role="status" hidden></p>
      </section>

      <section class="panel details ld-summary" hidden id="ld-summary" aria-label="Document properties">
            <h2 class="panel-heading">Document properties</h2>
            <dl class="ld-data">
              <div><dt>File name</dt><dd id="upload-name">—</dd></div>
              <div><dt>File size</dt><dd id="upload-meta">—</dd></div>
              <div><dt>Pages</dt><dd id="ld-pages">—</dd></div>
              <div><dt>Signature markers</dt><dd id="ld-signature">—</dd></div>
              <div><dt>Encryption</dt><dd id="ld-encryption">—</dd></div>
              <div><dt>SHA-256</dt><dd id="ld-hash">—</dd></div>
            </dl>
      </section>

      <section class="panel preview" aria-label="Document preview">
        <div class="panel-heading"><b>Document preview</b><span id="ld-paper-size">A4 for generated agreements</span></div>
        <div class="preview-bar">
          <div class="actions"><button id="prev-page" type="button" class="btn icon" aria-label="Previous page">‹</button><span id="page-indicator">No PDF loaded</span><button id="next-page" type="button" class="btn icon" aria-label="Next page">›</button></div>
          <div class="actions"><button id="zoom-out" type="button" class="btn icon" aria-label="Zoom out">−</button><button id="zoom-in" type="button" class="btn icon" aria-label="Zoom in">+</button><button id="fit" type="button" class="btn">Fit width</button><button id="fullscreen" type="button" class="btn">Fullscreen</button></div>
        </div>
        <div id="page-scroll" class="page-scroll"><p id="preview-empty">Choose a PDF or use the fictional sample to see its pages.</p><div id="page-view" class="page-view"></div></div>
        <details id="transcript" class="transcript"><summary>Read agreement text</summary><div id="agreement-text"></div></details>
      </section>

      <section class="panel assistant" aria-label="NOX Assistant">
        <div class="panel-heading"><b>NOX Assistant</b><span class="tag">Demo mode</span><button id="assistant-toggle" class="text-button" type="button" aria-expanded="true" aria-controls="assistant-body">Collapse</button></div>
        <div id="assistant-body" class="assistant-body">
          <div id="chat" class="chat" role="log" aria-label="Assistant conversation"></div>
          <div id="prompts" class="prompts" aria-label="Suggested questions"></div>
          <form id="chat-form" class="chat-form"><label for="chat-input" class="sr">Ask the demo assistant</label><input id="chat-input" maxlength="400" placeholder="Ask about this agreement" required><button class="btn primary" type="submit">Send</button></form>
          <button id="reset-chat" class="text-button" type="button">Reset conversation</button>
        </div>
      </section>
    </div>
    <section id="ld-execution" hidden aria-labelledby="ld-choose">
      <h2 id="ld-choose">Choose your execution</h2>
      <div class="ld-options">
        <button type="button" class="ld-action" id="ld-stamp" disabled><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v-2a2 2 0 0 1 2-2h4l-1-5a3 3 0 0 1 6 0l-1 5h4a2 2 0 0 1 2 2v2zm1 4h14"/></svg><span>E-Stamping<small>Preview</small></span></button>
        <button type="button" class="ld-action" disabled><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H4v16h16v-6M8 15l1-4L18 2l4 4-9 9-5 1z"/></svg><span>E-Signing<small>Upcoming</small></span></button>
        <button type="button" class="ld-action" disabled><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v17M8 20h8M3 7h18M6 7l-3 7h6zm12 0-3 7h6z"/></svg><span>E-Stamp &amp; E-Sign<small>Provisional</small></span></button>
      </div>
      <p role="status" id="ld-hint">Select a sample PDF to preview stamping. No certificate will be issued.</p>
    </section>
  </section>

  <section id="workflow" class="workflow" aria-labelledby="workflow-title" hidden>
    <button id="back-editor" class="text-button" type="button">← Back to document</button>
    <h1 id="workflow-title" tabindex="-1">Simulated E-Stamp workflow</h1>
    <p id="workflow-document"></p>
    <ol id="workflow-steps" aria-label="Stamping progress"></ol>
    <div class="workflow-card" id="workflow-card"></div>
    <p class="warning">Demonstration only. Charges and dates shown in the workflow do not establish legal stamp status. No government stamp duty has been paid.</p>
  </section>
</main>

<dialog id="template-dialog" aria-labelledby="template-preview-title">
  <div class="dialog-heading"><h2 id="template-preview-title">Template preview</h2><button class="btn icon" data-close="template-dialog" type="button" aria-label="Close template preview">×</button></div>
  <div id="template-preview"></div>
  <button id="template-preview-create" class="btn primary" type="button">Create document</button>
</dialog>
<dialog id="fullscreen-dialog" aria-labelledby="full-title">
  <div class="dialog-heading"><h2 id="full-title">Document preview</h2><button class="btn icon" data-close="fullscreen-dialog" type="button" aria-label="Close fullscreen preview">×</button></div>
  <div class="actions"><button id="full-prev" type="button" class="btn" aria-label="Previous fullscreen page">Previous</button><span id="full-page-indicator"></span><button id="full-next" type="button" class="btn" aria-label="Next fullscreen page">Next</button></div>
  <div id="full-page"></div>
</dialog>
<dialog id="reset-dialog" aria-labelledby="reset-title">
  <h2 id="reset-title">Reset this demo?</h2><p>This clears the document, assistant messages, and simulated order in this tab.</p>
  <div class="actions"><button type="button" data-close="reset-dialog" class="btn">Keep working</button><button type="button" id="confirm-reset" class="btn primary">Reset demo</button></div>
</dialog>
<noscript><p class="warning">Enable JavaScript to use the document demo.</p></noscript>
</body>
</html>
