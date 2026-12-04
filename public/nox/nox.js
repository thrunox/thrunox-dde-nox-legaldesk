(() => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile Navigation Drawer
  const menuToggle = document.getElementById('noxMenuToggle');
  const mobileDrawer = document.getElementById('noxMobileDrawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Cloned Left Proof / Architecture Carousel
  const slides = Array.from(document.querySelectorAll('#noxProofCarousel .nox-slide'));
  const dots = Array.from(document.querySelectorAll('#noxCarouselDots .nox-dot'));
  const prevBtn = document.getElementById('noxPrevSlide');
  const nextBtn = document.getElementById('noxNextSlide');
  let currentSlide = 0;
  let carouselTimer = null;

  function showSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === currentSlide);
    });
    dots.forEach((dot, i) => {
      const active = i === currentSlide;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function stopCarousel() {
    if (carouselTimer) {
      clearInterval(carouselTimer);
      carouselTimer = null;
    }
  }

  function startCarousel() {
    stopCarousel();
    if (prefersReducedMotion || slides.length < 2) return;
    carouselTimer = setInterval(() => showSlide(currentSlide + 1), 5200);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      stopCarousel();
      showSlide(currentSlide - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      stopCarousel();
      showSlide(currentSlide + 1);
    });
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      stopCarousel();
      showSlide(idx);
    });
  });

  const carouselEl = document.getElementById('noxProofCarousel');
  if (carouselEl) {
    carouselEl.addEventListener('mouseenter', stopCarousel);
    carouselEl.addEventListener('mouseleave', startCarousel);
    carouselEl.addEventListener('focusin', stopCarousel);
  }
  startCarousel();

  // 3. 5-Tile Product / Milestone Selector & WhatsApp Sync
  const tileButtons = Array.from(document.querySelectorAll('#noxTileGrid .nox-tile-btn'));
  const selectedBadge = document.getElementById('noxSelectedCount');
  const whatsappLink = document.getElementById('noxWhatsAppLink');

  function getSelectedTopics() {
    return tileButtons
      .filter((btn) => btn.classList.contains('is-selected'))
      .map((btn) => btn.getAttribute('data-topic') || btn.textContent.trim());
  }

  function syncSelectionUI() {
    const selected = getSelectedTopics();
    if (selectedBadge) {
      selectedBadge.textContent = selected.length
        ? `${selected.length} selected`
        : 'Select capabilities';
    }
    if (whatsappLink) {
      const name = document.getElementById('noxName')?.value.trim() || '';
      const org = document.getElementById('noxOrg')?.value.trim() || '';
      const notes = document.getElementById('noxNotes')?.value.trim() || '';
      const text = [
        'Hello Thrunox Systems, I visited the NOX LegalDesk hub (/nox/) and would like to discuss:',
        `Capabilities: ${selected.length ? selected.join(', ') : 'General NOX LegalDesk Consultation'}`,
        name ? `Name: ${name}` : null,
        org ? `Organization: ${org}` : null,
        notes ? `Requirement: ${notes}` : null,
      ]
        .filter(Boolean)
        .join('\n');
      whatsappLink.href = `https://wa.me/919980182009?text=${encodeURIComponent(text)}`;
    }
  }

  tileButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = !btn.classList.contains('is-selected');
      btn.classList.toggle('is-selected', next);
      btn.setAttribute('aria-pressed', next ? 'true' : 'false');
      syncSelectionUI();
    });
  });

  ['noxName', 'noxOrg', 'noxNotes'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', syncSelectionUI);
  });
  syncSelectionUI();

  // 4. Milestone Filter Controls (All / Live M1 / Upcoming M2-M5)
  const filterBtns = Array.from(document.querySelectorAll('[data-milestone-filter]'));
  const m1Hero = document.getElementById('milestone-1-card');
  const upcomingCards = Array.from(document.querySelectorAll('.nox-m-card[data-milestone-group]'));
  const filterStatus = document.getElementById('noxFilterStatus');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-milestone-filter') || 'all';
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));

      const showM1 = filter === 'all' || filter === 'live';
      const showUpcoming = filter === 'all' || filter === 'upcoming';

      if (m1Hero) m1Hero.classList.toggle('is-hidden', !showM1);
      upcomingCards.forEach((card) => card.classList.toggle('is-hidden', !showUpcoming));

      if (filterStatus) {
        if (filter === 'live') {
          filterStatus.textContent = 'Showing Milestone 1: Active on staging.';
        } else if (filter === 'upcoming') {
          filterStatus.textContent = 'Showing Milestones 2 to 5: Upcoming and gated roadmap.';
        } else {
          filterStatus.textContent = 'Showing all 5 NOX LegalDesk milestones.';
        }
      }
    });
  });

  // 5. Upcoming Milestone CTA -> Pre-select Matching Tile & Scroll to Consultation Card
  const waitlistButtons = Array.from(document.querySelectorAll('[data-select-tile]'));
  waitlistButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tileKey = btn.getAttribute('data-select-tile');
      const presetNote = btn.getAttribute('data-preset-note') || '';
      const targetTile = tileButtons.find((t) => t.getAttribute('data-tile-key') === tileKey);
      if (targetTile) {
        targetTile.classList.add('is-selected');
        targetTile.setAttribute('aria-pressed', 'true');
      }
      const notesEl = document.getElementById('noxNotes');
      if (notesEl && presetNote && !notesEl.value.includes(presetNote)) {
        notesEl.value = notesEl.value.trim()
          ? `${notesEl.value.trim()}\n${presetNote}`
          : presetNote;
      }
      syncSelectionUI();

      const leadCard = document.getElementById('nox-lead-card');
      if (leadCard) {
        leadCard.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
      const nameInput = document.getElementById('noxName');
      if (nameInput) {
        setTimeout(() => nameInput.focus({ preventScroll: true }), prefersReducedMotion ? 0 : 280);
      }
    });
  });

  // 6. Consultation Form Submission -> POST /api/inquiry.php
  const form = document.getElementById('noxConsultationForm');
  const feedbackEl = document.getElementById('noxFormFeedback');
  const submitBtn = document.getElementById('noxSubmitBtn');

  function setFeedback(type, message) {
    if (!feedbackEl) return;
    feedbackEl.className = `nox-form-feedback is-visible ${
      type === 'success' ? 'is-success' : 'is-error'
    }`;
    feedbackEl.textContent = message;
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('noxName')?.value.trim() || '';
      const org = document.getElementById('noxOrg')?.value.trim() || '';
      const email = document.getElementById('noxEmail')?.value.trim() || '';
      const rawPhone = document.getElementById('noxPhone')?.value.trim() || '';
      const notes = document.getElementById('noxNotes')?.value.trim() || '';
      const selected = getSelectedTopics();

      if (!name || !email) {
        setFeedback('error', 'Please enter your Full Name and Work Email before submitting.');
        return;
      }

      const origText = submitBtn ? submitBtn.textContent : 'Request Consultation →';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting request...';
      }

      const interestSummary = selected.length
        ? `NOX LegalDesk: ${selected.join(', ')}`
        : 'NOX LegalDesk Consultation';
      const phoneValue = rawPhone ? (rawPhone.startsWith('+') ? rawPhone : `+91 ${rawPhone}`) : 'Not provided';
      const messageBody =
        notes ||
        `Consultation request from /nox/ hub regarding: ${selected.join(', ') || 'NOX LegalDesk & E-Stamp Staging'}`;

      try {
        const res = await fetch('/api/inquiry.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channel: 'NOX LegalDesk Hub (/nox/)',
            name,
            organization: org || 'Not Specified',
            email,
            phone: phoneValue,
            interest: interestSummary,
            message: messageBody,
            preferred_method: 'Email',
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) {
          throw new Error(data.error || 'Unable to submit inquiry right now.');
        }

        setFeedback(
          'success',
          `Thank you, ${name}. Your NOX LegalDesk inquiry (${selected.join(', ') || 'General'}) has been logged cleanly for contact@thrunoxsystems.in.`
        );
        form.reset();
        tileButtons.forEach((btn, idx) => {
          const keepFirst = idx === 0;
          btn.classList.toggle('is-selected', keepFirst);
          btn.setAttribute('aria-pressed', keepFirst ? 'true' : 'false');
        });
        syncSelectionUI();
      } catch (err) {
        setFeedback(
          'error',
          `${err.message || 'Submission issue.'} You can also connect immediately via the WhatsApp link below or email contact@thrunoxsystems.in.`
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
        }
      }
    });
  }
})();
