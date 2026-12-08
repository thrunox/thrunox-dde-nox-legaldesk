export const MOBILE_LIMIT = {sourceBytes: 25_000_000, outputBytes: 44_000_000, zipBytes: 45_000_000};
export const DESKTOP_LIMIT = {sourceBytes: 50_000_000, outputBytes: 99_000_000, zipBytes: 100_000_000};
export const MAX_IMAGE_PIXELS = 32_000_000;
export const MAX_PAGE_POINTS = 14_400;
export const PREVIEW_PIXELS = 3_000_000;
export const INSPECTION_TIMEOUT = 25_000;
export const JOB_TIMEOUT = 180_000;

export const formatBytes = bytes => {
  if (bytes < 1_000) return bytes + ' B';
  return bytes < 1_000_000 ? (bytes / 1_000).toFixed(1) + ' KB' : (bytes / 1_000_000).toFixed(2) + ' MB';
};

export const safetyMessages = {
  signature: 'This document contains a digital signature or certification. Splitting it may invalidate the original signature. Please retain the original signed document and use an unsigned copy.',
  'signature-field': 'This PDF contains a signature field. Use a copy without signature fields to protect the original document structure.',
  encrypted: 'This PDF is encrypted or has document permission restrictions. Choose a permitted, unencrypted copy.',
  form: 'This PDF contains interactive form fields or XFA. Use a copy prepared for page extraction to protect its field values and appearance.',
  annotation: 'This PDF contains annotations or links. This workspace blocks splitting when their content or destinations could change.',
  attachment: 'This PDF contains embedded files or associated documents. Use a permitted copy where page extraction preserves the information you need.',
  active: 'This PDF contains document actions or interactive media. Choose a copy without these features.',
  structure: 'This PDF uses advanced document features that this workspace cannot reliably preserve, such as layers or article threads.',
  unreadable: 'Could not reliably inspect this PDF. Choose a readable, supported PDF.',
  dimensions: 'A page exceeds the workspace’s supported size or has invalid page dimensions.',
  image: 'An embedded image exceeds the 32-megapixel preview limit or has invalid dimensions.',
  resources: 'This PDF exceeds the workspace’s document complexity limit.',
  pages: 'Choose a PDF with 1 to 300 pages.',
};

export const documentFeatureWarning = 'Bookmarks, page labels, metadata, and document accessibility structure may change in the split copies. Review the outputs and keep the original.';
