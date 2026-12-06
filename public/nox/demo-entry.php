<?php $demoEntryCompact = $demoEntryCompact ?? false; ?>
<section class="nox-demo-entry<?= $demoEntryCompact ? ' nox-demo-entry--compact' : '' ?>" aria-label="Document creation and E-Stamp demo">
  <div class="<?= $demoEntryCompact ? 'nox-demo-entry-inner' : 'thx-container nox-demo-entry-inner' ?>">
    <div>
      <span class="nox-demo-tag">Internal demo</span>
      <h2>Prepare a document for E-Stamp</h2>
      <p>Review a PDF or create an agreement in the browser.</p>
    </div>
    <div class="nox-demo-links">
      <a href="/nox/demo/?mode=upload">Upload an existing document</a>
      <a href="/nox/demo/?mode=create">Create a new document</a>
    </div>
  </div>
</section>
