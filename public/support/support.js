(() => {
  'use strict';

  const form = document.getElementById('supInquiryForm');
  const submitBtn = document.getElementById('supSubmitBtn');
  const statusBox = document.getElementById('supStatusBox');
  const interestEl = document.getElementById('supInterest');

  if (interestEl && window.location.search) {
    const params = new URLSearchParams(window.location.search);
    const topic = params.get('topic');
    if (topic) {
      const opt = Array.from(interestEl.options).find(
        (o) => o.value.toLowerCase() === topic.toLowerCase()
      );
      if (opt) interestEl.value = opt.value;
    }
  }

  function showStatus(text, ok) {
    if (!statusBox) return;
    statusBox.textContent = text;
    statusBox.className = 'sup-status ' + (ok ? 'is-ok' : 'is-err');
    statusBox.hidden = false;
  }

  if (form) {
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const message = String(fd.get('message') || '').trim();

      if (!name || !email || !message) {
        showStatus('Please complete Full Name, Business Email, and Requirement Summary before submitting.', false);
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting Inquiry...';
      }

      try {
        const res = await fetch('/api/inquiry.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            organization: String(fd.get('organization') || 'Not Specified').trim() || 'Not Specified',
            email,
            phone: String(fd.get('phone') || 'Not Specified').trim() || 'Not Specified',
            interest: String(fd.get('interest') || 'General Corporate Inquiry'),
            preferred_method: String(fd.get('preferred_method') || 'Email'),
            message,
            channel: 'Enterprise Support Desk',
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) {
          throw new Error(data.error || 'Unable to submit inquiry right now.');
        }
        showStatus(
          data.message || 'Your enterprise inquiry has been received. Our team will respond via your selected channel.',
          true
        );
        form.reset();
      } catch (err) {
        showStatus(err.message || 'Network error while submitting inquiry. You may email contact@thrunoxsystems.in directly.', false);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Inquiry';
        }
      }
    });
  }
})();
