// Run independently of PDF.js and the document editor.
const el = id => document.getElementById(id);
const desktopRoot = el('noxDesktopLanding');
const hero = el('noxDesktopHero');
const desktop = matchMedia('(min-width: 1024px)');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hasObserver = 'IntersectionObserver' in window;
const bgToggle = el('noxBgAnimToggle');
let heroVisible = !hasObserver;
let userPaused = false;

function syncHero() {
  const enabled = desktop.matches;
  const playing = enabled && !reduceMotion.matches && heroVisible && !document.hidden && !userPaused;
  hero.toggleAttribute('data-motion-ready', enabled);
  hero.toggleAttribute('data-playing', playing);
  hero.toggleAttribute('data-user-paused', userPaused);
  bgToggle.hidden = !desktop.matches || reduceMotion.matches;
  bgToggle.setAttribute('aria-pressed', String(userPaused));
  bgToggle.querySelector('span').textContent = userPaused ? 'Resume animation' : 'Pause animation';
  desktopRoot.toggleAttribute('data-motion-inactive', document.hidden);
}

bgToggle.addEventListener('click', () => {
  userPaused = !userPaused;
  syncHero();
});

if (hasObserver) {
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    syncHero();
  }, { rootMargin: '-76px 0px 0px' }).observe(hero);
}

document.addEventListener('visibilitychange', syncHero);
desktop.addEventListener('change', syncHero);
reduceMotion.addEventListener('change', syncHero);
syncHero();
