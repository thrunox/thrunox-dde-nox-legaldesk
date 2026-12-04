'use strict';
const review = document.getElementById('document-review');
const panel = document.getElementById('estimate-panel');
const button = document.getElementById('get-estimate');
const result = document.getElementById('estimate-result');
review.addEventListener('documentchange', event => {
  panel.hidden = !event.detail;
  result.textContent = '';
  button.hidden = false;
});
button.addEventListener('click', () => {
  if (panel.hidden) return;
  result.textContent = 'Test price: ₹125. This price is for testing only. No payment is collected or stamp issued.';
  button.hidden = true;
});
