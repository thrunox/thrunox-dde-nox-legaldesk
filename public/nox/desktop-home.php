<?php
/**
 * NOX LegalDesk — Visual-First Desktop Experience (>= 1024px)
 */

$noxDesktopPicture = static function (string $src, string $alt, int $width, int $height, ?int $step = null): void {
    ?>
    <picture<?php if ($step !== null): ?> data-dw-img="<?= $step ?>"<?= $step === 0 ? '' : ' hidden' ?><?php endif; ?>>
      <source media="(min-width: 1024px)" srcset="<?= htmlspecialchars($src) ?>">
      <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
        alt="<?= htmlspecialchars($alt) ?>" width="<?= $width ?>" height="<?= $height ?>" loading="lazy" decoding="async">
    </picture>
    <?php
};

$noxStatusMeta = [
    'available' => ['Available', 'is-available'],
    'preview' => ['Preview', 'is-preview'],
    'upcoming' => ['Upcoming', 'is-upcoming'],
];

// Full curated PDF & Legal Toolkit inventory (Merge PDF lives strictly in this section)
$noxToolkitItems = array_map($withToolDescription, [
    ['Inspect PDF', 'pdf', 'Check pages, SHA-256 & signatures locally.', 'available', 'review', true, 'inspector', '', 'Open PDF inspection'],
    ['Merge PDF', 'merge', 'Combine PDFs in chosen order on-device.', 'available', 'organise', true, 'link', '#tool-merge', 'Merge PDFs'],
    ['Split PDF', 'split', 'Separate page ranges or extract selected pages on-device.', 'available', 'organise', true, 'link', '/nox/split-pdf/', 'Open Split PDF'],
    ['Rearrange', 'layers', 'Change the order of pages on-device.', 'available', 'organise', true, 'link', '/nox/organize/?mode=rearrange', 'Open Rearrange'],
    ['Pagination', 'list', 'Number a page range and skip covers.', 'available', 'legal', true, 'link', '/nox/prepare/?tool=pagination', 'Add page numbers'],
    ['Auto Index', 'list', 'Create a linked index with PDF page ranges.', 'available', 'legal', true, 'link', '/nox/prepare/?tool=index', 'Build index'],
    ['Annexures', 'pdf', 'Label attachments and add divider sheets.', 'available', 'legal', true, 'link', '/nox/prepare/?tool=annexures', 'Arrange annexures'],
    ['Rebuild Index', 'copy', 'Review changed page ranges and refresh PDF links.', 'available', 'legal', false, 'link', '/nox/prepare/?tool=rebuild', 'Rebuild index'],
    ['Compare PDF', 'copy', 'Review text and visual changes between two PDFs.', 'available', 'review', true, 'link', '/nox/review/?tool=compare', 'Open Compare PDF'],
    ['Extract Pages', 'copy', 'Save selected pages as one or more PDFs.', 'available', 'organise', false, 'link', '/nox/organize/?mode=extract', 'Open Extract Pages'],
    ['Delete Pages', 'delete', 'Remove pages and review what remains.', 'available', 'organise', false, 'link', '/nox/organize/?mode=delete', 'Open Delete Pages'],
    ['Rotate Pages', 'rotate', 'Correct sideways or upside-down pages.', 'available', 'organise', false, 'link', '/nox/organize/?mode=rotate', 'Open Rotate Pages'],
    ['Bookmarks', 'bookmark', 'Create and edit PDF section links.', 'available', 'legal', false, 'link', '/nox/prepare/?tool=bookmarks', 'Edit bookmarks'],
    ['Court Formatting', 'legal', 'Check page sizes, margins and text.', 'available', 'legal', false, 'link', '/nox/prepare/?tool=court', 'Review PDF'],
    ['Image to PDF', 'image', 'Combine images into a PDF in the order you choose.', 'available', 'convert', false, 'link', '/nox/convert/?tool=image-to-pdf', 'Open Image to PDF'],
    ['PDF to Image', 'image', 'Save pages as PNG or JPEG images.', 'available', 'convert', false, 'link', '/nox/convert/?tool=pdf-to-image', 'Open PDF to Image'],
    ['DOC to PDF', 'pdf', 'Create a reflowed PDF from Word document text.', 'available', 'convert', false, 'link', '/nox/convert/?tool=doc-to-pdf', 'Open DOC to PDF'],
    ['PDF to DOC', 'pdf', 'Export editable text or page images to Word (.docx).', 'available', 'convert', false, 'link', '/nox/convert/?tool=pdf-to-doc', 'Open PDF to DOC'],
    ['OCR', 'scan', 'Extract scan text to Word (.docx).', 'available', 'ocr', false, 'link', '/nox/ocr/?tool=ocr', 'Open OCR'],
    ['Searchable PDF', 'search', 'Embed selectable text over scans.', 'available', 'ocr', false, 'link', '/nox/ocr/?tool=searchable-pdf', 'Open Searchable PDF'],
    ['Protect PDF', 'lock', 'Lock a PDF with an AES-256 password.', 'available', 'security', false, 'link', '/nox/security/?tool=protect', 'Open Protect PDF'],
    ['Unlock PDF', 'unlock', 'Remove a known password from a PDF.', 'available', 'security', false, 'link', '/nox/security/?tool=unlock', 'Open Unlock PDF'],
    ['Compress PDF', 'layers', 'Reduce file size and compare the result.', 'available', 'edit', false, 'link', '/nox/optimize/?tool=compress', 'Open Compress PDF'],
    ['Verify File Hash', 'hash', 'Check a SHA-256 checksum or compare two files.', 'available', 'review', false, 'link', '/nox/review/?tool=hash', 'Open Verify File Hash'],
    ['Watermark', 'stamp', 'Add text or a logo to selected pages.', 'available', 'edit', false, 'link', '/nox/optimize/?tool=watermark', 'Open Watermark'],
]);

$noxUseCases = [
    [
        'Advocates and law firms',
        'Review case bundles, annexures, and filings locally without uploading client documents.',
        '/nox/images/usecase-advocates.svg',
        'Advocate reviewing indexed court filing documents at a chambers desk',
    ],
    [
        'Corporate legal teams',
        'Standardise agreement preparation and explore connected stamping and signing workflows.',
        '/nox/images/usecase-corporate.svg',
        'Corporate counsel reviewing digital contracts across a dual workspace monitor',
    ],
    [
        'Startups and businesses',
        'Prepare commercial agreements cleanly and verify supporting schedules before sharing.',
        '/nox/images/usecase-startups.svg',
        'Startup founder reviewing a commercial agreement beside a laptop',
    ],
    [
        'Individuals',
        'Check personal rental agreements and forms privately in browser memory without sign-in.',
        '/nox/images/usecase-individuals.svg',
        'Individual verifying a personal agreement privately on a tablet',
    ],
];
?>
<div class="nox-desktop" id="noxDesktopLanding">

  <?php require __DIR__ . '/desktop-hero.php'; ?>

  <div id="nox-details" tabindex="-1" hidden>
  <!-- §7 Platform Capabilities — Visual Bento Grid -->
  <section id="noxDesktopCapabilities" class="nox-v-section" tabindex="-1" aria-labelledby="noxCapHeading">
    <div class="nox-v-container">
      <div class="nox-v-sec-head">
        <div>
          <p class="nox-v-kicker">PLATFORM CAPABILITIES</p>
          <h2 id="noxCapHeading" class="nox-v-title">One workspace. Multiple possibilities.</h2>
        </div>
        <div class="nox-v-legend" aria-label="Capability status legend">
          <span class="nox-v-status is-available">Available</span>
          <span class="nox-v-status is-preview">Preview</span>
          <span class="nox-v-status is-upcoming">Upcoming</span>
        </div>
      </div>

      <div class="nox-v-bento">
        <!-- Bento 1 (Wide 7 cols): Document Preparation (Available — Actual Screenshot) -->
        <article class="nox-v-bento-card is-span-7 is-highlight">
          <div class="nox-v-bento-visual is-shot">
            <?php $noxDesktopPicture('/nox/images/inspector-real-preview.webp', 'NOX document preparation interface showing local PDF review with SHA-256 fingerprint', 1120, 888); ?>
          </div>
          <div class="nox-v-bento-body">
            <div class="nox-v-bento-meta">
              <h3>Document Preparation</h3>
              <span class="nox-v-status is-available">Available</span>
            </div>
            <p>Review and prepare your documents directly on this device.</p>
            <div class="nox-v-bento-links">
              <button type="button" class="thx-btn thx-btn--navy" data-open-inspector>Inspect a PDF locally &rarr;</button>
              <a class="thx-btn thx-btn--secondary" href="#noxDesktopToolkit">Open PDF Toolkit</a>
            </div>
          </div>
        </article>

        <!-- Bento 2 (5 cols): E-Stamp (Preview) -->
        <article class="nox-v-bento-card is-span-5">
          <div class="nox-v-bento-visual is-art" aria-hidden="true">
            <div class="nox-v-art-stamp">
              <div class="nox-v-art-banner">
                <span>E-STAMP PLACEMENT PREVIEW</span>
                <span>SAMPLE ONLY</span>
              </div>
              <div class="nox-v-art-lines">
                <span class="is-strong"></span>
                <span></span>
                <span class="short"></span>
              </div>
              <div class="nox-v-art-row">
                <span>Sample Fee Fixture</span>
                <strong>&#8377;125.00</strong>
              </div>
            </div>
          </div>
          <div class="nox-v-bento-body">
            <div class="nox-v-bento-meta">
              <h3>E-Stamp</h3>
              <span class="nox-v-status is-preview">Preview</span>
            </div>
            <p>Explore the digital stamping journey.</p>
            <div class="nox-v-bento-links">
              <a class="thx-btn thx-btn--secondary" href="/nox/demo/?mode=upload&amp;flow=stamp">Explore preview &rarr;</a>
              <span class="nox-v-mini-note">Demo only &bull; No legal stamp</span>
            </div>
          </div>
        </article>

        <!-- Bento 3 (5 cols): E-Signature (Preview) -->
        <article class="nox-v-bento-card is-span-5">
          <div class="nox-v-bento-visual is-art" aria-hidden="true">
            <div class="nox-v-art-sign">
              <div class="nox-v-signer">
                <span class="nox-v-avatar">A</span>
                <div><strong>Party One</strong><small>Signature anchor</small></div>
                <span class="nox-v-line-sig"></span>
              </div>
              <div class="nox-v-signer">
                <span class="nox-v-avatar">B</span>
                <div><strong>Party Two</strong><small>Counterparty review</small></div>
                <span class="nox-v-line-sig"></span>
              </div>
            </div>
          </div>
          <div class="nox-v-bento-body">
            <div class="nox-v-bento-meta">
              <h3>E-Signature</h3>
              <span class="nox-v-status is-preview">Sandbox</span>
            </div>
            <p>Send or resume a single-signer request in the Leegality sandbox.</p>
            <a class="thx-btn thx-btn--secondary" href="/nox/demo/?mode=upload&amp;flow=sign">Open eSign sandbox &rarr;</a>
          </div>
        </article>

        <!-- Bento 4 (Wide 7 cols): Contract Management (Upcoming) -->
        <article class="nox-v-bento-card is-span-7">
          <div class="nox-v-bento-visual is-art" aria-hidden="true">
            <div class="nox-v-art-clm">
              <div class="nox-v-clm-row is-hd">
                <span>Agreement Sample</span><span>Counterparty</span><span>Status</span>
              </div>
              <div class="nox-v-clm-row">
                <strong>Service Agreement.pdf</strong><span>ABC Tech (Sample)</span><span class="nox-v-pill">Prepared</span>
              </div>
              <div class="nox-v-clm-row">
                <strong>Commercial Lease.pdf</strong><span>Sample Holdings</span><span class="nox-v-pill">Stamping Roadmap</span>
              </div>
              <div class="nox-v-clm-row">
                <strong>Mutual NDA.pdf</strong><span>Demo Partner</span><span class="nox-v-pill">Renewal Tracking</span>
              </div>
            </div>
          </div>
          <div class="nox-v-bento-body">
            <div class="nox-v-bento-meta">
              <h3>Contract Management</h3>
              <span class="nox-v-status is-upcoming">Upcoming</span>
            </div>
            <p>Organise agreements throughout their lifecycle.</p>
          </div>
        </article>
      </div>
    </div>
  </section>

  <!-- §8 Interactive Workflow Visual -->
  <section id="noxDesktopExecute" class="nox-v-section nox-v-section--alt" tabindex="-1" aria-labelledby="noxWorkflowHeading">
    <div class="nox-v-container">
      <div class="nox-v-sec-head">
        <div>
          <p class="nox-v-kicker">CONNECTED PLATFORM VISION &bull; CHOOSE INDIVIDUAL SERVICES WHERE AVAILABLE</p>
          <h2 id="noxWorkflowHeading" class="nox-v-title">From document to execution.</h2>
        </div>
        <div class="nox-v-controls">
          <button type="button" id="noxWfToggle" class="thx-btn thx-btn--secondary" aria-pressed="false">Pause</button>
          <button type="button" id="noxWfReplay" class="thx-btn thx-btn--secondary">Replay</button>
        </div>
      </div>

      <div class="nox-v-wf-shell" id="noxWorkflowShell" data-wf-step="0">
        <div class="nox-v-wf-track" role="tablist" aria-label="Document execution lifecycle">
          <button type="button" role="tab" class="nox-v-wf-step is-active" data-wf-btn="0" aria-selected="true">
            <div class="nox-v-wf-top"><span>01</span><span class="nox-v-status is-available">Available</span></div>
            <strong>Prepare</strong>
            <small>Review &amp; assemble locally</small>
            <span class="nox-v-wf-connector" aria-hidden="true"></span>
          </button>
          <button type="button" role="tab" class="nox-v-wf-step" data-wf-btn="1" aria-selected="false">
            <div class="nox-v-wf-top"><span>02</span><span class="nox-v-status is-preview">Preview</span></div>
            <strong>Stamp</strong>
            <small>Sample placement &amp; fee check</small>
            <span class="nox-v-wf-connector" aria-hidden="true"></span>
          </button>
          <button type="button" role="tab" class="nox-v-wf-step" data-wf-btn="2" aria-selected="false">
            <div class="nox-v-wf-top"><span>03</span><span class="nox-v-status is-upcoming">Upcoming</span></div>
            <strong>Sign</strong>
            <small>Production signing roadmap</small>
            <span class="nox-v-wf-connector" aria-hidden="true"></span>
          </button>
          <button type="button" role="tab" class="nox-v-wf-step" data-wf-btn="3" aria-selected="false">
            <div class="nox-v-wf-top"><span>04</span><span class="nox-v-status is-upcoming">Upcoming</span></div>
            <strong>Manage</strong>
            <small>Lifecycle archive roadmap</small>
          </button>
        </div>

        <div class="nox-v-wf-stage" aria-live="polite">
          <!-- Stage 0 Visual -->
          <div class="nox-v-wf-pane is-active" data-wf-pane="0">
            <div class="nox-v-wf-canvas">
              <div class="nox-v-wf-card">
                <span class="nox-v-mono-tag">LOCAL PREPARATION &bull; AVAILABLE NOW</span>
                <h4>Service Agreement + Annexures</h4>
                <p>Inspect PDF pages, verify SHA-256 hashes and check for signature warnings in your browser.</p>
                <div class="nox-v-wf-actions">
                  <button type="button" class="thx-btn thx-btn--navy" data-open-inspector>Open PDF Inspection</button>
                  <a class="thx-btn thx-btn--secondary" href="/nox/demo/?mode=create">Try Sample Agreement</a>
                </div>
              </div>
              <div class="nox-v-wf-illus" aria-hidden="true">
                <div class="nox-v-sheet is-front">
                  <div class="nox-v-sheet-bar"></div>
                  <strong>Service Agreement.pdf</strong>
                  <span>2 pages &bull; Verified locally</span>
                </div>
                <div class="nox-v-sheet is-back">
                  <span>+ Annexure A.pdf &bull; Annexure B.pdf</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Stage 1 Visual -->
          <div class="nox-v-wf-pane" data-wf-pane="1" hidden>
            <div class="nox-v-wf-canvas">
              <div class="nox-v-wf-card">
                <span class="nox-v-mono-tag">STAGING SIMULATION &bull; PREVIEW ONLY</span>
                <h4>Explore E-Stamp Placement</h4>
                <p>Preview state selection, party details, Page-1 header overlay, and mock fee calculations. No real money or statutory certificate issued.</p>
                <div class="nox-v-wf-actions">
                  <a class="thx-btn thx-btn--navy" href="/nox/demo/?mode=upload&amp;flow=stamp">Explore E-Stamp Preview &rarr;</a>
                </div>
              </div>
              <div class="nox-v-wf-illus" aria-hidden="true">
                <div class="nox-v-sheet is-front">
                  <div class="nox-v-art-banner" style="margin-bottom:10px;">
                    <span>E-STAMP SAMPLE</span><span>NON-BINDING</span>
                  </div>
                  <strong>Page-1 Margin Placement</strong>
                  <span>Test Fee Fixture: &#8377;125.00</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Stage 2 Visual -->
          <div class="nox-v-wf-pane" data-wf-pane="2" hidden>
            <div class="nox-v-wf-canvas">
              <div class="nox-v-wf-card">
                <span class="nox-v-mono-tag">PLATFORM VISION &bull; UPCOMING</span>
                <h4>Planned Electronic Signature Routing</h4>
                <p>Future E-Sign integration will route explicitly consented documents to authorised signatories after partner onboarding.</p>
              </div>
              <div class="nox-v-wf-illus" aria-hidden="true">
                <div class="nox-v-sheet is-front">
                  <strong>Signatory Anchors (Upcoming)</strong>
                  <span>Signer 1 &bull; Signer 2 &bull; Audit Trail Planned</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Stage 3 Visual -->
          <div class="nox-v-wf-pane" data-wf-pane="3" hidden>
            <div class="nox-v-wf-canvas">
              <div class="nox-v-wf-card">
                <span class="nox-v-mono-tag">PLATFORM VISION &bull; UPCOMING</span>
                <h4>Planned Contract Lifecycle Archive</h4>
                <p>Track party records, renewal timelines, and portal execution history once live E-Sign and CLM modules launch.</p>
              </div>
              <div class="nox-v-wf-illus" aria-hidden="true">
                <div class="nox-v-sheet is-front">
                  <strong>Contract Register (Upcoming)</strong>
                  <span>Portal Storage &bull; Status History &bull; Expiry Reminders</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p class="nox-v-vision-note">
        Platform vision: Choose available preparation tools independently today. Use the eSign sandbox for test documents. Production signing and Contract Management are roadmap features.
      </p>
    </div>
  </section>

  <!-- §9 Dedicated PDF & Legal Toolkit (Merge PDF + All Utilities) -->
  <section id="noxDesktopToolkit" class="nox-v-section" tabindex="-1" aria-labelledby="noxToolkitHeading">
    <div class="nox-v-container">
      <div class="nox-v-sec-head">
        <div>
          <p class="nox-v-kicker">DEDICATED PDF &amp; LEGAL TOOLKIT</p>
          <h2 id="noxToolkitHeading" class="nox-v-title">The right tool for every document.</h2>
        </div>
        <div class="nox-v-tk-tabs" role="tablist" aria-label="Filter toolkit category">
          <button type="button" role="tab" class="is-active" data-tk-cat="featured" aria-selected="true">Featured (8)</button>
          <button type="button" role="tab" data-tk-cat="organise" aria-selected="false">Organise</button>
          <button type="button" role="tab" data-tk-cat="legal" aria-selected="false">Legal Prep</button>
          <button type="button" role="tab" data-tk-cat="convert" aria-selected="false">Convert</button>
          <button type="button" role="tab" data-tk-cat="ocr" aria-selected="false">OCR &amp; Search</button>
          <button type="button" role="tab" data-tk-cat="security" aria-selected="false">Security</button>
          <button type="button" role="tab" data-tk-cat="edit" aria-selected="false">Edit &amp; Optimize</button>
          <button type="button" role="tab" data-tk-cat="review" aria-selected="false">Review &amp; Verify</button>
          <button type="button" role="tab" data-tk-cat="all" aria-selected="false">All (<?= count($noxToolkitItems) ?>)</button>
        </div>
      </div>

      <div class="nox-v-tk-grid" id="noxDesktopToolkitGrid">
        <?php foreach ($noxToolkitItems as $tool):
            [$tName, $tIcon, $tBenefit, $tStatus, $tCat, $isFeat, $tActionType, $tTarget, $tCta] = $tool;
            [$stLabel, $stClass] = $noxStatusMeta[$tStatus];
        ?>
          <article class="nox-v-tk-card" data-tk-item data-cat="<?= $tCat ?>" data-featured="<?= $isFeat ? '1' : '0' ?>"<?= $isFeat ? '' : ' hidden' ?>>
            <?php $toolInfoTooltip($tName, $tool['description'], $tStatus); ?>
            <div class="nox-v-tk-head">
              <span class="nox-v-tk-ico is-<?= $tStatus ?>" aria-hidden="true"><?= $mobileIcon($tIcon) ?></span>
              <span class="nox-v-status <?= $stClass ?>"><?= $stLabel ?></span>
            </div>
            <h3><?= htmlspecialchars($tName) ?></h3>
            <p><?= htmlspecialchars($tBenefit) ?></p>
            <div class="nox-v-tk-foot">
              <?php if ($tActionType === 'link'): ?>
                <a class="nox-v-tk-act is-avail" href="<?= htmlspecialchars($tTarget) ?>"><?= htmlspecialchars($tCta) ?> &rarr;</a>
              <?php elseif ($tActionType === 'inspector'): ?>
                <button type="button" class="nox-v-tk-act is-avail" data-open-inspector><?= htmlspecialchars($tCta) ?> &rarr;</button>
              <?php elseif ($tActionType === 'preview'):
                  [$gTitle, $gSummary, $gNote] = $previewGuides[$tTarget];
              ?>
                <button type="button" class="nox-v-tk-act" data-nox-preview="<?= htmlspecialchars($tTarget) ?>"
                  data-tool-name="<?= htmlspecialchars($gTitle) ?>"
                  data-tool-summary="<?= htmlspecialchars($gSummary) ?>"
                  data-tool-status-note="<?= htmlspecialchars($gNote) ?>"><?= htmlspecialchars($tCta) ?> &rarr;</button>
              <?php else: ?>
                <span class="nox-v-tk-soon">Upcoming utility</span>
              <?php endif; ?>
            </div>
          </article>
        <?php endforeach; ?>
      </div>

      <div class="nox-v-tk-more">
        <button type="button" id="noxViewAllToolsBtn" class="thx-btn thx-btn--secondary">View All <?= count($noxToolkitItems) ?> Tools Inline</button>
        <a class="thx-btn thx-btn--navy" href="#nox-tools">Open Full Toolkit Workspace &rarr;</a>
      </div>
    </div>
  </section>

  <!-- §10 Real-World Use Cases (Image-Led Editorial Scenes) -->
  <section class="nox-v-section nox-v-section--alt" aria-labelledby="noxUseCaseHeading">
    <div class="nox-v-container">
      <div class="nox-v-sec-head">
        <div>
          <p class="nox-v-kicker">REAL-WORLD USE CASES</p>
          <h2 id="noxUseCaseHeading" class="nox-v-title">Built for the way you work.</h2>
        </div>
      </div>

      <div class="nox-v-uc-grid">
        <?php foreach ($noxUseCases as [$ucTitle, $ucDesc, $ucImg, $ucAlt]): ?>
          <article class="nox-v-uc-card">
            <div class="nox-v-uc-media">
              <?php $noxDesktopPicture($ucImg, $ucAlt, 420, 240); ?>
            </div>
            <div class="nox-v-uc-copy">
              <h3><?= htmlspecialchars($ucTitle) ?></h3>
              <p><?= htmlspecialchars($ucDesc) ?></p>
            </div>
          </article>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- §11 Sample agreement walkthrough -->
  <section id="noxDesktopWalkthrough" class="nox-v-section" tabindex="-1" aria-labelledby="noxDemoHeading">
    <div class="nox-v-container">
      <div class="nox-v-sec-head">
        <div>
          <p class="nox-v-kicker">SAMPLE AGREEMENT WALKTHROUGH</p>
          <h2 id="noxDemoHeading" class="nox-v-title">From template to E-Stamp preview.</h2>
        </div>
        <div class="nox-v-controls">
          <span id="noxDwBadge" class="nox-v-step-pill thx-tabular">Step 01 / 03</span>
          <button type="button" id="noxDwToggle" class="thx-btn thx-btn--secondary" aria-pressed="false">Pause</button>
          <button type="button" id="noxDwReplay" class="thx-btn thx-btn--secondary">Replay</button>
        </div>
      </div>

      <div id="noxDesktopWalkthroughBox" class="nox-v-demo-stage">
        <div class="nox-v-demo-steps" role="tablist" aria-label="Sample agreement walkthrough">
          <button type="button" role="tab" class="is-active" data-dw-step="0" aria-selected="true">
            <span class="nox-v-demo-num">Choose a template</span>
            <strong>Start a service agreement</strong>
          </button>
          <button type="button" role="tab" data-dw-step="1" aria-selected="false">
            <span class="nox-v-demo-num">Prepare the document</span>
            <strong>Review details and preview the PDF</strong>
          </button>
          <button type="button" role="tab" data-dw-step="2" aria-selected="false">
            <span class="nox-v-demo-num">Explore E-Stamp</span>
            <strong>Try simulated eligibility</strong>
          </button>
        </div>

        <div class="nox-v-demo-viewer">
          <div class="nox-v-frame-chrome">
            <div class="nox-v-frame-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            <span id="noxDwCaption" class="nox-v-frame-label">NOX SAMPLE AGREEMENT &bull; TEMPLATES</span>
            <span class="nox-v-status is-preview">Demo only</span>
          </div>
          <div class="nox-v-demo-imgwrap">
            <?php $noxDesktopPicture('/nox/images/agreement-templates.webp', 'NOX demo agreement template picker', 1320, 714, 0); ?>
            <?php $noxDesktopPicture('/nox/images/agreement-editor.webp', 'NOX demo editor showing fictional agreement details and a PDF preview', 1320, 714, 1); ?>
            <?php $noxDesktopPicture('/nox/images/agreement-stamp-preview.webp', 'Simulated E-Stamp eligibility screen for the sample agreement', 1320, 714, 2); ?>
          </div>
        </div>
      </div>

      <div class="nox-v-demo-bar">
        <span class="nox-v-demo-disclaimer">Use fictional data. The demo collects no payment and issues no legal stamp.</span>
        <a class="thx-btn thx-btn--primary" href="/nox/demo/?mode=create">Try the sample agreement demo &rarr;</a>
      </div>
    </div>
  </section>

  <!-- §12 Privacy and Trust -->
  <section class="nox-v-section nox-v-section--alt" aria-labelledby="noxPrivacyHeading">
    <div class="nox-v-container">
      <div class="nox-v-priv-grid">
        <div class="nox-v-priv-visual">
          <?php $noxDesktopPicture('/nox/images/privacy-shield-boundary.svg', 'Diagram separating browser-local PDF tools on your device from explicit consent online execution', 560, 300); ?>
        </div>

        <div class="nox-v-priv-copy">
          <p class="nox-v-kicker">PRIVACY &amp; DOCUMENT CONTROL</p>
          <h2 id="noxPrivacyHeading" class="nox-v-title">Your documents. Your control.</h2>
          <ul class="nox-v-priv-points">
            <li><?= $mobileIcon('check') ?><span><strong>Verified local PDF tools:</strong> Inspection and merge run inside browser memory without sign-in or server upload.</span></li>
            <li><?= $mobileIcon('legal') ?><span><strong>Explicit consent boundary:</strong> Future online stamping, signing, and portal transfers stay separate until you approve.</span></li>
            <li><?= $mobileIcon('copy') ?><span><strong>Originals unchanged:</strong> Local checks read files safely and generated outputs create a new copy on your device.</span></li>
          </ul>
        </div>
      </div>

      <!-- Verified Company Entity Recognition -->
      <div class="nox-v-cred">
        <div class="nox-v-cred-id">
          <?php $noxDesktopPicture('/images/dpiit-startup-india@2x.png', 'DPIIT Startup India Recognition', 68, 44); ?>
          <div>
            <strong>THRUNOX SYSTEMS LLP &bull; DPIIT Recognised Startup (<span class="thx-tabular">DIPP291502</span>)</strong>
            <span>Company recognition confirms Startup India entity status; it does not certify software security or statutory stamping authority.</span>
          </div>
        </div>
        <div class="nox-v-cred-acts">
          <a class="thx-btn thx-btn--secondary" href="https://www.startupindia.gov.in/content/sih/en/block-chain-recognised-certificate.html?DIPP=DIPP291502" target="_blank" rel="noopener noreferrer">Verify DPIIT Record</a>
          <a class="thx-btn thx-btn--secondary" href="/thrunox-systems-dpiit-certificate.pdf" target="_blank" rel="noopener noreferrer">View Certificate PDF</a>
        </div>
      </div>
    </div>
  </section>

  <!-- §13 Final Brand CTA & Concise Enterprise Footer -->
  <section class="nox-v-closing" aria-labelledby="noxFinalCtaHeading">
    <div class="nox-v-container">
      <h2 id="noxFinalCtaHeading">Make your next document digital.</h2>
      <p>Discover a simpler way to prepare and review documents.</p>
      <div class="nox-v-closing-ctas">
        <button type="button" class="thx-btn thx-btn--primary" data-open-inspector>Get started with NOX</button>
        <a class="thx-btn thx-btn--ghost-dark" href="#noxDesktopToolkit">Explore PDF Tools</a>
      </div>
    </div>
  </section>

  <div id="noxDesktopFaqContent"></div>

  <footer class="nox-v-footer">
    <div class="nox-v-container nox-v-footer-row">
      <div><strong>Thrunox Systems LLP</strong> &bull; NOX LegalDesk by Thrunox</div>
      <nav aria-label="Footer links">
        <a href="/support/">Support</a>
        <a href="#faq">FAQs</a>
        <a href="/roadmap/">Roadmap</a>
        <a href="/e-stamp/drafts/">Customer Portal</a>
        <a href="/privacy-policy.pdf" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
        <a href="/terms-and-conditions.pdf" target="_blank" rel="noopener noreferrer">Terms</a>
        <a href="/">Thrunox Corporate</a>
      </nav>
    </div>
  </footer>

  </div>
</div>
