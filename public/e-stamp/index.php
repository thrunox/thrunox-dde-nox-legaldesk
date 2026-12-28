<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Preview your E-Stamp document | Thrunox Systems</title>
  <link rel="stylesheet" href="feature.css">
  <link rel="stylesheet" href="document-preview.css">
<link rel="modulepreload" href="/nox/guide.js?v=welcome-1">
<script defer src="/shared/activity.js"></script>
</head><body>
<?php require __DIR__.'/header.php'; ?>
<main class="document-flow">
  <div class="flow-intro">
    <div><p class="eyebrow">Digital document execution</p>
    <h1>Preview your E-Stamp document.</h1>
    <p><a class="cta" href="/nox/demo/?mode=upload&amp;flow=stamp">Open eStamp only preview →</a></p>
    <p>Download a sample stamp sheet with your PDF without signing. No stamp is issued.</p>
    <p>For the previous estimate and saved draft workflow, choose a PDF below.</p></div>
    <a href="drafts/">Open my saved drafts →</a>
  </div>
  <ol class="workflow-steps" aria-label="E-Stamp workflow steps">
    <li class="workflow-step workflow-step--active"><span class="workflow-step__num">Step 01</span><span class="workflow-step__label">Preview PDF Locally</span><span class="workflow-step__sub">0 bytes uploaded</span></li>
    <li class="workflow-step"><span class="workflow-step__num">Step 02</span><span class="workflow-step__label">Stamp &amp; Party Info</span><span class="workflow-step__sub">State, category, parties</span></li>
    <li class="workflow-step"><span class="workflow-step__num">Step 03</span><span class="workflow-step__label">Review Estimate</span><span class="workflow-step__sub">Sandbox calculation</span></li>
    <li class="workflow-step"><span class="workflow-step__num">Step 04</span><span class="workflow-step__label">Consent &amp; Checkout</span><span class="workflow-step__sub">Verified execution</span></li>
  </ol>
  <?php require __DIR__.'/document-preview.php'; ?>
  <section class="estimate-result" id="estimate-panel" hidden aria-label="Testing estimate">
    <p class="doc-meta-pill" id="public-doc-summary" hidden></p>
    <div class="estimate-actions">
      <button id="get-estimate" type="button">Get test estimate</button>
      <a class="cta" id="continue-drafts" href="drafts/" hidden>Continue to Draft &amp; Stamp Details →</a>
    </div>
    <div role="status" id="estimate-result"></div>
  </section>
</main>
<script type="module" src="document-preview.js"></script>
<script src="public-estimate.js" defer></script>
<script type="module" async src="/nox/guide.js?v=welcome-1"></script>
</body></html>
