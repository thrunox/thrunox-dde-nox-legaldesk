import {MAX_PAGES, SplitError, safeFilename, parseRange} from '../split-pdf/plan.js';

export const HISTORY_LIMIT = 50;
export const MODES = ['rearrange', 'extract', 'delete', 'rotate'];
export const rotation = degrees => ((degrees % 360) + 360) % 360;
export const retained = pages => pages.filter(page => !page.deleted);
export const finalRotation = page => rotation(page.originalRotation + page.adjustment);

export function createPages(sourceId, geometry) {
  return geometry.map((box, sourceIndex) => ({
    id: sourceId + '/' + sourceIndex, sourceId, sourceIndex,
    originalRotation: rotation(box[4]), adjustment: 0, deleted: false,
  }));
}

export function selectPages(pages, selected, action, range) {
  const current = retained(pages);
  return new Set(current.filter((page, index) => {
    switch (action) {
      case 'all': return true;
      case 'none': return false;
      case 'invert': return !selected.has(page.id);
      case 'odd': return index % 2 === 0;
      case 'even': return index % 2 === 1;
      case 'range': return range.includes(index);
      default: return selected.has(page.id);
    }
  }).map(page => page.id));
}

export function selectionRange(pages, from, to) {
  return parseRange(from, to, retained(pages).length);
}

function replaceRetained(pages, sequence) {
  let index = 0;
  return pages.map(page => page.deleted ? page : sequence[index++]);
}

export function movePages(pages, ids, destination) {
  const current = retained(pages);
  const group = current.filter(page => ids.has(page.id));
  const others = current.filter(page => !ids.has(page.id));
  if (!group.length || !Number.isInteger(destination) || destination < 0 || destination > others.length) return pages;
  return replaceRetained(pages, [...others.slice(0, destination), ...group, ...others.slice(destination)]);
}

export function moveStep(pages, ids, step) {
  const current = retained(pages);
  const from = step < 0 ? 1 : current.length - 2;
  for (let i = from; i >= 0 && i < current.length; i -= step) {
    const neighbor = i + step;
    if (ids.has(current[i].id) && !ids.has(current[neighbor].id)) {
      [current[i], current[neighbor]] = [current[neighbor], current[i]];
    }
  }
  return replaceRetained(pages, current);
}

export function reorder(pages, original) {
  const current = retained(pages);
  return replaceRetained(pages, original ? current.sort((a,b) => a.sourceIndex - b.sourceIndex) : current.reverse());
}

export function setDeleted(pages, ids, deleted) {
  if (deleted && !retained(pages).some(page => !ids.has(page.id))) {
    throw new SplitError('empty', 'Keep at least one page in the document.');
  }
  return pages.map(page => ids.has(page.id) && page.deleted !== deleted ? {...page, deleted} : page);
}

export function rotatePages(pages, ids, delta) {
  return pages.map(page => ids.has(page.id) && !page.deleted
    ? {...page, adjustment: delta === null ? 0 : rotation(page.adjustment + delta)} : page);
}

export class History {
  constructor(pages, limit = HISTORY_LIMIT) {
    this.pages = pages;
    this.limit = limit;
    this.past = [];
    this.future = [];
  }

  apply(next) {
    if (this.pages.every((page, i) => page.id === next[i].id &&
        page.deleted === next[i].deleted && page.adjustment === next[i].adjustment)) return;
    this.past.push(this.pages);
    if (this.past.length > this.limit) this.past.shift();
    this.pages = next;
    this.future.length = 0;
  }

  undo() {
    if (!this.past.length) return;
    this.future.push(this.pages);
    this.pages = this.past.pop();
  }

  redo() {
    if (!this.future.length) return;
    this.past.push(this.pages);
    this.pages = this.future.pop();
  }
}

export function outputPlan(sourceId, pages, mode, selected, individual, filename, warnings = []) {
  const included = retained(pages).filter(page => mode !== 'extract' || selected.has(page.id));
  if (!included.length) throw new SplitError('empty', 'Select at least one retained page to extract.');
  const groups = mode === 'extract' && individual ? included.map(page => [page]) : [included];
  const outputs = groups.map(group => {
    const name = groups.length === 1 ? filename : safeFilename(
      Array.from(filename.slice(0,-4)).slice(0,30).join('') + '-Page-' + (group[0].sourceIndex + 1));
    return {filename: name, expectedPageCount: group.length, pages: group.map((page, position) => ({
      sourceId, sourceIndex: page.sourceIndex, rotation: finalRotation(page), position,
    }))};
  });
  const plan = {sourceId, outputs, warnings};
  validatePlan(plan, sourceId, pages.length);
  return plan;
}

export function validatePlan(plan, sourceId, count) {
  const invalid = () => { throw new SplitError('plan', 'The page order or rotation is invalid. Review your selection.'); };
  if (!plan || !sourceId || plan.sourceId !== sourceId || !Number.isInteger(count) || count < 1 ||
      count > MAX_PAGES || !Array.isArray(plan.outputs) || !plan.outputs.length || plan.outputs.length > count) invalid();
  const names = new Set();
  const indices = new Set();
  for (const entry of plan.outputs) {
    if (!entry || typeof entry.filename !== 'string' || entry.filename !== safeFilename(entry.filename) ||
        names.has(entry.filename.toLowerCase()) || !Array.isArray(entry.pages) || !entry.pages.length ||
        entry.pages.length > count || entry.expectedPageCount !== entry.pages.length) invalid();
    names.add(entry.filename.toLowerCase());
    for (const [position, page] of entry.pages.entries()) {
      if (!page || page.sourceId !== sourceId || page.position !== position ||
          !Number.isInteger(page.sourceIndex) || page.sourceIndex < 0 || page.sourceIndex >= count ||
          indices.has(page.sourceIndex) || ![0, 90, 180, 270].includes(page.rotation)) invalid();
      indices.add(page.sourceIndex);
    }
  }
}
