'use strict';
const review = document.getElementById('document-review');
const panel = document.getElementById('estimate-panel');
const button = document.getElementById('get-estimate');
const result = document.getElementById('estimate-result');
const summary = document.getElementById('public-doc-summary');
const continueLink = document.getElementById('continue-drafts');

review.addEventListener('documentchange', event => {
  const detail = event.detail;
  panel.hidden = !detail;
  result.textContent = '';
  button.hidden = false;
  if (continueLink) continueLink.hidden = true;
  if (summary) {
    if (detail) {
      summary.hidden = false;
      summary.textContent = `Reviewed locally: ${detail.filename} · ${detail.pages} ${detail.pages === 1 ? 'page' : 'pages'} · SHA-256 ${detail.fingerprint.slice(0, 12)}…`;
    } else {
      summary.hidden = true;
      summary.textContent = '';
    }
  }
});

button.addEventListener('click', () => {
  if (panel.hidden) return;
  result.textContent = 'Test price: ₹125. This price is for testing only. No payment is collected or stamp issued.';
  button.hidden = true;
  if (continueLink) continueLink.hidden = false;
});
