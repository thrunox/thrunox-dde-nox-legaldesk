(() => {
  'use strict';

  // Accessible header dropdown toggle
  const ddTriggers = Array.from(document.querySelectorAll('[data-dropdown-trigger]'));
  function closeAllDropdowns() {
    ddTriggers.forEach((btn) => {
      const targetId = btn.getAttribute('aria-controls');
      const menu = targetId ? document.getElementById(targetId) : null;
      btn.setAttribute('aria-expanded', 'false');
      if (menu) menu.classList.remove('is-open');
    });
  }

  ddTriggers.forEach((btn) => {
    const targetId = btn.getAttribute('aria-controls');
    const menu = targetId ? document.getElementById(targetId) : null;
    if (!menu) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = btn.getAttribute('aria-expanded') !== 'true';
      closeAllDropdowns();
      if (willOpen) {
        btn.setAttribute('aria-expanded', 'true');
        menu.classList.add('is-open');
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-dropdown-root]')) {
      closeAllDropdowns();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllDropdowns();
  });

  // Mobile navigation drawer
  const menuBtn = document.getElementById('thxMenuBtn');
  const drawer = document.getElementById('thxDrawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }
})();
