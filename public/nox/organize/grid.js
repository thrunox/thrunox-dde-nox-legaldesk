import {finalRotation} from './model.js';

const {ThumbnailGrid} = await import('../split-pdf/view.js' + new URL(import.meta.url).search);
const create = (tag, props) => Object.assign(document.createElement(tag), props);

export class OrganizerGrid extends ThumbnailGrid {
  constructor(root, handlers) {
    super(root, handlers);
    this.byId = new Map();
  }

  cardFor(page) {
    const id = page.id;
    const number = page.sourceIndex + 1;
    const card = create('li', {className:'sp-card org-card'});
    card.dataset.pageId = id;
    const thumb = create('button', {type:'button', className:'sp-thumb'});
    thumb.setAttribute('aria-label', 'Preview original page ' + number);
    thumb.onclick = () => this.handlers.preview(id);
    const placeholder = create('span', {className:'sp-thumb-copy', textContent:'Preview pending'});
    placeholder.setAttribute('aria-hidden','true');
    thumb.append(placeholder);
    const meta = create('div', {className:'sp-page-meta'});
    const position = create('strong');
    const angle = create('span');
    meta.append(position, angle);
    const label = create('label', {});
    const checkbox = create('input', {type:'checkbox'});
    checkbox.setAttribute('aria-label', 'Select original page ' + number);
    checkbox.onclick = event => this.handlers.select(id, checkbox.checked, event.shiftKey);
    label.append(checkbox, ' Select page');
    const controls = create('div', {className:'sp-card-actions'});
    const buttons = {};
    for (const [key, caption, name] of [
      ['drag','Drag','Drag original page '], ['earlier','↑','Move earlier original page '],
      ['later','↓','Move later original page '], ['delete','Delete','Delete original page '],
      ['rotate','↻ 90°','Rotate clockwise original page '],
    ]) {
      const button = create('button', {type:'button', textContent:caption});
      button.setAttribute('aria-label', name + number);
      if (key === 'drag') {
        button.classList.add('org-handle');
        button.onpointerdown = event => this.startDrag(event, id, button);
        button.onkeydown = event => {
          if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
          event.preventDefault();
          this.handlers.action(event.key === 'ArrowUp' ? 'earlier' : 'later', id);
        };
      } else button.onclick = () => this.handlers.action(key, id);
      buttons[key] = button;
      controls.append(button);
    }
    card.append(thumb, meta, label, controls);
    return {card, thumb, placeholder, position, angle, checkbox, buttons, sourceIndex:page.sourceIndex};
  }

  show(pages, selected, mode) {
    const previous = this.cards;
    const focused = document.activeElement;
    const focusIndex = previous.findIndex(item => item.card.contains(focused));
    this.cards = pages.map((page, index) => {
      let item = this.byId.get(page.id);
      if (!item) {
        item = this.cardFor(page);
        this.byId.set(page.id, item);
      }
      const angle = finalRotation(page);
      if (item.rotation !== angle) this.release(item);
      item.rotation = angle;
      item.index = index;
      item.thumb.dataset.index = index;
      item.position.textContent = 'Position ' + (index + 1) + ' · Original ' + (page.sourceIndex + 1);
      item.angle.textContent = 'Rotation ' + angle + '°';
      item.checkbox.checked = selected.has(page.id);
      item.card.classList.toggle('is-selected', item.checkbox.checked);
      for (const key of ['drag','earlier','later']) item.buttons[key].hidden = mode !== 'rearrange';
      item.buttons.earlier.disabled = index === 0;
      item.buttons.later.disabled = index === pages.length - 1;
      item.buttons.delete.hidden = mode !== 'delete';
      item.buttons.delete.disabled = pages.length === 1;
      item.buttons.rotate.hidden = mode !== 'rotate';
      return item;
    });
    const ordered = previous.length === this.cards.length && previous.every((item, i) => item === this.cards[i]);
    if (!ordered) {
      this.observer.disconnect();
      for (const item of this.visible) this.release(item);
      this.visible.clear();
      this.root.replaceChildren(...this.cards.map(item => item.card));
      for (const item of this.cards) this.observer.observe(item.thumb);
      if (focusIndex >= 0) {
        const replacement = this.cards[Math.min(focusIndex, this.cards.length - 1)]?.checkbox;
        (focused.isConnected && !focused.disabled ? focused : replacement)?.focus({preventScroll:true});
      }
    }
    this.pump();
  }

  reset() {
    this.stopDrag();
    this.setDocument(null);
    this.show([], new Set(), 'rearrange');
    this.byId.clear();
  }

  startDrag(event, id, handle) {
    if (event.button !== 0 || !event.isPrimary || this.drag) return;
    event.preventDefault();
    handle.focus({preventScroll:true});
    handle.setPointerCapture(event.pointerId);
    this.drag = {id, handle, pointer:event.pointerId, x:event.clientX, y:event.clientY,
      startX:event.clientX,startY:event.clientY};
    handle.onpointermove = move => {
      if (move.pointerId !== event.pointerId || !this.drag) return;
      const drag = this.drag;
      drag.x = move.clientX; drag.y = move.clientY;
      if (!drag.moved && Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < 8) return;
      if (!drag.moved) {
        drag.moved = true;
        this.dragFrame();
      }
    };
    handle.onpointerup = end => {
      if (end.pointerId !== event.pointerId || !this.drag) return;
      const drag = this.drag;
      drag.x = end.clientX; drag.y = end.clientY;
      if (drag.moved) this.targetDrag();
      this.stopDrag();
      if (drag.target && drag.id !== drag.target.dataset.pageId) {
        this.handlers.drop(drag.id, drag.target.dataset.pageId, drag.after);
      }
    };
    handle.onlostpointercapture = () => this.stopDrag();
    handle.onpointercancel = () => this.stopDrag();
  }

  targetDrag() {
    const drag = this.drag;
    const target = document.elementFromPoint(drag.x, drag.y)?.closest('[data-page-id]');
    drag.target?.classList.remove('is-drop-target');
    drag.target = this.root.contains(target) ? target : null;
    if (!drag.target) return;
    const bounds = target.getBoundingClientRect();
    drag.after = drag.y > bounds.top + bounds.height / 2;
    target.classList.add('is-drop-target');
  }

  dragFrame() {
    if (!this.drag) return;
    this.targetDrag();
    const {y} = this.drag;
    if (y < 60) window.scrollBy({top:-10,behavior:'instant'});
    else if (y > innerHeight - 95) window.scrollBy({top:10,behavior:'instant'});
    this.frame = requestAnimationFrame(() => this.dragFrame());
  }

  stopDrag() {
    const drag = this.drag;
    if (!drag) return;
    this.drag = null;
    cancelAnimationFrame(this.frame);
    drag.target?.classList.remove('is-drop-target');
    const handle = drag.handle;
    handle.onpointermove = handle.onpointerup = handle.onlostpointercapture = handle.onpointercancel = null;
    if (handle.hasPointerCapture(drag.pointer)) handle.releasePointerCapture(drag.pointer);
  }
}
