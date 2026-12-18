const workspace = document.querySelector('.noxm');
const hero = document.getElementById('noxDesktopHero');
const home = hero.querySelector('.nox-hero-home');
const panel = document.getElementById('noxHeroShowcase');
const title = document.getElementById('noxShowcaseTitle');
const options = [...panel.querySelectorAll('[data-hero-options]')];
const cards = [...panel.querySelectorAll('[data-hero-select]')];
const features = [...panel.querySelectorAll('[data-hero-feature]')];
const playback = panel.querySelector('[data-hero-playback]');
const progress = playback.querySelector('progress');
const count = panel.querySelector('[data-hero-count]');
const announcement = panel.querySelector('[data-hero-announcement]');
const playButton = panel.querySelector('[data-hero-play]');
const previous = panel.querySelector('[data-hero-previous]');
const next = panel.querySelector('[data-hero-next]');
const soundButton = panel.querySelector('[data-hero-sound]');
const desktop = matchMedia('(min-width: 1024px)');
const stageDuration = 3600;
const last = features.length - 1;

let mode = 'home';
let step = 0;
let lastExecution = 1;
let opener;
let playing = false;
let paused = false;
let complete = false;
let timer;
let deadline;
let remaining = stageDuration;

const Audio = window.AudioContext || window.webkitAudioContext;
const soundKey = 'nox-hero-sound';
let sound = false;
let audio;
let tone;
try { sound = localStorage.getItem(soundKey) === 'on'; } catch { /* Storage may be disabled. */ }
soundButton.hidden = !Audio;

function showSoundState() {
  soundButton.setAttribute('aria-pressed', String(sound));
  soundButton.querySelector('[data-sound-label]').textContent = sound ? 'Sound on' : 'Sound off';
}

async function playCue(frequency = 460) {
  if (!sound || !Audio || tone || document.hidden) return;
  try {
    audio ??= new Audio();
    if (audio.state === 'suspended') await audio.resume();
    if (!sound || tone || audio.state !== 'running' || document.hidden) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); tone = undefined; };
    tone = oscillator;
    oscillator.start(now);
    oscillator.stop(now + 0.15);
  } catch { /* Sound is optional on this device. */ }
}

soundButton.addEventListener('click', () => {
  sound = !sound;
  try { localStorage.setItem(soundKey, sound ? 'on' : 'off'); } catch { /* Preference stays available for this visit. */ }
  if (!sound) tone?.stop();
  showSoundState();
  if (sound) void playCue();
});
showSoundState();

function clearPlaybackTimer() {
  if (timer === undefined) return;
  clearTimeout(timer);
  timer = undefined;
  remaining = Math.max(0, deadline - performance.now());
}

function syncPlayback() {
  clearPlaybackTimer();
  panel.toggleAttribute('data-preview-paused', document.hidden || (mode === 'workflow' && paused));
  playButton.textContent = playing ? 'Pause' : 'Play';
  if (!playing || document.hidden || mode !== 'workflow') return;
  deadline = performance.now() + remaining;
  timer = setTimeout(() => {
    timer = undefined;
    if (step < last) selectStep(step === 0 ? lastExecution : last);
    else {
      playing = false;
      complete = true;
      remaining = stageDuration;
      announcement.textContent = 'Workflow complete. Choose a stage to continue.';
      syncPlayback();
    }
  }, remaining);
}

function selectStep(index, {manual = false, replay = false} = {}) {
  clearPlaybackTimer();
  step = index;
  remaining = stageDuration;
  paused = false;
  complete = false;
  cards.forEach(card => card.setAttribute('aria-pressed', String(Number(card.dataset.heroSelect) === step)));
  features.forEach((feature, index) => { feature.hidden = step !== index; });
  if (mode === 'workflow' && step > 0 && step < last) lastExecution = step;
  previous.disabled = step === 0;
  next.disabled = step === last;
  const stage = step === 0 ? 1 : step === last ? 3 : 2;
  progress.value = stage;
  count.textContent = `Step ${stage} of 3`;
  panel.querySelector('[data-hero-finish]').hidden = mode !== 'workflow' || step !== last;
  if (mode === 'workflow') announcement.textContent = `${count.textContent}. ${features[step].querySelector('h3').textContent}.`;
  else announcement.textContent = manual ? `${features[step].querySelector('h3').textContent} preview` : '';
  if (replay) features[step].getAnimations?.({subtree: true}).forEach(animation => { animation.currentTime = 0; });
  if (manual) void playCue([400, 340, 490, 520, 560][step]);
  syncPlayback();
}

function showMode(nextMode, {focus = false, source} = {}) {
  if (mode === nextMode) return;
  if (mode === 'home') opener = source;
  const closing = nextMode === 'home';
  mode = nextMode;
  playing = false;
  hero.dataset.heroMode = mode;
  workspace.toggleAttribute('data-showcase', !closing);
  hero.setAttribute('aria-labelledby', closing ? 'noxDesktopHomeTitle' : title.id);
  title.textContent = mode === 'workflow' ? 'See how it works' : 'Explore NOX LegalDesk';
  home.hidden = !closing;
  panel.hidden = closing;
  options.forEach(group => { group.hidden = group.dataset.heroOptions !== mode; });
  playback.hidden = mode !== 'workflow';
  panel.querySelectorAll('.nox-showcase-switch button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.heroOpen === mode));
  });
  selectStep(0);
  if (!focus) return;
  if (closing) {
    const visibleOpener = [...workspace.querySelectorAll('[data-hero-open="explore"]')].find(button => button.getClientRects().length);
    const target = opener?.getClientRects().length ? opener : visibleOpener;
    target?.focus({preventScroll: true});
    if (!desktop.matches) target?.scrollIntoView({block: 'nearest'});
  } else {
    title.focus({preventScroll: true});
    if (!desktop.matches) window.scrollTo(0, 0);
  }
}

workspace.addEventListener('click', event => {
  const button = event.target.closest('button[data-hero-open]');
  if (!button) return;
  const nextMode = button.dataset.heroOpen;
  showMode(nextMode, {focus: true, source: button});
  if (nextMode === 'home') workspace.dispatchEvent(new Event('nox:hero-home'));
  void playCue();
});
workspace.addEventListener('nox:hero-route', event => showMode(event.detail.mode, {focus: event.detail.focus}));
workspace.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mode !== 'home' && !workspace.querySelector('dialog[open]') && !document.querySelector('dialog[open]')) {
    showMode('home', {focus: true});
    workspace.dispatchEvent(new Event('nox:hero-home'));
  }
});

// Explore links navigate directly. Only the separate Workflow tour selects steps.
panel.querySelectorAll('[data-hero-link]').forEach(link => {
  const preview = () => {
    const index = Number(link.dataset.heroLink);
    if (mode === 'explore' && step !== index) selectStep(index);
  };
  link.addEventListener('focus', preview);
  link.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') preview();
  });
});
cards.forEach(card => card.addEventListener('click', () => {
  playing = false;
  selectStep(Number(card.dataset.heroSelect), {manual: true});
  if (!desktop.matches) {
    const target = features[step].querySelector('h3');
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    panel.querySelector('.nox-showcase-preview').scrollIntoView({block:'nearest'});
  }
}));
previous.addEventListener('click', () => { playing = false; selectStep(step === last ? lastExecution : 0, {manual: true}); });
next.addEventListener('click', () => { playing = false; selectStep(step === 0 ? lastExecution : last, {manual: true}); });
playButton.addEventListener('click', () => {
  playing = !playing;
  paused = !playing;
  if (playing && complete) selectStep(0, {replay: true});
  else syncPlayback();
});
panel.querySelector('[data-hero-replay]').addEventListener('click', () => {
  playing = true;
  selectStep(0, {manual: true, replay: true});
});
document.addEventListener('visibilitychange', syncPlayback);
window.addEventListener('pagehide', clearPlaybackTimer);
window.addEventListener('pageshow', syncPlayback);
if (desktop.matches && location.hash === '#execute') showMode('workflow');
if (desktop.matches && location.hash === '#services') showMode('explore');
