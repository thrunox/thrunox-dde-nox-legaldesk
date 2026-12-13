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
  <div class="notice"><span class="tag">Internal demo</span><span>Use fictional data and sample files only. Keep sensitive and real customer documents out of this demo.</span></div>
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
    <section id="ld-execution" hidden aria-labelledby="ld-choose">
      <h2 id="ld-choose">Choose your execution</h2>
      <div class="ld-options">
        <button type="button" class="ld-action" id="ld-stamp" disabled>Proceed to E-Stamping · Preview</button>
        <button type="button" class="ld-action" disabled>E-Signing · Upcoming</button>
        <button type="button" class="ld-action" disabled>E-Stamp &amp; E-Sign · Provisional</button>
      </div>
      <p>Choose a valid PDF to unlock the stamping simulation. No certificate will be issued.</p>
    </section>
    <nav class="mobile-tabs" aria-label="Workspace views">
      <button type="button" data-pane="details" aria-pressed="true">Details</button>
      <button type="button" data-pane="preview" aria-pressed="false">Document preview</button>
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
              <b>Drop a PDF here</b><span id="upload-limits"></span>
              <label for="pick-file" class="sr">Choose PDF</label><input id="pick-file" type="file" accept=".pdf,application/pdf" hidden>
              <button id="browse-file" class="btn primary" type="button">Browse files</button>
            </div>
            <button id="sample-file" class="btn" type="button">Use a sample PDF</button>
            <p id="upload-status" role="status"></p>
            <div id="uploaded-file" hidden>
              <b id="upload-name"></b><p id="upload-meta"></p>
              <p id="ld-signature"></p>
              <details><summary>SHA-256 fingerprint</summary><code id="ld-hash"></code></details>
              <button id="remove-file" class="btn" type="button">Remove PDF</button>
            </div>
          </div>
        </div>
        <p id="validation" class="panel-padding validation" role="status" hidden></p>
      </section>

      <section class="panel preview" aria-label="Document preview">
        <div class="panel-heading"><b>Document preview</b><span>A4 for generated agreements</span></div>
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
