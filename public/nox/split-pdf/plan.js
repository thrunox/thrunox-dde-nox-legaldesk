export const MODES = ['visual', 'custom-ranges', 'fixed-count', 'extract', 'every-page', 'odd-even'];
export const MAX_PAGES = 300;
export const MAX_OUTPUTS = 300;
export const MAX_GENERATED_PAGES = 600;
const MAX_STEM_LENGTH = 140;
const punctuation = /[<>:"/\\|?*\p{Cc}\p{Bidi_Control}]/gu;
const reserved = /^(?:CON|PRN|AUX|NUL|COM[0-9¹²³]|LPT[0-9¹²³])(?:\.|$)/i;

export class SplitError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export function positiveInteger(value) {
  if (!/^\d+$/.test(String(value))) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

export const pageNumber = index => index + 1;

export function pageIndex(value, pageCount) {
  const number = positiveInteger(value);
  return number !== null && number <= pageCount ? number - 1 : null;
}

function sequence(length, start = 0) {
  return Array.from({length}, (_, index) => start + index);
}

export function parseRange(from, to, pageCount) {
  const start = pageIndex(from, pageCount);
  const end = pageIndex(to, pageCount);
  if (start === null || end === null || start > end) return null;
  return sequence(end - start + 1, start);
}

export function splitAtBoundaries(pageCount, boundaries) {
  const cuts = [...new Set(boundaries)].sort((left, right) => left - right);
  if (!cuts.length || cuts.some(cut => !Number.isInteger(cut) || cut < 0 || cut >= pageCount - 1)) {
    throw new SplitError('visual', pageCount < 2 ? 'This PDF has one page. Choose Extract pages or Every page.' : 'Add at least one boundary between two pages.');
  }
  let start = 0;
  return [...cuts, pageCount - 1].map(end => {
    const range = sequence(end - start + 1, start);
    start = end + 1;
    return range;
  });
}

export function fixedGroups(pageCount, size) {
  const integer = positiveInteger(size);
  if (integer === null) throw new SplitError('fixed-count', 'Enter a positive whole number for pages per output file.');
  const step = Math.min(integer, pageCount);
  return sequence(Math.ceil(pageCount / step)).map(index => {
    const start = index * step;
    return sequence(Math.min(step, pageCount - start), start);
  });
}

export function extractGroups(pageCount, selection, individual) {
  const indices = [...new Set(selection)].sort((left, right) => left - right);
  if (!indices.length) throw new SplitError('extract', 'Select at least one page to extract.');
  if (indices.some(index => !Number.isInteger(index) || index < 0 || index >= pageCount)) {
    throw new SplitError('extract', 'The selection contains a page outside this document.');
  }
  return individual ? indices.map(index => [index]) : [indices];
}

export function individualGroups(pageCount) {
  return sequence(pageCount).map(index => [index]);
}

export function parityGroups(pageCount, option) {
  const all = sequence(pageCount);
  const odd = {label: 'Odd-Pages', sourcePageIndices: all.filter(index => index % 2 === 0)};
  const even = {label: 'Even-Pages', sourcePageIndices: all.filter(index => index % 2 === 1)};
  if (!['odd', 'even', 'both'].includes(option)) throw new SplitError('odd-even', 'Choose odd pages, even pages, or both.');
  const entries = (option === 'both' ? [odd, even] : [option === 'odd' ? odd : even]).filter(entry => entry.sourcePageIndices.length);
  if (!entries.length) throw new SplitError('odd-even', 'This PDF has no even-numbered pages.');
  return entries;
}

const utf8 = new TextEncoder();

function clipName(name, limit = MAX_STEM_LENGTH) {
  let bytes = 0;
  let result = '';
  for (const character of name) {
    bytes += utf8.encode(character).length;
    if (bytes > limit) break;
    result += character;
  }
  return result.replace(/[. ]+$/g, '');
}

export function safeStem(value, extension = 'pdf') {
  let name = String(value ?? '').normalize('NFC').replace(punctuation, '_').trim();
  name = name.replace(/^\.+|[. ]+$/g, '');
  if (name.toLowerCase().endsWith('.' + extension)) name = name.slice(0, -(extension.length + 1));
  return clipName((reserved.test(name) ? '_' : '') + name);
}

export function safeFilename(value, extension = 'pdf', fallback = 'Document') {
  return (safeStem(value, extension) || fallback) + '.' + extension;
}

function unusedName(stem, used) {
  const base = safeStem(stem) || 'Document';
  let filename = base + '.pdf';
  for (let suffix = 2; used.has(filename.toLowerCase()); suffix++) {
    const ending = '-' + suffix;
    filename = clipName(base, MAX_STEM_LENGTH - ending.length) + ending + '.pdf';
  }
  used.add(filename.toLowerCase());
  return filename;
}

const padded = number => String(number).padStart(2, '0');

export function pageList(indices, format = pageNumber, separator = ', ') {
  const groups = [];
  let start = 0;
  for (let end = 0; end < indices.length; end++) {
    if (indices[end + 1] === indices[end] + 1) continue;
    const from = format(indices[start]);
    const to = format(indices[end]);
    groups.push(end === start ? String(from) : from + '–' + to);
    start = end + 1;
  }
  return groups.join(separator);
}

export function summarizePlan(outputs, pageCount) {
  const used = new Set();
  let generated = 0;
  for (const {sourcePageIndices} of outputs) {
    generated += sourcePageIndices.length;
    for (const index of sourcePageIndices) used.add(index);
  }
  const omitted = sequence(pageCount).filter(index => !used.has(index));
  return {files: outputs.length, included: used.size, excluded: omitted.length, generated, duplicates: generated - used.size, omitted};
}

export function validateSplitPlan(plan, documentId, pageCount, {requireConsent = true} = {}) {
  if (!Number.isInteger(pageCount) || pageCount < 1 || pageCount > MAX_PAGES ||
      !plan || plan.sourceDocumentId !== documentId || typeof documentId !== 'string' || !documentId ||
      !MODES.includes(plan.mode) || !Array.isArray(plan.outputs) || !plan.outputs.length || plan.outputs.length > MAX_OUTPUTS) {
    throw new SplitError('plan', 'Create a valid plan for the current PDF.');
  }
  const names = new Set();
  const ids = new Set();
  let total = 0;
  for (const output of plan.outputs) {
    const {id, filename, sourcePageIndices} = output ?? {};
    if (typeof id !== 'string' || !id || ids.has(id) || typeof filename !== 'string' ||
        filename !== safeFilename(filename) || names.has(filename.toLowerCase()) ||
        !Array.isArray(sourcePageIndices) || !sourcePageIndices.length || sourcePageIndices.length > pageCount ||
        Array.from(sourcePageIndices).some((index, i) => !Number.isInteger(index) || index < 0 || index >= pageCount || (i > 0 && index <= sourcePageIndices[i - 1]))) {
      throw new SplitError('plan', 'An output has an invalid name or page list.');
    }
    total += sourcePageIndices.length;
    if (total > MAX_GENERATED_PAGES) throw new SplitError('limit', 'This plan exceeds the limit of ' + MAX_GENERATED_PAGES + ' generated pages.');
    names.add(filename.toLowerCase());
    ids.add(id);
  }
  const summary = summarizePlan(plan.outputs, pageCount);
  if (summary.duplicates && (plan.mode !== 'custom-ranges' || (requireConsent && plan.allowOverlap !== true))) {
    throw new SplitError('overlap', 'Confirm that overlapping ranges may repeat pages across separate files.');
  }
  return summary;
}

function groupsFor(mode, options, pageCount) {
  switch (mode) {
    case 'visual': return splitAtBoundaries(pageCount, options.boundaries).map(sourcePageIndices => ({sourcePageIndices}));
    case 'fixed-count': return fixedGroups(pageCount, options.fixedSize).map(sourcePageIndices => ({sourcePageIndices}));
    case 'extract': return extractGroups(pageCount, options.selection, options.individual).map(sourcePageIndices => ({sourcePageIndices}));
    case 'every-page': return individualGroups(pageCount).map(sourcePageIndices => ({sourcePageIndices}));
    case 'odd-even': return parityGroups(pageCount, options.parity);
    case 'custom-ranges': {
      if (!options.ranges.length || options.ranges.length > MAX_OUTPUTS) {
        throw new SplitError('ranges', 'Add between 1 and ' + MAX_OUTPUTS + ' ranges.');
      }
      return options.ranges.map(({id, from, to, name}, index) => {
        const sourcePageIndices = parseRange(from, to, pageCount);
        if (!sourcePageIndices) throw new SplitError('range', 'Range ' + (index + 1) + ' needs whole page numbers from 1 to ' + pageCount + ', with From no greater than To.');
        return {id, name, sourcePageIndices};
      });
    }
    default: throw new SplitError('mode', 'Choose a splitting method.');
  }
}

export function createSplitPlan(source, mode, options) {
  const {id: sourceDocumentId, pageCount, name} = source;
  if (!Number.isInteger(pageCount) || pageCount < 1 || pageCount > MAX_PAGES) {
    throw new SplitError('limit', 'This workspace supports 1 to ' + MAX_PAGES + ' source pages.');
  }
  const prefix = safeStem(options.prefix) || safeStem(name) || 'Document';
  const names = new Set();
  const outputs = groupsFor(mode, options, pageCount).map(({id = '', name, label, sourcePageIndices}, index) => {
    id ||= 'part-' + (index + 1);
    const custom = safeStem(options.names?.[id] || name);
    let suffix = label || 'Part-' + padded(index + 1);
    if (!label && options.naming === 'pages') {
      suffix = (sourcePageIndices.length === 1 ? 'Page-' : 'Pages-') +
        pageList(sourcePageIndices, page => padded(pageNumber(page)), '_').replaceAll('–', '-');
      if (suffix.length > 75) suffix = 'Selection-' + sourcePageIndices.length + '-Pages';
    }
    const fitPrefix = clipName(prefix, MAX_STEM_LENGTH - suffix.length - 1);
    return {id, filename: unusedName(custom || fitPrefix + '-' + suffix, names), sourcePageIndices};
  });
  const plan = {sourceDocumentId, mode, outputs, allowOverlap: options.allowOverlap === true, warnings: []};
  const summary = validateSplitPlan(plan, sourceDocumentId, pageCount, {requireConsent: false});
  if (summary.duplicates) plan.warnings.push('Some source pages appear in more than one output.');
  if (summary.excluded) plan.warnings.push('Some source pages are omitted.');
  return {plan, summary};
}
