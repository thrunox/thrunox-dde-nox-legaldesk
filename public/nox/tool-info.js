const popup = document.getElementById('noxToolInfoPopup');
const heading = popup.querySelector('strong');
const description = popup.querySelector('p');
const toolInfoButton = '[data-tool-info]';
const margin = 8;
let active;
let mode;
let timer;
let frame;
let pending;

const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedulePosition) : null;

function close() {
  clearTimeout(timer);
  pending = undefined;
  if (!active) return;
  resize?.disconnect();
  active.setAttribute('aria-expanded', 'false');
  active = undefined;
  if (popup.showPopover) popup.hidePopover();
  popup.hidden = true;
}

function position() {
  if (!active) return;
  const visual = window.visualViewport;
  const viewport = {
    left: visual?.offsetLeft ?? 0,
    top: visual?.offsetTop ?? 0,
    width: visual?.width ?? document.documentElement.clientWidth,
    height: visual?.height ?? document.documentElement.clientHeight,
  };
  const right = viewport.left + viewport.width;
  const bottom = viewport.top + viewport.height;
  const anchor = active.querySelector('svg').getBoundingClientRect();
  if (!anchor.width || anchor.bottom <= viewport.top || anchor.top >= bottom || anchor.right <= viewport.left || anchor.left >= right) {
    close();
    return;
  }
  popup.style.setProperty('--tool-info-max-width', `${viewport.width - margin * 2}px`);
  const {offsetWidth: width, offsetHeight: height} = popup;
  const center = anchor.left + anchor.width / 2;
  const left = Math.max(viewport.left + margin, Math.min(center - width / 2, right - width - margin));
  const roomBelow = bottom - anchor.bottom;
  const above = roomBelow < height + margin * 2 && anchor.top - viewport.top > roomBelow;
  const preferredTop = above ? anchor.top - height - margin : anchor.bottom + margin;
  const top = Math.max(viewport.top + margin, Math.min(preferredTop, bottom - height - margin));
  popup.toggleAttribute('data-above', above);
  popup.style.setProperty('--tool-info-left', `${left}px`);
  popup.style.setProperty('--tool-info-top', `${top}px`);
  popup.style.setProperty('--tool-info-arrow', `${Math.max(10, Math.min(center - left, width - 10))}px`);
}

function schedulePosition() {
  if (!active || frame) return;
  frame = requestAnimationFrame(() => {
    frame = undefined;
    position();
  });
}

function open(button, trigger) {
  if (active === button) {
    clearTimeout(timer);
    pending = undefined;
    mode = trigger;
    return;
  }
  close();
  active = button;
  mode = trigger;
  heading.textContent = button.dataset.toolInfo;
  description.textContent = document.getElementById(button.getAttribute('aria-describedby')).textContent;
  popup.hidden = false;
  if (popup.showPopover) popup.showPopover();
  active.setAttribute('aria-expanded', 'true');
  resize?.observe(button);
  position();
}

function leaveHoverArea(relatedTarget) {
  if (mode !== 'hover' || !active || active.contains(relatedTarget) || popup.contains(relatedTarget)) return;
  clearTimeout(timer);
  timer = setTimeout(close, 150);
}

document.addEventListener('pointerover', event => {
  const button = event.target.closest(toolInfoButton);
  if (!button || event.pointerType === 'touch' || button.contains(event.relatedTarget)) return;
  clearTimeout(timer);
  if (active === button || mode === 'pinned' && active) return;
  if (mode === 'hover') close();
  pending = button;
  timer = setTimeout(() => open(button, 'hover'), 175);
});

document.addEventListener('pointerout', event => {
  const button = event.target.closest(toolInfoButton);
  if (!button || button.contains(event.relatedTarget)) return;
  if (pending === button) {
    clearTimeout(timer);
    pending = undefined;
  }
  if (button === active) leaveHoverArea(event.relatedTarget);
});

popup.addEventListener('pointerenter', () => clearTimeout(timer));
popup.addEventListener('pointerleave', event => leaveHoverArea(event.relatedTarget));

document.addEventListener('focusin', event => {
  if (event.target.matches(toolInfoButton) && event.target.matches(':focus-visible')) open(event.target, 'focus');
});
document.addEventListener('focusout', event => {
  if (event.target === active) close();
});

document.addEventListener('click', event => {
  const button = event.target.closest(toolInfoButton);
  if (!button) return;
  if (button === active && mode !== 'hover') close();
  else open(button, 'pinned');
});
document.addEventListener('pointerdown', event => {
  if (active && !active.contains(event.target) && !popup.contains(event.target)) close();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && (active || pending)) close();
});
window.addEventListener('hashchange', close);
window.addEventListener('scroll', schedulePosition, {capture: true, passive: true});
window.addEventListener('resize', schedulePosition);
window.visualViewport?.addEventListener('resize', schedulePosition);
window.visualViewport?.addEventListener('scroll', schedulePosition);
