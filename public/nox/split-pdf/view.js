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
  constructor(root, handlers) {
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
    }, {rootMargin: '240px 0px'});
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
      const scale = Math.min((card.thumb.clientWidth - 14) / viewport.width, (card.thumb.clientHeight - 14) / viewport.height);
      if (!(scale > 0)) {
        card.failed = true;
        return;
      }
      job.render = renderCanvas(page, canvas, scale, 165_000, rotation);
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

export class Preview {
  constructor(elements) {
    this.elements = elements;
    const {dialog, next, prev, zoomIn, zoomOut, fit} = elements;
    next.onclick = () => this.go(this.index + 1);
    prev.onclick = () => this.go(this.index - 1);
    zoomIn.onclick = () => this.zoom(this.scale * 1.25);
    zoomOut.onclick = () => this.zoom(this.scale / 1.25);
    fit.onclick = () => this.zoom(1);
    dialog.addEventListener('close', () => this.close());
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.go(this.index + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
  }

  open(title, index, getDocument, order = null) {
    const {dialog, heading, status} = this.elements;
    if (dialog.open) return;
    const controller = new AbortController();
    this.controller = controller;
    heading.textContent = title;
    status.textContent = 'Loading PDF preview…';
    this.index = index;
    this.order = order;
    this.scale = 1;
    this.controls();
    dialog.showModal();
    void getDocument(controller.signal).then(viewer => {
      if (this.controller !== controller || !dialog.open) {
        viewer.dispose?.();
        return;
      }
      this.viewer = viewer;
      void this.draw();
    }).catch(() => {
      if (this.controller === controller && dialog.open) status.textContent = 'The PDF preview could not be opened.';
    });
  }

  controls() {
    const {page, next, prev, zoomIn, zoomOut, fit} = this.elements;
    const count = this.viewer && (this.order?.length ?? this.viewer.document.numPages);
    page.textContent = count ? 'Page ' + pageNumber(this.index) + ' of ' + count + (this.order ? ' · source page ' + pageNumber(this.sourceIndex()) : '') : 'Loading…';
    prev.disabled = !count || this.index <= 0;
    next.disabled = !count || this.index >= count - 1;
    zoomIn.disabled = !count || this.scale >= 3;
    zoomOut.disabled = !count || this.scale <= .5;
    fit.disabled = !count;
  }

  go(index) {
    if (!this.viewer || index < 0 || index >= (this.order?.length ?? this.viewer.document.numPages) || index === this.index) return;
    this.index = index;
    void this.draw();
  }

  zoom(scale) {
    if (!this.viewer) return;
    this.scale = Math.max(.5, Math.min(3, scale));
    void this.draw();
  }

  sourceIndex() {
    const entry = this.order?.[this.index];
    return entry?.sourceIndex ?? entry ?? this.index;
  }

  async draw() {
    this.controls();
    const {paper, status} = this.elements;
    this.render?.cancel();
    clearCanvas(this.canvas);
    const rendering = {};
    this.generation = rendering;
    status.textContent = 'Rendering page…';
    let page;
    const canvas = element('canvas');
    const number = pageNumber(this.sourceIndex());
    canvas.setAttribute('aria-label', 'Rendered PDF page ' + number);
    this.canvas = canvas;
    try {
      page = await this.viewer.document.getPage(number);
      if (rendering !== this.generation) return;
      const rotation = this.order?.[this.index]?.rotation ?? page.rotate;
      const unit = page.getViewport({scale: 1, rotation});
      const width = Math.max(1, paper.clientWidth - 20);
      const results = renderCanvas(page, canvas, Math.min(width / unit.width * this.scale, 6), PREVIEW_PIXELS, rotation);
      this.render = results;
      await results.promise;
      if (rendering !== this.generation) return;
      paper.append(canvas);
      paper.scrollTo(0, 0);
      status.textContent = '';
    } catch {
      if (rendering === this.generation) status.textContent = 'This page could not be shown.';
    } finally {
      if (rendering !== this.generation || !canvas.isConnected) clearCanvas(canvas);
      page?.cleanup();
    }
  }

  close() {
    this.generation = null;
    this.render?.cancel();
    clearCanvas(this.canvas);
    this.controller?.abort();
    this.viewer?.dispose?.();
    this.render = this.canvas = this.controller = this.viewer = this.order = null;
  }
}
