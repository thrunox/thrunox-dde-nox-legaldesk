// Run independently of PDF.js and the document editor.
const el = id => document.getElementById(id);
const desktopRoot = el('noxDesktopLanding');
const hero = el('noxDesktopHero');
const desktop = matchMedia('(min-width: 1024px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const hasObserver = 'IntersectionObserver' in window;
const bgToggle = el('noxBgAnimToggle');
let heroVisible = !hasObserver;
let userPaused = reduced.matches;
let optedIn = false;
let pointerFrame = 0;

function syncHero() {
  const enabled = desktop.matches && (!reduced.matches || optedIn);
  const playing = enabled && heroVisible && !document.hidden && !userPaused;
  hero.toggleAttribute('data-motion-ready', enabled);
  hero.toggleAttribute('data-playing', playing);
  hero.toggleAttribute('data-user-paused', userPaused);
  bgToggle.hidden = !desktop.matches;
  hero.toggleAttribute('data-motion-opt-in', optedIn);
  bgToggle.querySelector('span').textContent = userPaused ? (enabled ? 'Resume animation' : 'Play animation') : 'Pause animation';
  desktopRoot.toggleAttribute('data-motion-inactive', document.hidden);
}

bgToggle.addEventListener('click', () => {
  userPaused = !userPaused;
  if (!userPaused && reduced.matches) optedIn = true;
  syncHero();
});

const scene = hero.querySelector('.nox-hero-ecosystem');
scene.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || !hero.hasAttribute('data-playing')) return;
  if (pointerFrame) cancelAnimationFrame(pointerFrame);
  pointerFrame = requestAnimationFrame(() => {
    pointerFrame = 0;
    if (!hero.hasAttribute('data-playing')) return;
    const bounds = scene.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 16;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 8;
    scene.style.setProperty('--nox-x', x + "px");
    scene.style.setProperty('--nox-y', y + "px");
  });
}, { passive: true });

scene.addEventListener('pointerleave', () => {
  if (pointerFrame) cancelAnimationFrame(pointerFrame);
  pointerFrame = 0;
  if (!hero.hasAttribute('data-playing')) return;
  scene.style.removeProperty('--nox-x');
  scene.style.removeProperty('--nox-y');
});

if (hasObserver) {
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    syncHero();
  }, { rootMargin: '-76px 0px 0px' }).observe(hero);
}

document.addEventListener('visibilitychange', syncHero);
desktop.addEventListener('change', syncHero);
reduced.addEventListener('change', () => {
  optedIn = false;
  userPaused = reduced.matches;
  syncHero();
});
syncHero();
