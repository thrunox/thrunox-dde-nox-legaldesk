(() => {
  'use strict';

  // Local client-only NOX tool filter (zero server transmission — AT-01 compliant)
  const searchInput = document.getElementById('ddeToolSearch');
  const resetBtn = document.getElementById('ddeToolReset');
  const emptyBox = document.getElementById('ddeSearchEmpty');
  const emptyResetBtn = document.getElementById('ddeEmptyReset');
  const emptyQuerySpan = document.getElementById('ddeEmptyQuery');
  const toolCards = Array.from(document.querySelectorAll('.dde-tool-card'));

  function applyFilter() {
    if (!searchInput) return;
    const raw = searchInput.value.trim();
    const q = raw.toLowerCase();
    let visibleCount = 0;

    toolCards.forEach((card) => {
      const hay = (card.getAttribute('data-search') || '').toLowerCase();
      const match = !q || hay.includes(q);
      card.hidden = !match;
      if (match) visibleCount++;
    });

    if (resetBtn) resetBtn.hidden = !raw;
    if (emptyBox) {
      emptyBox.hidden = visibleCount > 0;
      if (emptyQuerySpan) emptyQuerySpan.textContent = raw;
    }
  }

  function clearSearch() {
    if (!searchInput) return;
    searchInput.value = '';
    applyFilter();
    searchInput.focus();
  }

  if (searchInput) searchInput.addEventListener('input', applyFilter);
  if (resetBtn) resetBtn.addEventListener('click', clearSearch);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', clearSearch);

  // Device limits help dialog & upcoming availability modal
  const limitsDialog = document.getElementById('ddeLimitsDialog');
  document.querySelectorAll('[data-open-limits]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (limitsDialog && typeof limitsDialog.showModal === 'function') {
        limitsDialog.showModal();
      }
    });
  });

  const upcomingDialog = document.getElementById('ddeUpcomingDialog');
  const upcomingNameEl = document.getElementById('ddeUpcomingName');
  document.querySelectorAll('[data-upcoming-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-upcoming-service') || 'This service';
      if (upcomingNameEl) upcomingNameEl.textContent = name;
      if (upcomingDialog && typeof upcomingDialog.showModal === 'function') {
        upcomingDialog.showModal();
      }
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = btn.closest('dialog');
      if (dlg && dlg.open) dlg.close();
    });
  });
})();
