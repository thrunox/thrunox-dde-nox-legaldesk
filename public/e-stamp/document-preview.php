<section id="document-review" class="doc-review" aria-labelledby="document-heading">
  <span class="privacy-pill">Browser-local preview · 0 bytes uploaded</span>
  <h2 id="document-heading">Choose your document</h2>
  <p id="document-help">Select a PDF to see how a sample stamp could appear on its first page. Your file stays on this device.</p>
  <label for="document-file">PDF document</label>
  <input id="document-file" type="file" accept=".pdf,application/pdf" aria-describedby="document-help document-limit">
  <small id="document-limit"></small>
  <p id="document-status" role="status" aria-live="polite"></p>
  <p id="document-sig-warning" class="doc-warning" role="alert" hidden>Existing digital signature detected in this PDF. Stamping or modifying signed files may affect existing signatures; your original file stays untouched on this device.</p>
  <button type="button" class="secondary" id="document-remove" hidden>Remove document</button>
  <div id="document-view" hidden>
    <h3>Document preview</h3>
    <div class="doc-toolbar" aria-label="Preview page controls">
      <button type="button" class="secondary" id="document-back" aria-label="Previous page">Previous</button>
      <span id="document-counter" aria-live="polite"></span>
      <button type="button" class="secondary" id="document-forward" aria-label="Next page">Next</button>
    </div>
    <div class="doc-surround"><figure class="doc-page">
      <div id="document-stamp" class="doc-illustration">Sample E-Stamp · Layout preview</div>
      <canvas id="document-canvas" role="img" aria-label="Selected document page"></canvas>
    </figure></div>
    <p class="doc-caption">Illustrative placement only. No stamp is issued and your original PDF stays unchanged.</p>
  </div>
</section>
