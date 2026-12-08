import { zipSync, unzipSync } from './vendor/fflate-0.8.3.js';
import { safeFilename, SplitError, MAX_OUTPUTS } from './plan.js';

export async function buildArchive(outputs, limit) {
  if (outputs.length < 2 || outputs.length > MAX_OUTPUTS) throw new SplitError('zip', 'Select multiple verified files for the ZIP.');
  const entries = Object.create(null);
  const expected = new Map();
  const used = new Set();
  let size = 22;
  const encoder = new TextEncoder();
  for (const {filename, blob} of outputs) {
    const normalized = filename.toLowerCase();
    if (filename !== safeFilename(filename) || used.has(normalized) || !(blob instanceof Blob) || !blob.size) {
      throw new SplitError('zip', 'A ZIP entry is invalid.');
    }
    // STORE adds 76 bytes and two copies of each UTF-8 filename.
    size += blob.size + 76 + 2 * encoder.encode(filename).length;
    if (size > limit) throw new SplitError('limit', 'The complete ZIP exceeds the archive limit. Download PDFs individually.');
    used.add(normalized);
    expected.set(filename, blob.size);
    entries[filename] = new Uint8Array(await blob.arrayBuffer());
  }
  const data = zipSync(entries, {level: 0, mtime: new Date(2000, 0, 1)});
  if (data.byteLength > limit) throw new SplitError('limit', 'The complete ZIP exceeds the archive limit. Download PDFs individually.');
  unzipSync(data, {filter(entry) {
    if (entry.compression !== 0 || expected.get(entry.name) !== entry.originalSize || entry.size !== entry.originalSize) {
      throw new SplitError('zip', 'The ZIP could not be verified. Download PDFs individually.');
    }
    expected.delete(entry.name);
    return false;
  }});
  if (expected.size) throw new SplitError('zip', 'The ZIP is incomplete. Download PDFs individually.');
  return new Blob([data], {type: 'application/zip'});
}
