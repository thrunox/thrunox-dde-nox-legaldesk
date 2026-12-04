<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Preview your E-Stamp document | Thrunox Systems</title>
  <link rel="stylesheet" href="feature.css">
  <link rel="stylesheet" href="document-preview.css">
</head><body>
<?php require __DIR__.'/header.php'; ?>
<main class="document-flow">
  <div class="flow-intro">
    <div><p class="eyebrow">Digital document execution</p>
    <h1>Preview your E-Stamp document.</h1>
    <p>Choose your PDF to see a sample stamped layout. Once the preview is ready, you can request a test estimate.</p></div>
    <a href="drafts/">Open my saved drafts →</a>
  </div>
  <?php require __DIR__.'/document-preview.php'; ?>
  <section class="estimate-result" id="estimate-panel" hidden aria-label="Testing estimate">
    <button id="get-estimate" type="button">Get test estimate</button>
    <div role="status" id="estimate-result"></div>
  </section>
</main>
<script type="module" src="document-preview.js"></script>
<script src="public-estimate.js" defer></script>
</body></html>
