const TOOLS = [
  // Organize (6)
  { id: 'merge', name: 'Merge PDF', group: 'Organize', url: '/nox/#tool-merge', kw: 'combine join', glow: 'rgba(59,130,246,0.52)', desc: 'Combine multiple PDF files into one organized document.' },
  { id: 'split', name: 'Split PDF', group: 'Organize', url: '/nox/split-pdf/', kw: 'separate ranges', glow: 'rgba(239,68,68,0.48)', desc: 'Divide a PDF into separate files using selected pages or ranges.' },
  { id: 'rearrange', name: 'Rearrange', group: 'Organize', url: '/nox/organize/?mode=rearrange', kw: 'sort reorder', glow: 'rgba(245,158,11,0.5)', desc: 'Reorder PDF pages using a simple drag-and-drop interface.' },
  { id: 'extract', name: 'Extract Pages', group: 'Organize', url: '/nox/organize/?mode=extract', kw: 'separate ranges', glow: 'rgba(16,185,129,0.48)', desc: 'Select specific pages and save them as a separate PDF document.' },
  { id: 'delete', name: 'Delete Pages', group: 'Organize', url: '/nox/organize/?mode=delete', kw: 'remove', glow: 'rgba(244,63,94,0.5)', desc: 'Remove unwanted pages from a PDF without changing remaining content.' },
  { id: 'rotate', name: 'Rotate Pages', group: 'Organize', url: '/nox/organize/?mode=rotate', kw: 'orientation', glow: 'rgba(20,184,166,0.5)', desc: 'Correct the orientation of individual or multiple PDF pages.' },

  // Legal (6)
  { id: 'pagination', name: 'Pagination', group: 'Legal', url: '/nox/prepare/?tool=pagination', kw: 'page numbers', glow: 'rgba(245,158,11,0.5)', desc: 'Add sequential page numbers to legal documents and case bundles.' },
  { id: 'auto-index', name: 'Auto Index', group: 'Legal', url: '/nox/prepare/?tool=index', kw: 'legal index contents', glow: 'rgba(59,130,246,0.5)', desc: 'Automatically generate an organized document index with page references.' },
  { id: 'annexures', name: 'Annexures', group: 'Legal', url: '/nox/prepare/?tool=annexures', kw: 'attachments dividers', glow: 'rgba(234,179,8,0.52)', desc: 'Organize and label supporting documents as annexures for submissions.' },
  { id: 'bookmarks', name: 'Bookmarks', group: 'Legal', url: '/nox/prepare/?tool=bookmarks', kw: 'outlines', glow: 'rgba(239,68,68,0.46)', desc: 'Add navigation bookmarks to quickly access important PDF sections.' },
  { id: 'rebuild-index', name: 'Rebuild Index', group: 'Legal', url: '/nox/prepare/?tool=rebuild', kw: 'refresh update ranges', glow: 'rgba(16,185,129,0.5)', desc: 'Refresh the open bundle after moving, adding or removing sections.' },
  { id: 'court', name: 'Court Formatting', group: 'Legal', url: '/nox/prepare/?tool=court', kw: 'court filing margins text', glow: 'rgba(200,150,65,0.56)', desc: 'Review page sizes, rotation, margins, text and bookmarks for filing.' },

  // Convert (4)
  { id: 'img-to-pdf', name: 'Image to PDF', group: 'Convert', url: '/nox/convert/?tool=image-to-pdf', kw: 'jpg jpeg png webp', glow: 'rgba(56,189,248,0.52)', desc: 'Combine images into a PDF in the order you choose.' },
  { id: 'pdf-to-img', name: 'PDF to Image', group: 'Convert', url: '/nox/convert/?tool=pdf-to-image', kw: 'jpg jpeg png', glow: 'rgba(16,185,129,0.48)', desc: 'Save PDF pages as crisp PNG or JPEG images.' },
  { id: 'doc-to-pdf', name: 'DOC to PDF', group: 'Convert', url: '/nox/convert/?tool=doc-to-pdf', kw: 'word docx', glow: 'rgba(245,158,11,0.5)', desc: 'Create a reflowed PDF from Word document text.' },
  { id: 'pdf-to-doc', name: 'PDF to DOC', group: 'Convert', url: '/nox/convert/?tool=pdf-to-doc', kw: 'word docx', glow: 'rgba(59,130,246,0.52)', desc: 'Export editable text or page images to Word (.docx).' },

  // OCR & Search (2)
  { id: 'ocr', name: 'OCR', group: 'OCR & Search', url: '/nox/ocr/?tool=ocr', kw: 'recognition scanned text word docx', glow: 'rgba(16,185,129,0.52)', desc: 'Recognize printed English text from scans into editable Word (.docx).' },
  { id: 'searchable-pdf', name: 'Searchable PDF', group: 'OCR & Search', url: '/nox/ocr/?tool=searchable-pdf', kw: 'ocr recognition scanned text', glow: 'rgba(99,102,241,0.5)', desc: 'Convert scanned PDFs into searchable, selectable text documents.' },

  // Security (2)
  { id: 'protect', name: 'Protect PDF', group: 'Security', url: '/nox/security/?tool=protect', kw: 'password encrypt lock secure', glow: 'rgba(245,158,11,0.56)', desc: 'Lock a PDF with an AES-256 password and optional permissions.' },
  { id: 'unlock', name: 'Unlock PDF', group: 'Security', url: '/nox/security/?tool=unlock', kw: 'password decrypt remove open', glow: 'rgba(16,185,129,0.52)', desc: 'Remove the password from a PDF you have permission to open.' },

  // Optimize (2)
  { id: 'compress', name: 'Compress PDF', group: 'Optimize', url: '/nox/optimize/?tool=compress', kw: 'size reduce shrink', glow: 'rgba(249,115,22,0.52)', desc: 'Reduce PDF file size for easier sharing, uploading and storage.' },
  { id: 'watermark', name: 'Watermark', group: 'Optimize', url: '/nox/optimize/?tool=watermark', kw: 'overlay stamp draft edit', glow: 'rgba(168,85,247,0.5)', desc: 'Add text or image watermarks to PDF pages.' },

  // Review (2)
  { id: 'compare', name: 'Compare PDF', group: 'Review', url: '/nox/review/?tool=compare', kw: 'diff changes revisions', glow: 'rgba(56,189,248,0.5)', desc: 'Compare two versions of a PDF to identify changes and differences.' },
  { id: 'hash', name: 'Verify File Hash', group: 'Review', url: '/nox/review/?tool=hash', kw: 'sha-256 sha256 checksum integrity', glow: 'rgba(59,130,246,0.54)', desc: 'Generate or compare a file’s SHA-256 hash to verify integrity.' },
];

const GROUPS = ['All', 'Organize', 'Legal', 'Convert', 'OCR & Search', 'Security', 'Optimize', 'Review'];
const $ = id => document.getElementById(id);

let activeGroup = 'All';

// Shared Dark/Light theme synced via /shared/theme.js
$('toolsApp').dataset.theme = document.documentElement.dataset.theme || 'dark';

function bindTilt(target, surface) {
  if (!matchMedia('(hover: hover)').matches) return;
  target.addEventListener('pointermove', e => {
    const r = target.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    surface.style.setProperty('--ry', (px * 22).toFixed(2) + 'deg');
    surface.style.setProperty('--rx', (-py * 22).toFixed(2) + 'deg');
  });
  target.addEventListener('pointerleave', () => {
    surface.style.setProperty('--rx', '0deg');
    surface.style.setProperty('--ry', '0deg');
  });
}

function buildTabs() {
  const tabs = $('toolTabs');
  tabs.replaceChildren(...GROUPS.map(group => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = group;
    const n = group === 'All' ? TOOLS.length : TOOLS.filter(t => t.group === group).length;
    b.dataset.count = String(n);
    b.setAttribute('aria-pressed', String(group === activeGroup));
    b.onclick = () => { activeGroup = group; render(); };
    return b;
  }));
}

function render() {
  const q = $('toolQuery').value.toLowerCase().trim();
  $('clearToolQuery').hidden = !q;
  const terms = q ? q.split(/\s+/) : [];
  for (const b of $('toolTabs').children) {
    b.setAttribute('aria-pressed', String(b.textContent === activeGroup));
  }
  const matches = TOOLS.filter(t =>
    (activeGroup === 'All' || t.group === activeGroup) &&
    terms.every(term => `${t.name} ${t.group} ${t.kw} ${t.desc}`.toLowerCase().includes(term))
  );
  $('toolsHeading').textContent = activeGroup === 'All' ? 'PDF Tools' : activeGroup;
  $('toolsCount').textContent = `${matches.length} tool${matches.length === 1 ? '' : 's'} · processed on your device`;
  $('toolsEmpty').hidden = matches.length > 0;

  $('toolsGrid').replaceChildren(...matches.map((tool, i) => {
    const a = document.createElement('a');
    a.className = 'tool-app';
    a.href = tool.url;
    a.style.setProperty('--i', String(i));
    a.style.setProperty('--glow', tool.glow);

    const wrap = document.createElement('div');
    wrap.className = 'tool-icon-wrap';
    const img = document.createElement('img');
    img.src = `icons/${tool.id}.webp?v=t2`;
    img.alt = '';
    img.loading = 'eager';
    img.width = 122;
    img.height = 122;
    wrap.append(img);

    const name = document.createElement('span');
    name.className = 'tool-name';
    name.textContent = tool.name;

    const desc = document.createElement('span');
    desc.className = 'tool-desc';
    desc.textContent = tool.desc;

    a.append(wrap, name, desc);
    bindTilt(a, wrap);
    return a;
  }));
}

$('toolQuery').oninput = render;
$('clearToolQuery').onclick = () => { $('toolQuery').value = ''; render(); $('toolQuery').focus(); };
$('resetToolSearch').onclick = () => { $('toolQuery').value = ''; activeGroup = 'All'; render(); $('toolQuery').focus(); };
window.addEventListener('keydown', e => {
  const tag = document.activeElement?.tagName;
  if ((e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault(); $('toolQuery').focus(); $('toolQuery').select();
  } else if (e.key === 'Escape' && document.activeElement === $('toolQuery') && $('toolQuery').value) {
    $('toolQuery').value = ''; render();
  }
});

const initialGroup = new URLSearchParams(location.search).get('group');
if (initialGroup && GROUPS.includes(initialGroup)) activeGroup = initialGroup;
buildTabs();
render();
