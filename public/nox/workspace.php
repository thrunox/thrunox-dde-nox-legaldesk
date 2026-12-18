<?php
$mobileIcons = [
    'menu' => '<path d="M3 6h18M3 12h18M3 18h18"/>',
    'back' => '<path d="m12 5-7 7 7 7M5 12h15"/>',
    'account' => '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    'info' => '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    'help' => '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.3 1.8C12.5 12 12 12 12 14m0 3h.01"/>',
    'home' => '<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
    'stamp' => '<path d="M4 16v-2a2 2 0 0 1 2-2h4l-1-5a3 3 0 0 1 6 0l-1 5h4a2 2 0 0 1 2 2v2zm1 4h14"/>',
    'sign' => '<path d="M10 4H4v16h16v-6M8 15l1-4L18 2l4 4-9 9-5 1z"/>',
    'folder' => '<path d="M3 5h7l2 3h9v12H3z"/>',
    'track' => '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    'pdf' => '<path d="M6 2h8l5 5v15H6zM14 2v6h5M9 12h6m-6 4h6"/>',
    'merge' => '<path d="M6 2h8l4 4v9M6 2v15h5m3-15v5h5M3 6v15h8m5-4h6m-3-3v6"/>',
    'split' => '<circle cx="5.5" cy="5.5" r="2.5"/><circle cx="5.5" cy="18.5" r="2.5"/><path d="m8 7 13 13M8 17 21 4"/>',
    'layers' => '<path d="m12 2 10 6-10 6L2 8zm-9 10 9 5 9-5M3 16l9 5 9-5"/>',
    'copy' => '<path d="M3 6h3m12 0h3v15H7V6h4m0-4h6v7h-6z"/>',
    'delete' => '<path d="M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7"/>',
    'rotate' => '<path d="M4 10a8 8 0 1 1 2 8m-2-8V4m0 6h6"/>',
    'list' => '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    'bookmark' => '<path d="M6 3h12v18l-6-4-6 4z"/>',
    'legal' => '<path d="M12 3v17M8 20h8M3 7h18M6 7l-3 7h6zm12 0-3 7h6z"/>',
    'scan' => '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M7 12h10"/>',
    'search' => '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
    'download' => '<path d="M12 3v12m-4-4 4 4 4-4M4 15v5h16v-5"/>',
    'upload' => '<path d="M12 15V3M8 7l4-4 4 4M4 15v5h16v-5"/>',
    'hash' => '<path d="m10 3-4 18m12-18-4 18M4 9h17M3 15h17"/>',
    'numbered' => '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h8M8 11h8m-6 5 2-1v4m-2 0h4"/>',
    'photo-stack' => '<rect x="6" y="3" width="15" height="15" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h12M6 15l5-5 3 3 3-3 4 4"/><circle cx="16" cy="7" r="1"/>',
    'photo-page' => '<path d="M5 2h10l4 4v16H5zM14 2v6h5M8 15l3-3 5 5H8z"/>',
    'image' => '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1"/><path d="m4 17 5-4 3 3 4-5 4 5"/>',
    'flow' => '<circle cx="12" cy="4" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="m11 6-5 11m7-11 5 11"/>',
    'check' => '<path d="m5 12 4 4L19 6"/>',
    'next' => '<path d="m9 6 6 6-6 6"/>',
    'grid' => '<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
];
$mobileIcon = static fn(string $name): string => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . $mobileIcons[$name] . '</svg>';
require __DIR__ . '/tool-info.php';
$mobileGroups = [
    'Organize' => ['Organize Documents', [
        ['Merge PDF', 'merge', 'merge', 'combine join'],
        ['Split PDF', 'split', '/nox/split-pdf/', 'separate ranges'],
        ['Rearrange', 'layers', '/nox/organize/?mode=rearrange', 'sort reorder'],
        ['Extract Pages', 'copy', '/nox/organize/?mode=extract', 'separate ranges'],
        ['Delete Pages', 'delete', '/nox/organize/?mode=delete', 'remove'],
        ['Rotate Pages', 'rotate', '/nox/organize/?mode=rotate', 'orientation'],
    ]],
    'Legal' => ['Legal Document Preparation', [
        ['Pagination', 'list', '/nox/prepare/?tool=pagination', 'page numbers'],
        ['Auto Index', 'list', '/nox/prepare/?tool=index', 'legal index indexing contents'],
        ['Annexures', 'pdf', '/nox/prepare/?tool=annexures', 'attachments dividers'],
        ['Bookmarks', 'bookmark', '/nox/prepare/?tool=bookmarks', 'outlines'],
        ['Rebuild Index', 'copy', '/nox/prepare/?tool=rebuild', 'regenerate refresh update ranges'],
        ['Court Formatting', 'legal', '/nox/prepare/?tool=court', 'court filing checks size rotation margins text'],
    ]],
    'Convert' => ['Convert Documents', [
        ['Image to PDF', 'image', '/nox/convert/?tool=image-to-pdf', 'jpg jpeg png webp'],
        ['PDF to Image', 'image', '/nox/convert/?tool=pdf-to-image', 'jpg jpeg png'],
        ['DOC to PDF', 'pdf', '/nox/convert/?tool=doc-to-pdf', 'word docx'],
        ['PDF to DOC', 'pdf', '/nox/convert/?tool=pdf-to-doc', 'word docx'],
    ]],
    'OCR & Search' => ['OCR & Search', [
        ['OCR', 'scan', '', 'recognition scanned extract text'],
        ['Searchable PDF', 'search', '', 'ocr recognition scanned text'],
    ]],
    'Edit & Optimize' => ['Edit & Optimize', [
        ['Compress PDF', 'layers', '/nox/optimize/?tool=compress', 'size reduce optimize shrink'],
        ['Watermark', 'stamp', '/nox/optimize/?tool=watermark', 'overlay stamp draft edit'],
    ]],
    'Review & Verify' => ['Review & Verify', [
        ['Compare PDF', 'copy', '/nox/review/?tool=compare', 'diff changes revisions review'],
        ['Verify File Hash', 'hash', '/nox/review/?tool=hash', 'sha-256 sha256 checksum integrity'],
    ]],
];
$mobileTools = [];
foreach ($mobileGroups as $category => [$heading, $tools]) {
    $tools = array_map($withToolDescription, $tools);
    $mobileGroups[$category] = [$heading, $tools];
    foreach ($tools as $tool) {
        $mobileTools[$tool[0]] = $tool;
    }
}
$previewGuides = [
];
$toolSummaries = [
    'Merge PDF' => 'Combine files in your chosen order.',
    'Split PDF' => 'Separate a PDF by page range.',
    'Rearrange' => 'Drag pages into a new order.',
    'Extract Pages' => 'Save selected pages as a new PDF.',
    'Delete Pages' => 'Remove unwanted pages.',
    'Rotate Pages' => 'Turn sideways pages upright.',
    'Pagination' => 'Add page numbers and skip covers.',
    'Auto Index' => 'Build a linked table of contents.',
    'Annexures' => 'Add labels and divider sheets.',
    'Bookmarks' => 'Create links to key pages.',
    'Rebuild Index' => 'Refresh links after page changes.',
    'Court Formatting' => 'Check margins, rotation and page size.',
    'Image to PDF' => 'Turn photos or scans into one PDF.',
    'PDF to Image' => 'Save pages as PNG or JPEG files.',
    'DOC to PDF' => 'Create a PDF from Word text.',
    'PDF to DOC' => 'Save text or page images as DOCX.',
    'OCR' => 'Extract text from scanned pages.',
    'Searchable PDF' => 'Make text in scans searchable.',
    'Compress PDF' => 'Reduce the file size for sharing.',
    'Watermark' => 'Mark pages as draft or confidential.',
    'Compare PDF' => 'Find changes between two versions.',
    'Verify File Hash' => 'Match a file to its SHA-256 checksum.',
];
$mobileToolCard = static function (array $tool, ?string $label = null, bool $catalog = false) use ($mobileIcon, $previewGuides, $toolInfoTooltip, $toolSummaries): void {
    [$name, $icon, $action, $keywords] = $tool;
    if (!$catalog) {
        $icon = ['Pagination'=>'numbered', 'Image to PDF'=>'photo-stack', 'PDF to Image'=>'photo-page'][$name] ?? $icon;
    }
    $directTool = str_starts_with($action, '/nox/review/?tool=') || str_starts_with($action, '/nox/optimize/?tool=') || str_starts_with($action, '/nox/convert/?tool=') || str_starts_with($action, '/nox/organize/?mode=') || str_starts_with($action, '/nox/prepare/?tool=');
    $status = $directTool ? 'Available' : match ($action) {
        'merge' => '',
        '/nox/split-pdf/' => 'Available',
        '' => 'Upcoming',
        default => 'Preview',
    };
    $url = $directTool ? $action : match ($action) {
        'merge' => '#tool-merge',
        '/nox/split-pdf/' => $action,
        default => '',
    };
    ?>
    <div class="noxm-tool-slot" data-nox-tool-search="<?= htmlspecialchars("$name $keywords " . ($toolSummaries[$name] ?? '')) ?>">
    <?php if ($url): ?><a class="noxm-tool" href="<?= htmlspecialchars($url) ?>">
    <?php elseif ($action): ?>
      <?php [$toolName, $summary, $note] = $previewGuides[$action]; ?>
      <button class="noxm-tool" type="button" data-nox-preview="<?= htmlspecialchars($action) ?>"
        data-tool-name="<?= htmlspecialchars($toolName) ?>" data-tool-summary="<?= htmlspecialchars($summary) ?>"
        data-tool-status-note="<?= htmlspecialchars($note) ?>">
    <?php else: ?><div class="noxm-tool"><?php endif; ?>
      <?= $mobileIcon($icon) ?>
      <span><?= htmlspecialchars($label ?? $name) ?></span>
      <?php if ($catalog): ?>
        <small><?= htmlspecialchars($toolSummaries[$name] ?? $tool['description']) ?></small>
        <?php if (!$url): ?><span class="kit-soon"><?= htmlspecialchars($status) ?></span><?php endif; ?>
      <?php endif; ?>
    <?php if ($url): ?></a><?php elseif ($action): ?></button><?php else: ?></div><?php endif; ?>
    <?php if ($catalog) $toolInfoTooltip($label ?? $name, $tool['description'], $status); ?>
    </div>
    <?php
};
$mobileServices = [
    ['E-Stamp', 'stamp', 'Preview a stamp on a PDF.', 'stamp'],
    ['E-Sign', 'sign', 'Sign a test PDF with Leegality.', 'sign'],
    ['E-Stamp + E-Sign', 'copy', 'Try both steps together.', 'both'],
];
?>
<div class="noxm">
  <header class="noxm-header"><div class="noxm-header-inner">
    <button type="button" id="noxMobileMenu" class="noxm-icon-button" aria-label="Menu" aria-haspopup="dialog"><?= $mobileIcon('menu') ?></button>
    <a id="noxMobileBack" class="noxm-icon-button" href="/nox/" aria-label="Back" hidden><?= $mobileIcon('back') ?></a>
    <div class="noxm-brand">
      <div class="noxm-wordmark"><img src="/1000081988-removebg-preview.png" alt=""><span>Thrunox Systems</span></div>
      <span id="noxMobileTitle">NOX <b>LegalDesk</b></span>
      <small id="noxMobileSubtitle">Digital Document Execution</small>
      <span class="nox-desktop-by">By Thrunox</span>
    </div>
    <a id="noxMobileAccount" class="noxm-icon-button" href="/e-stamp/drafts/" aria-label="Account"><?= $mobileIcon('account') ?></a>
    <button id="noxMobileHelp" class="noxm-icon-button" type="button" aria-label="Help with PDF tools" data-open-limits hidden><?= $mobileIcon('help') ?></button>
  </div>
  <nav class="noxm-bottom" aria-label="NOX navigation">
    <a href="#home" data-nox-tab="home" aria-current="page"><?= $mobileIcon('home') ?>Home</a>
    <a href="#nox-tools" data-nox-tab="toolkit"><?= $mobileIcon('folder') ?>PDF Tools</a>
    <a href="/nox/templates/"><?= $mobileIcon('grid') ?>Templates</a>
    <a href="/nox/demo/?mode=upload" data-nox-tab="execute"><?= $mobileIcon('sign') ?>Execute</a>
    <a href="#manage" data-nox-tab="manage"><?= $mobileIcon('track') ?>My Docs</a>
    <a class="nox-desktop-account" href="/e-stamp/drafts/"><?= $mobileIcon('account') ?>Account</a>
  </nav>
  </header>

  <main class="noxm-content">
    <section id="noxMobileHome" data-nox-screen="home" aria-labelledby="noxMobileHomeTitle">
      <div class="noxm-home-mobile">
      <div class="noxm-hero">
        <?php require __DIR__ . '/hero-atmosphere.php'; ?>
        <div class="home-start">
          <p>Execution preview</p>
          <h1 id="noxMobileHomeTitle" tabindex="-1">Start a document</h1>
          <span>Upload a PDF or start with a template.</span>
        </div>
        <div class="home-actions">
          <a href="/nox/demo/?mode=upload"><?= $mobileIcon('upload') ?> Upload PDF</a>
          <a href="/nox/templates/"><?= $mobileIcon('grid') ?> Templates</a>
        </div>
      </div>

      <div class="noxm-heading-row">
        <h2 class="noxm-section-title">PDF tools</h2>
        <a href="#nox-tools">View all <?= $mobileIcon('next') ?></a>
      </div>
      <div class="noxm-tool-grid noxm-shortcuts">
        <?php foreach (['Merge PDF', 'Split PDF', 'Pagination', 'Auto Index', 'Image to PDF', 'PDF to Image'] as $name) {
            $mobileToolCard($mobileTools[$name], $name === 'Auto Index' ? 'Legal Index' : null);
        } ?>
      </div>
      <div class="noxm-heading-row">
        <h2 class="noxm-section-title" id="noxMobileServices" tabindex="-1">Stamp &amp; sign</h2>
        <span class="home-preview">Preview</span>
      </div>
      <div class="noxm-services">
        <?php foreach ($mobileServices as [$title, $icon, $summary, $flow]): ?>
          <a class="noxm-service" href="/nox/demo/?mode=upload&amp;flow=<?= htmlspecialchars($flow) ?>">
            <?= $mobileIcon($icon) ?>
            <span><strong><?= htmlspecialchars($title) ?></strong><span><?= htmlspecialchars($summary) ?></span></span>
            <?= $mobileIcon('next') ?>
          </a>
        <?php endforeach; ?>
      </div>

      <div class="noxm-hero-actions" aria-label="LegalDesk guides" role="group">
        <button type="button" data-hero-open="explore"><?= $mobileIcon('grid') ?> Explore services</button>
        <button type="button" data-hero-open="workflow"><?= $mobileIcon('flow') ?> How it works</button>
      </div>
      <details class="noxm-overview" id="noxMobileOverview">
        <summary>More about LegalDesk</summary>
        <p class="home-roadmap">Coming soon · Contract management</p>
        <?php
        require __DIR__ . '/hero-explainer.php';
        require __DIR__ . '/../shared/landing/product_tour.php';
        $embeddedLanding = true;
        require __DIR__ . '/../shared/landing/bottom_sections.php';
        ?>
      </details>
      </div>
<?php require __DIR__ . '/desktop-home.php'; ?>
    </section>

    <section data-nox-screen="manage" hidden aria-labelledby="ld-manage">
      <nav class="ld-nav" aria-label="Document workflow">
        <a href="/nox/#nox-tools">01. Prepare</a>
        <a href="/nox/demo/?mode=upload">02. Execute</a>
        <a href="/nox/#manage" aria-current="step">03. Manage</a>
      </nav>
      <div class="noxm-intro">
        <h1 id="ld-manage" tabindex="-1">Document Management Workspace</h1>
        <p>Track, access and manage your document execution activities.</p>
      </div>
      <div class="ld-grid">
        <?php foreach ([
          ['grid', 'Template drafts', 'Continue a document saved in this browser.', '/nox/templates/#drafts', 'Open drafts'],
          ['track', 'Track Documents', 'Monitor execution progress. Saved E-Stamp drafts are available after sign-in.', '/e-stamp/drafts/', 'View drafts'],
          ['download', 'Download Documents', 'Access completed documents.', '/roadmap/', 'View roadmap'],
          ['list', 'Transaction History', 'View previous transactions.', '/roadmap/', 'View roadmap'],
          ['folder', 'Contract Management', 'Manage your contract lifecycle.', '/roadmap/', 'View roadmap']
        ] as [$icon, $name, $summary, $url, $label]): ?>
          <article>
            <?= $mobileIcon($icon) ?>
            <h2><?= $name ?></h2>
            <p><?= $summary ?></p>
            <small><?= in_array($icon, ['track','grid'], true) ? 'Draft access available' : 'Planned feature' ?></small>
            <a class="ld-action" href="<?= $url ?>" aria-label="<?= $label ?> for <?= $name ?>"><?= $label ?> &rarr;</a>
          </article>
        <?php endforeach; ?>
      </div>
    </section>
    <section class="kit-page" data-nox-screen="toolkit" aria-labelledby="noxMobileToolkitTitle" hidden>
      <div class="kit-banner">
        <div class="kit-copy">
          <p class="kit-kicker"><?= $mobileIcon('check') ?> Files stay on your device</p>
          <h1 id="noxMobileToolkitTitle" tabindex="-1">PDF &amp; Legal Toolkit</h1>
          <p>Organize pages, prepare legal documents or convert files.</p>
          <label class="noxm-search"><?= $mobileIcon('search') ?><span class="thx-sr-only">Search PDF tools</span><input id="noxMobileSearch" type="search" placeholder="Search PDF tools" enterkeyhint="search" autocomplete="off"><kbd aria-hidden="true">/</kbd></label>
        </div>
      </div>
      <div class="kit-controls">
        <div class="kit-filters">
          <div class="noxm-categories" role="group" aria-label="Tool category">
            <?php foreach (['All', ...array_keys($mobileGroups)] as $category): ?>
              <button type="button" data-nox-category="<?= htmlspecialchars($category) ?>" aria-pressed="<?= $category === 'All' ? 'true' : 'false' ?>"><?= htmlspecialchars($category) ?></button>
            <?php endforeach; ?>
          </div>
          <label class="kit-available"><input type="checkbox" role="switch" id="noxMobileAvailable"> Available only</label>
        </div>
        <div class="kit-results">
          <span id="noxMobileCount" role="status"></span>
          <button type="button" id="noxMobileReset" hidden>Clear filters</button>
          <button type="button" id="noxMobileGuide"><?= $mobileIcon('help') ?> How to use</button>
        </div>
      </div>
      <p id="noxMobileEmpty" class="noxm-note" hidden>Try another keyword or clear the filters to see all tools.</p>
      <?php foreach ($mobileGroups as $category => [$heading, $tools]): ?>
        <section class="noxm-tool-group" data-nox-group="<?= htmlspecialchars($category) ?>">
          <h2 class="noxm-section-title"><?= htmlspecialchars($heading) ?> <span class="kit-total"><?= count($tools) ?></span></h2>
          <div class="noxm-tool-grid"><?php foreach ($tools as $tool) $mobileToolCard($tool, null, true); ?></div>
        </section>
      <?php endforeach; ?>
      <div class="kit-next">
        <div><h2>Ready to sign or stamp?</h2><p>Preview the next step with your PDF or a sample file.</p></div>
        <a href="/nox/demo/?mode=upload">Prepare &amp; Execute <?= $mobileIcon('next') ?></a>
      </div>
      <dialog id="noxMobileKitHelp" aria-labelledby="kitHelpTitle">
        <h2 id="kitHelpTitle">Using the toolkit</h2>
        <ol>
          <li>Search for a task or choose a category. Select <b>Available only</b> to hide upcoming tools.</li>
          <li>Open a tool and choose your files. Check its size and format limits before continuing.</li>
          <li>Review the result and download a copy before leaving the tool. Keep your original file.</li>
        </ol>
        <p>Preparation runs on this device. Signing and stamping have separate steps.</p>
        <div class="ld-pdf-limits" id="noxToolkitLimits"></div>
        <form method="dialog"><button autofocus>Close</button></form>
      </dialog>
    </section>

    <section data-nox-screen="merge" aria-labelledby="noxMobileMergeTitle" hidden>
      <h1 id="noxMobileMergeTitle" class="thx-sr-only" tabindex="-1">Merge PDF</h1>
      <ol class="noxm-steps" aria-label="Merge progress">
        <li aria-current="step"><span>1</span>Select</li><li><span>2</span>Organize</li><li><span>3</span>Generate</li>
      </ol>
      <form id="noxMobileMergeForm">
        <div class="noxm-picker">
          <?= $mobileIcon('merge') ?>
          <h2>Select PDF Files</h2>
          <p>Choose documents from your device.</p>
          <input id="noxMobileFile" type="file" accept="application/pdf,.pdf" multiple hidden>
          <div class="ld-pdf-limits" id="noxMobileLimits"></div>
          <button aria-describedby="noxMobileLimits" id="noxMobilePick" class="noxm-primary" type="button"><?= $mobileIcon('upload') ?> Add Files</button>
        </div>
        <div class="noxm-merge-details">
        <div id="noxMobileFilesPanel" hidden>
          <div class="noxm-heading-row">
            <h2>Selected Documents</h2><span id="noxMobileFilesSummary"></span>
          </div>
          <ol id="noxMobileFiles" class="noxm-files"></ol>
          <p class="noxm-note">Drag the grip or use the arrows to set the page order.</p>
        </div>
        <p id="noxMobileSignature" class="noxm-note" hidden>Merging creates a copy and invalidates existing digital signatures in the output.</p>
        <label class="noxm-filename" for="noxMobileFilename">Output file name</label>
        <input id="noxMobileFilename" type="text" value="Merged_Document.pdf" maxlength="120" required>
        <p class="noxm-local"><?= $mobileIcon('check') ?> Processing stays on your device. Originals stay unchanged.</p>
        <p id="noxMobileStatus" class="noxm-status" role="status" hidden></p>
        <button id="noxMobileGenerate" class="noxm-primary" type="submit" disabled><?= $mobileIcon('pdf') ?> Generate PDF</button>
        </div>
      </form>
    </section>

    <section data-nox-screen="ready" aria-labelledby="noxMobileReadyTitle" hidden>
      <div class="noxm-ready-intro">
        <span class="noxm-success"><?= $mobileIcon('check') ?></span>
        <h1 id="noxMobileReadyTitle" tabindex="-1">Document Ready</h1>
        <p>Your merged PDF is ready to download.</p>
      </div>
      <div class="noxm-result"><?= $mobileIcon('pdf') ?><span><strong id="noxMobileResultName"></strong><span id="noxMobileResultMeta"></span></span></div>
      <a id="noxMobileDownload" class="noxm-primary" download><?= $mobileIcon('download') ?> Download PDF</a>

      <h2 class="noxm-section-title noxm-next-title">What would you like to do next?</h2>
      <div class="noxm-next">
        <button type="button" data-merge-flow="stamp"><?= $mobileIcon('stamp') ?><span>E-Stamp this Document</span><small>Preview</small><?= $mobileIcon('next') ?></button>
        <button type="button" data-merge-flow="sign"><?= $mobileIcon('sign') ?><span>E-Sign</span><small>Sandbox</small><?= $mobileIcon('next') ?></button>
        <button type="button" data-merge-flow="both"><?= $mobileIcon('copy') ?><span>E-Stamp + E-Sign</span><small>Preview</small><?= $mobileIcon('next') ?></button>
        <?php foreach ([
            ['Add to Contract Management', 'folder', 'Contract Lifecycle Management (CLM)'],
        ] as [$title, $icon, $upcoming]): ?>
          <button type="button" data-upcoming-service="<?= htmlspecialchars($upcoming) ?>"><?= $mobileIcon($icon) ?><span><?= $title ?></span><small>Upcoming</small><?= $mobileIcon('next') ?></button>
        <?php endforeach; ?>
        <a href="#nox-tools"><?= $mobileIcon('grid') ?><span>Continue with PDF Tools</span><?= $mobileIcon('next') ?></a>
      </div>
      <p class="noxm-note">Open your merged PDF in a new tab for a local preview. No invitations or payments.</p>
    </section>
  </main>



  <dialog id="noxMobileMenuDialog" aria-labelledby="noxMobileMenuTitle">
    <div class="noxm-heading-row"><h2 id="noxMobileMenuTitle">NOX LegalDesk</h2><form method="dialog"><button class="noxm-icon-button" aria-label="Close menu">×</button></form></div>
    <nav aria-label="NOX menu">
      <a href="#home">Home</a><a href="#execute">Digital Execution</a><a href="#nox-tools">PDF &amp; Legal Toolkit</a>
      <a href="/nox/templates/">Template Gallery</a><a href="/nox/demo/?mode=create">Sample agreement editor</a>
      <a href="/e-stamp/drafts/">Track or sign in</a><a href="#product-tour">Product walkthrough</a><div class="noxm-menu-support">
        <h3 class="noxm-mobile-menu-item">Help &amp; Support</h3>
        <a class="noxm-mobile-menu-item" href="#faq" id="noxMobileFaqLink" aria-haspopup="dialog">FAQs</a>
        <a href="/support/"><span class="noxm-desktop-menu-item">Help &amp; Support</span><span class="noxm-mobile-menu-item">Contact Enterprise Desk</span></a>
      </div><a href="/roadmap/">Release roadmap</a><a href="/privacy-policy.pdf">Privacy policy</a><a href="https://thrunoxsystems.in/">Thrunox corporate site</a>
    </nav>
    <button type="button" id="noxMobileMotion" class="noxm-mobile-menu-item noxm-motion-toggle">Pause background animation</button>
  </dialog>
  <dialog id="noxMobileFaqDialog" aria-labelledby="faq-heading">
    <div class="noxm-faq-bar">
      <button type="button" id="noxMobileFaqBack" class="noxm-icon-button" aria-label="Close FAQs" autofocus><?= $mobileIcon('back') ?></button>
      <span>Help &amp; Support</span>
    </div>
    <div id="noxMobileFaqContent" class="noxm-faq-content"></div>
  </dialog>
</div>
