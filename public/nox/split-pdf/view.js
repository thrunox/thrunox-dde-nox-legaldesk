import { pageNumber } from './plan.js';
import { PREVIEW_PIXELS } from './limits.js';

const { AnnotationMode } = await import('../pdf-local.js' + new URL(import.meta.url).search);

const element = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const scissors = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8 8 12 12M8 16 20 4"/></svg>';

export function renderCanvas(page, canvas, displayScale, pixelLimit, rotation = page.rotate) {
  const unit = page.getViewport({scale: 1, rotation});
  const density = Math.min(devicePixelRatio || 1, 1.75);
  const scale = Math.min(displayScale * density, Math.sqrt(pixelLimit / (unit.width * unit.height)),
    4096 / Math.max(unit.height, unit.width));
  const viewport = page.getViewport({scale, rotation});
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  canvas.style.width = Math.max(1, Math.round(unit.width * displayScale)) + 'px';
  canvas.style.height = Math.max(1, Math.round(unit.height * displayScale)) + 'px';
  return page.render({canvas, viewport, annotationMode: AnnotationMode.DISABLE, background: '#ffffff'});
}

function clearCanvas(canvas) {
  if (!canvas) return;
  canvas.remove();
  canvas.width = canvas.height = 0;
}

export class ThumbnailGrid {
  constructor(root, handlers, scrollRoot = null) {
    this.root = root;
    this.handlers = handlers;
    this.cards = [];
    this.visible = new Set();
    this.running = 0;
    this.observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const card = this.cards[Number(entry.target.dataset.index)];
        if (!card || card.thumb !== entry.target) continue;
        if (entry.isIntersecting) this.visible.add(card);
        else {
          this.visible.delete(card);
          this.release(card);
        }
      }
      this.pump();
    }, {root: scrollRoot, rootMargin: scrollRoot ? '550px 0px' : '240px 0px'});
    this.resizer = new ResizeObserver(() => {
      if (this.width !== this.root.clientWidth) {
        this.width = this.root.clientWidth;
        this.refresh();
      }
    });
    this.resizer.observe(root);
  }

  setDocument(document) {
    this.document = document;
    this.refresh();
  }

  release(card) {
    if (card.job) {
      card.job.cancelled = true;
      card.job.render?.cancel();
    }
    clearCanvas(card.canvas);
    card.canvas = null;
    card.failed = false;
    card.placeholder.hidden = false;
    card.placeholder.textContent = 'Preview pending';
  }

  refresh() {
    for (const card of this.visible) this.release(card);
    this.pump();
  }

  pump() {
    if (!this.document) return;
    while (this.running < 2) {
      const card = [...this.visible].find(item => !item.canvas && !item.job && !item.failed);
      if (!card) break;
      void this.draw(card, this.document);
    }
  }

  async draw(card, doc) {
    const job = {cancelled: false};
    card.job = job;
    this.running++;
    const canvas = element('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    let page;
    try {
      page = await doc.getPage(pageNumber(card.sourceIndex ?? card.index));
      if (job.cancelled) return;
      const rotation = card.rotation ?? page.rotate;
      const viewport = page.getViewport({scale: 1, rotation});
      if (card.sheet) {
        const before = card.thumb.offsetHeight;
        const above = card.thumb.offsetTop + before <= this.root.scrollTop + 12;
        const oldTop = this.root.scrollTop;
        card.thumb.style.aspectRatio = viewport.width + ' / ' + viewport.height;
        if (above) this.root.scrollTop = oldTop + card.thumb.offsetHeight - before;
        this.onLayout?.(oldTop);
      }
      const scale = card.sheet ? card.thumb.clientWidth / viewport.width
        : Math.min((card.thumb.clientWidth - 14) / viewport.width, (card.thumb.clientHeight - 14) / viewport.height);
      if (!(scale > 0)) {
        card.failed = true;
        return;
      }
      job.render = renderCanvas(page, canvas, scale, card.sheet ? PREVIEW_PIXELS : 165_000, rotation);
      await job.render.promise;
      if (job.cancelled) return;
      card.canvas = canvas;
      card.thumb.prepend(canvas);
      card.placeholder.hidden = true;
    } catch {
      if (!job.cancelled) {
        card.failed = true;
        card.placeholder.textContent = 'Preview unavailable';
      }
    } finally {
      if (card.canvas !== canvas) clearCanvas(canvas);
      page?.cleanup();
      card.job = null;
      this.running--;
      this.pump();
    }
  }
}

export class PageGrid extends ThumbnailGrid {
  mount(pageCount) {
    this.observer.disconnect();
    for (const card of this.cards) this.release(card);
    this.visible.clear();
    this.cards = Array.from({length: pageCount}, (_, index) => {
      const number = pageNumber(index);
      const card = element('li', {className: 'sp-card'});
      const thumb = element('button', {type: 'button', className: 'sp-thumb'});
      thumb.dataset.index = index;
      const placeholder = element('span', {className: 'sp-thumb-copy', textContent: 'Preview pending'});
      placeholder.setAttribute('aria-hidden', 'true');
      thumb.append(placeholder);
      thumb.onclick = () => this.handlers[this.extract ? 'pick' : 'preview'](index);
      const meta = element('div', {className: 'sp-page-meta'});
      const group = element('span');
      meta.append(element('strong', {textContent: 'Page ' + number}), group);
      const actions = element('div', {className: 'sp-card-actions'});
      const preview = element('button', {type: 'button', textContent: 'Preview', hidden: true});
      preview.setAttribute('aria-label', 'Preview page ' + number);
      preview.onclick = () => this.handlers.preview(index);
      const cut = element('button', {type: 'button', className: 'sp-cut', hidden: true});
      cut.innerHTML = scissors;
      const cutLabel = element('span');
      cut.append(cutLabel);
      cut.onclick = () => this.handlers.cut(index);
      actions.append(preview, cut);
      card.append(thumb, meta, actions);
      return {card, thumb, placeholder, group, cut, cutLabel, preview, index};
    });
    this.root.replaceChildren(...this.cards.map(item => item.card));
    for (const item of this.cards) this.observer.observe(item.thumb);
  }

  update({mode, selection, boundaries, outputs, busy}) {
    const parts = this.cards.map(() => []);
    const starts = new Set();
    outputs.forEach(({sourcePageIndices}, index) => {
      if (index > 0) starts.add(sourcePageIndices[0]);
      for (const page of sourcePageIndices) parts[page]?.push(index + 1);
    });
    this.extract = mode === 'extract';
    for (const {card, thumb, group, cut, cutLabel, preview, index} of this.cards) {
      const selected = this.extract && selection.has(index);
      const split = boundaries.has(index);
      const number = pageNumber(index);
      const assigned = parts[index];
      card.classList.toggle('is-selected', selected);
      card.classList.toggle('is-group-start', starts.has(index));
      card.classList.toggle('is-omitted', outputs.length > 0 && !assigned.length);
      card.dataset.group = assigned[0] % 2 === 0 ? 'even' : 'odd';
      group.textContent = assigned.length === 1 ? 'Output ' + assigned[0] + (starts.has(index) ? ' starts' : '') : assigned.length > 1
        ? assigned.length + ' outputs' : outputs.length ? 'Excluded' : '';
      group.title = assigned.length > 1 ? 'Outputs ' + assigned.join(', ') : '';
      thumb.setAttribute('aria-label', (this.extract ? 'Select page ' : 'Preview page ') + number);
      if (this.extract) thumb.setAttribute('aria-pressed', String(selected));
      else thumb.removeAttribute('aria-pressed');
      thumb.disabled = preview.disabled = cut.disabled = busy;
      preview.hidden = !this.extract;
      cut.hidden = mode !== 'visual' || index === this.cards.length - 1;
      cut.setAttribute('aria-label', 'Split after page ' + number);
      cut.setAttribute('aria-pressed', String(split));
      cutLabel.textContent = split ? 'Cut after ' + number : 'Split after ' + number;
    }
  }

  jump(index) {
    const card = this.cards[index];
    if (!card) return;
    card.thumb.focus({preventScroll: true});
    card.card.scrollIntoView({block: 'center', behavior: 'instant'});
  }

}

// Both the filmstrip and the continuous document use the bounded canvas queue.
export class PreviewPages extends ThumbnailGrid {
  constructor(root, sheet) {
    super(root, {}, root);
    this.sheet = sheet;
  }

  mount(doc, order, jump) {
    const fragment = document.createDocumentFragment();
    this.cards = Array.from({length: order?.length ?? doc.numPages}, (_, index) => {
      const entry = order?.[index];
      const number = pageNumber(index);
      const thumb = element('div', {className: this.sheet ? 'sp-sheet' : 'sp-mini'});
      thumb.dataset.index = index;
      const placeholder = element('span', {textContent: 'Loading…'});
      thumb.append(placeholder);
      if (this.sheet) {
        thumb.setAttribute('role', 'img');
        thumb.setAttribute('aria-label', 'PDF page ' + number);
        fragment.append(thumb);
      } else {
        const button = element('button', {className: 'sp-jump', type: 'button'});
        button.setAttribute('aria-label', 'Go to page ' + number);
        button.append(thumb, String(number));
        button.onclick = () => jump(index);
        fragment.append(button);
      }
      return {index, thumb, placeholder, sheet:this.sheet,
        sourceIndex: entry?.sourceIndex ?? entry ?? index, rotation:entry?.rotation};
    });
    this.root.append(fragment);
    this.document = doc;
    for (const card of this.cards) this.observer.observe(card.thumb);
  }

  reset() {
    this.document = null;
    this.observer.disconnect();
    for (const card of this.visible) this.release(card);
    this.visible.clear();
    this.cards = [];
    this.root.replaceChildren();
  }
}

export class Preview {
  constructor(elements) {
    this.elements = elements;
    const {dialog, paper, status, next, prev, zoomIn, zoomOut, fit} = elements;
    const layout = element('div', {className:'sp-reader'});
    const rail = element('nav', {className:'sp-rail', id:dialog.id + '-pages'});
    rail.setAttribute('aria-label','Page thumbnails');
    paper.before(status, layout);
    layout.append(rail, paper);
    paper.tabIndex = 0;
    paper.setAttribute('role','region');
    paper.setAttribute('aria-label','PDF pages');
    this.sheets = new PreviewPages(paper, true);
    this.thumbs = new PreviewPages(rail, false);
    this.sheets.onLayout = oldTop => {
      // Keep a requested page selected when an estimated height is corrected.
      if (oldTop === this.jumpTop) this.jumpTop = paper.scrollTop;
      else this.track();
    };
    next.remove();
    prev.textContent = 'Pages';
    prev.setAttribute('aria-label','Toggle page thumbnails');
    prev.setAttribute('aria-controls',rail.id);
    prev.setAttribute('aria-expanded','true');
    prev.onclick = () => {
      this.preservePosition(() => {
        rail.hidden = !rail.hidden;
        prev.setAttribute('aria-expanded',String(!rail.hidden));
      });
      if (!rail.hidden) this.revealThumbnail();
    };
    zoomIn.onclick = () => this.zoom(this.scale * 1.25);
    zoomOut.onclick = () => this.zoom(this.scale / 1.25);
    fit.onclick = () => this.zoom(1);
    paper.addEventListener('scroll', () => this.track(), {passive:true});
    dialog.addEventListener('close', () => { if (!dialog.open) this.close(); });
    dialog.addEventListener('keydown', event => {
      if (!this.viewer || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.go(this.index + (event.key === 'ArrowRight' ? 1 : -1));
      } else if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(event.key)) {
        event.preventDefault();
        const step = paper.clientHeight * .85;
        const offsets = {ArrowUp:-60,ArrowDown:60,PageUp:-step,PageDown:step,Home:-paper.scrollHeight,End:paper.scrollHeight};
        paper.scrollBy(0, offsets[event.key]);
      }
    });
  }

  open(title, index, getDocument, order = null) {
    const {dialog, heading, status, paper} = this.elements;
    if (dialog.open) return;
    this.close();
    const controller = new AbortController();
    this.controller = controller;
    heading.textContent = title;
    status.textContent = 'Loading PDF preview…';
    this.scale = 1;
    this.thumbs.root.hidden = false;
    this.elements.prev.setAttribute('aria-expanded','true');
    paper.style.setProperty('--sp-width','100%');
    this.controls();
    dialog.showModal();
    void getDocument(controller.signal).then(viewer => {
      if (controller.signal.aborted || !dialog.open) {
        viewer.dispose?.();
        return;
      }
      this.viewer = viewer;
      this.order = order;
      this.sheets.mount(viewer.document, order);
      this.thumbs.mount(viewer.document, order, i => this.go(i));
      status.textContent = '';
      this.go(index);
    }).catch(() => {
      if (!controller.signal.aborted && dialog.open) status.textContent = 'The PDF preview could not be opened.';
    });
  }

  controls() {
    const {page, zoomIn, zoomOut, fit} = this.elements;
    const count = this.sheets.cards.length;
    const source = this.sheets.cards[this.index]?.sourceIndex;
    page.textContent = count ? 'Page ' + pageNumber(this.index) + ' of ' + count +
      (this.order ? ' · source page ' + pageNumber(source) : '') : 'Loading…';
    zoomIn.disabled = !count || this.scale >= 3;
    zoomOut.disabled = !count || this.scale <= .5;
    fit.disabled = !count;
  }

  revealThumbnail() {
    const rail = this.thumbs.root;
    const button = rail.children[this.index];
    if (!button || rail.hidden) return;
    const top = button.offsetTop;
    const bottom = top + button.offsetHeight;
    if (top < rail.scrollTop || bottom > rail.scrollTop + rail.clientHeight) {
      rail.scrollTop = top - (rail.clientHeight - button.offsetHeight) / 2;
    }
  }

  select(index) {
    const buttons = this.thumbs.root.children;
    buttons[this.index]?.removeAttribute('aria-current');
    this.index = index;
    buttons[index].setAttribute('aria-current','page');
    this.controls();
    this.revealThumbnail();
  }

  go(index) {
    const card = this.sheets.cards[index];
    if (!card) return;
    const root = this.sheets.root;
    root.scrollTo(0, card.thumb.offsetTop - 12);
    this.jumpTop = root.scrollTop;
    this.select(index);
  }

  track() {
    const {root, cards} = this.sheets;
    if (!cards.length || root.scrollTop === this.jumpTop) return;
    this.jumpTop = null;
    const atEnd = root.scrollHeight > root.clientHeight && root.scrollTop + root.clientHeight >= root.scrollHeight - 2;
    const point = root.scrollTop + Math.min(80, root.clientHeight * .12);
    let i = atEnd ? cards.length - 1 : this.index;
    if (!atEnd) {
      while (i > 0 && cards[i].thumb.offsetTop > point) i--;
      while (i + 1 < cards.length && cards[i+1].thumb.offsetTop <= point) i++;
    }
    if (i !== this.index) this.select(i);
  }

  preservePosition(change) {
    const {root, cards} = this.sheets;
    const anchor = cards[this.index]?.thumb;
    const offset = anchor && (root.scrollTop + 12 - anchor.offsetTop) / anchor.offsetHeight;
    change();
    if (anchor) {
      root.scrollTop = anchor.offsetTop + offset * anchor.offsetHeight - 12;
      this.jumpTop = root.scrollTop;
    }
  }

  zoom(scale) {
    if (!this.viewer) return;
    this.scale = Math.max(.5, Math.min(3, scale));
    this.preservePosition(() => this.sheets.root.style.setProperty('--sp-width', this.scale * 100 + '%'));
    this.sheets.refresh();
    this.controls();
  }

  close() {
    this.controller?.abort();
    this.sheets.reset();
    this.thumbs.reset();
    this.viewer?.dispose?.();
    this.controller = this.viewer = this.order = null;
    this.index = 0;
    this.jumpTop = null;
  }
}
