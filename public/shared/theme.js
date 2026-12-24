(() => {
  'use strict';

  const KEY = 'nox-gallery-theme';
  const root = document.documentElement;
  const SUN = '<svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  const MOON = '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z"/></svg>';

  function defaultTheme() {
    const attr = root.dataset.defaultTheme;
    if (attr === 'light' || attr === 'dark') return attr;
    const p = location.pathname;
    if (p.startsWith('/nox/hero') || p.startsWith('/nox/templates') || p.startsWith('/nox/tools')) return 'dark';
    return 'light';
  }

  function readTheme() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return defaultTheme();
  }

  function syncButtons(theme) {
    const isLight = theme === 'light';
    document.querySelectorAll('[data-nox-theme-toggle], #themeToggle').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      btn.setAttribute('title', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    });
  }

  function applyTheme(next, persist = true) {
    const t = next === 'light' ? 'light' : 'dark';
    root.dataset.theme = t;
    root.classList.toggle('dark', t === 'dark');
    root.classList.toggle('light', t === 'light');
    if (persist) {
      try { localStorage.setItem(KEY, t); } catch {}
    }
    const gallery = document.getElementById('gallery');
    if (gallery) gallery.dataset.theme = t;
    const toolsApp = document.getElementById('toolsApp');
    if (toolsApp) toolsApp.dataset.theme = t;
    syncButtons(t);
    document.dispatchEvent(new CustomEvent('nox:themechange', { detail: { theme: t } }));
    return t;
  }

  function toggleTheme() {
    return applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true);
  }

  function makeButton(id) {
    const btn = document.createElement('button');
    btn.type = 'button';
    if (id) btn.id = id;
    btn.className = 'nox-theme-icon-btn';
    btn.dataset.noxThemeToggle = '1';
    btn.innerHTML = SUN + MOON;
    btn.addEventListener('click', toggleTheme);
    return btn;
  }

  function autoMount() {
    const existing = document.querySelectorAll('[data-nox-theme-toggle], #themeToggle');
    if (existing.length) {
      existing.forEach((btn) => {
        if (!btn.dataset.noxBound) {
          btn.dataset.noxBound = '1';
          btn.addEventListener('click', toggleTheme);
        }
      });
      syncButtons(root.dataset.theme || readTheme());
      return;
    }

    const header = document.querySelector('header');
    if (!header) return;

    // 1. Shared public shell (.thx-header on /nox/, /roadmap/, /support/)
    const thxRight = header.querySelector('.thx-nav-right');
    const thxMob = header.querySelector('.thx-mobile-actions');
    if (thxRight || thxMob) {
      if (thxRight) thxRight.insertBefore(makeButton('themeToggle'), thxRight.firstChild);
      if (thxMob) thxMob.insertBefore(makeButton(''), thxMob.firstChild);
      syncButtons(root.dataset.theme || readTheme());
      return;
    }

    // 2. Corporate landing page (#mainHeader on /)
    if (header.id === 'mainHeader') {
      const corpBtn = header.querySelector('.flex.items-center.gap-2');
      if (corpBtn) {
        corpBtn.insertBefore(makeButton('themeToggle'), corpBtn.firstChild);
        syncButtons(root.dataset.theme || readTheme());
        return;
      }
    }

    // 3. E-Stamp / Split / Organize header (.execution-header)
    const execLinks = header.querySelector('.nav-links');
    if (execLinks) {
      execLinks.appendChild(makeButton('themeToggle'));
      syncButtons(root.dataset.theme || readTheme());
      return;
    }

    // 4. Execute demo bar (.exec-bar)
    const execInner = header.querySelector('.exec-inner');
    if (execInner) {
      const wrap = document.createElement('div');
      wrap.className = 'header-right';
      const acc = execInner.querySelector('.exec-account');
      if (acc) {
        execInner.insertBefore(wrap, acc);
        wrap.append(makeButton('themeToggle'), acc);
      } else {
        wrap.append(makeButton('themeToggle'));
        execInner.append(wrap);
      }
      syncButtons(root.dataset.theme || readTheme());
      return;
    }

    // 5. Compact PDF subpage headers (convert/ocr/optimize/review/security/prepare)
    const container = header.querySelector('div') || header;
    const links = Array.from(container.querySelectorAll('a'));
    const backLink = links.length > 1 ? links[links.length - 1] : container.querySelector('a');
    const slot = document.createElement('span');
    slot.className = 'nox-header-slot-auto';
    if (backLink && backLink.parentElement === container) {
      container.insertBefore(slot, backLink);
      slot.append(makeButton('themeToggle'), backLink);
    } else {
      slot.append(makeButton('themeToggle'));
      container.append(slot);
    }
    syncButtons(root.dataset.theme || readTheme());
  }

  // Apply immediately (before paint when loaded in <head>)
  applyTheme(readTheme(), false);
  window.noxTheme = { get: () => root.dataset.theme || readTheme(), set: applyTheme, toggle: toggleTheme };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMount, { once: true });
  } else {
    autoMount();
  }

  window.addEventListener('storage', (e) => {
    if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
      applyTheme(e.newValue, false);
    }
  });
})();
