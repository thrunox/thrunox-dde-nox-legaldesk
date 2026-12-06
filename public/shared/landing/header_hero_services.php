<?php
$isNoxPage = ($routeKey ?? 'dde') === 'nox';
$freeToolsHref = $isNoxPage ? '#nox-tools' : '/nox/';
$productName = $isNoxPage ? 'NOX LegalDesk' : 'Thrunox DDE';
$productSub = $isNoxPage ? 'Free PDF &amp; DDE Suite' : 'Legal Document Suite';
?>
  <!-- 1. ProductAnnouncementBar (§2) -->
  <div id="ddeAnnounceBar" class="dde-announce<?= $isNoxPage ? ' dde-announce--nox' : '' ?>" role="region" aria-label="Product release notice">
    <div class="thx-container dde-announce-inner<?= $isNoxPage ? ' dde-announce-inner--left' : '' ?>">
<?php if (!$isNoxPage): ?>
      <span class="dde-announce-tag">Preview</span>
<?php endif; ?>
      <p class="dde-announce-msg">
        Privacy-first PDF preparation with NOX LegalDesk &mdash; now connected to Digital Execution.
        <a class="dde-announce-link" href="<?= $freeToolsHref ?>">Try Free PDF Tools &rarr;</a>
      </p>
      <button type="button" id="ddeAnnounceClose" class="dde-announce-close<?= $isNoxPage ? ' dde-announce-close--container' : '' ?>" aria-label="Dismiss announcement">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  </div>

  <!-- 2. Global Sticky Header (72px Desktop / 64px Mobile) -->
  <header class="thx-header">
    <div class="thx-container thx-header-inner">
      <a class="thx-brand" href="<?= $isNoxPage ? '/nox/' : '/dde/' ?>" aria-label="<?= $isNoxPage ? 'NOX LegalDesk and Thrunox DDE Home' : 'Thrunox Digital Document Execution Home' ?>">
        <img src="/1000081988-removebg-preview.png" alt="Thrunox Systems LLP">
        <span class="thx-brand-divider" aria-hidden="true"></span>
        <span class="thx-product-id">
          <span class="thx-product-name"><?= $productName ?></span>
          <span class="thx-product-sub"><?= $productSub ?></span>
        </span>
      </a>

      <nav class="thx-nav" aria-label="Primary navigation">
        <div class="thx-nav-item" data-dropdown-root>
          <button
            type="button"
            class="thx-nav-trigger"
            data-dropdown-trigger
            aria-expanded="false"
            aria-controls="ddeExecDropdown">
            Digital Execution
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div id="ddeExecDropdown" class="thx-dropdown" role="menu">
            <a href="/e-stamp/" role="menuitem"><span>E-Stamp</span><span class="thx-badge dde-badge-preview">Staging Preview</span></a>
            <a href="#services" role="menuitem"><span>E-Sign</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
            <a href="#services" role="menuitem"><span>E-Stamp + E-Sign</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
            <a href="#services" role="menuitem"><span>Contract Management</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
          </div>
        </div>
        <a class="thx-nav-link" href="<?= $freeToolsHref ?>"<?= $isNoxPage ? ' aria-current="page"' : '' ?>>NOX LegalDesk</a>
        <a class="thx-nav-link" href="/e-stamp/drafts/">Track Order</a>
        <a class="thx-nav-link" href="#product-tour">Product Tour</a>
      </nav>

      <div class="thx-nav-right">
        <a class="thx-parent-link" href="/">&larr; Thrunox Corporate</a>
        <a class="thx-signin-link" href="/e-stamp/drafts/">Sign In</a>
        <a class="thx-btn thx-btn--primary" href="/e-stamp/">Start Execution</a>
      </div>

      <div class="thx-mobile-actions">
        <a class="thx-btn thx-btn--primary" style="min-height:40px;padding:6px 12px;font-size:.82rem;" href="/e-stamp/">Start</a>
        <button
          type="button"
          id="thxMenuBtn"
          class="thx-menu-btn"
          aria-label="Open navigation menu"
          aria-expanded="false"
          aria-controls="thxDrawer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
        </button>
      </div>
    </div>

    <div id="thxDrawer" class="thx-drawer">
      <nav class="thx-drawer-links" aria-label="Mobile navigation">
        <a href="/e-stamp/"><span>E-Stamp Execution</span><span class="thx-badge dde-badge-preview">Staging Preview</span></a>
        <a href="<?= $freeToolsHref ?>">NOX LegalDesk (Free PDF Tools)</a>
        <a href="/e-stamp/drafts/">Track Order / Sign In</a>
        <a href="#product-tour">Interactive Product Tour</a>
        <a href="/support/">Enterprise Support Desk</a>
        <a href="/">Back to Thrunox Corporate Site</a>
      </nav>
    </div>
  </header>

  <main>
<?php if ($isNoxPage): ?>
    <!-- 3. Revised NOX Split Hero + Rev2 Three Floating Screens -->
    <section class="dde-hero nox-split-hero" aria-labelledby="dde-hero-title">
      <div class="thx-container dde-hero-grid nox-split-grid">
        <div class="nox-hero-left">
          <p class="dde-hero-eyebrow nox-hero-eyebrow">YOUR DOCUMENTS. YOUR CHOICE. YOUR WAY.</p>
          <h1 id="dde-hero-title" class="dde-hero-title nox-hero-title">Prepare. Stamp. Sign. Simplify.</h1>
          <p class="dde-hero-sub nox-hero-sub">
            E-Stamp, E-Sign, prepare or manage your contracts. Choose an individual service or combine multiple services in one seamless digital journey.
          </p>
          <div class="dde-hero-actions">
            <a class="thx-btn thx-btn--primary" href="#services">Explore Services &rarr;</a>
            <button type="button" id="noxHowItWorksBtn" class="thx-btn thx-btn--ghost-dark nox-hiw-btn">
              <span class="nox-play-badge" aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
              </span>
              <span>How It Works</span>
            </button>
          </div>

          <hr class="nox-hero-divider" aria-hidden="true">

          <ul class="nox-hero-trust-row" aria-label="Key platform highlights">
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
              <span>Flexible service selection</span>
            </li>
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>
              <span>Privacy-first</span>
            </li>
            <li>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="12" height="18" x="6" y="3" rx="2"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
              <span>Accessible anywhere</span>
            </li>
          </ul>
        </div>

<?php require __DIR__ . '/../../nox/hero-explainer.php'; ?>
      </div>
    </section>
<?php $demoEntryCompact = false; require __DIR__ . '/../../nox/demo-entry.php'; ?>
<?php else: ?>
    <!-- 3. AnimatedProductHero + 8-Stage DocumentJourneyAnimation (§3) -->
    <section class="dde-hero" aria-labelledby="dde-hero-title">
      <div class="thx-container dde-hero-grid">
        <div>
          <p class="dde-hero-eyebrow">The Smarter Document Journey</p>
          <h1 id="dde-hero-title" class="dde-hero-title">From paperwork to progress.</h1>
          <p class="dde-hero-sub">
            Prepare, stamp, sign and manage your documents in one unified digital workspace.
          </p>
          <div class="dde-hero-actions">
            <a class="thx-btn thx-btn--primary" href="/e-stamp/">Start Execution</a>
            <a class="thx-btn thx-btn--ghost-dark" href="#product-tour">See How It Works</a>
            <a class="dde-hero-textlink" href="<?= $freeToolsHref ?>">Explore Free PDF Tools &rarr;</a>
          </div>
        </div>

        <aside id="ddeHeroJourney" class="dde-journey-box" aria-label="Animated sample document journey">
          <div class="dde-journey-top">
            <span id="ddeHeroStepLabel" class="dde-journey-step-label">Step 01/08 &middot; Multiple Source Documents</span>
            <span class="dde-sample-chip">Sample Data &middot; Illustration</span>
          </div>

          <div id="ddeHeroStage" class="dde-journey-stage">
            <!-- Stage 1 -->
            <div class="dde-j-frame is-active">
              <div class="dde-j-head">
                <h2 class="dde-j-title">1. Source Documents Selected Locally</h2>
                <span class="dde-j-meta">On-Device · 0 Bytes Uploaded</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">Draft_Agreement_SAMPLE.pdf (8p)</span>
                <span class="dde-mini-doc">Annexure_A_SAMPLE.pdf (4p)</span>
                <span class="dde-mini-doc">Party_ID_Sample.pdf (2p)</span>
              </div>
            </div>
            <!-- Stage 2 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">2. Organised Page Sequence</h2>
                <span class="dde-j-meta">NOX Local Order · 14 Pages</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">01 Cover &amp; Index</span>
                <span class="dde-mini-doc">02-09 Lease Clauses</span>
                <span class="dde-mini-doc">10-14 Annexures A-B</span>
              </div>
            </div>
            <!-- Stage 3 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">3. Prepared Legal Agreement</h2>
                <span class="dde-j-meta">Ref SAMPLE-001 · Paginated</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">SHA-256 Computed Locally</span>
                <span class="dde-mini-doc">Index Verified · Ready</span>
              </div>
            </div>
            <!-- Stage 4 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">4. Explicit Transfer Authorization</h2>
                <span class="dde-j-meta">Customer Consent Gate</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">&#9745; Transfer Authorized (SAMPLE-001)</span>
                <span class="dde-mini-doc">7-Day Temp Retention Policy</span>
              </div>
            </div>
            <!-- Stage 5 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">5. Verified Payment State</h2>
                <span class="dde-j-meta">Test Fixture Sample</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">Sample Duty + Fee Breakdown</span>
                <span class="dde-mini-doc">Webhook State: Verified</span>
              </div>
            </div>
            <!-- Stage 6 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">6. Illustrative E-Stamp Placement</h2>
                <span class="dde-j-meta">Staging Preview Layout</span>
              </div>
              <div class="dde-sample-stamp-preview">
                <span>SAMPLE ONLY &mdash; TESTING STAMP PREVIEW (NOT VALID FOR EXECUTION)</span>
                <span>Pg 1</span>
              </div>
            </div>
            <!-- Stage 7 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">7. Electronic Signature Slot</h2>
                <span class="dde-j-meta">Upcoming Workflow</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">Signer: Sample Lessor LLP</span>
                <span class="dde-mini-doc">Audit Hash Linked</span>
              </div>
            </div>
            <!-- Stage 8 -->
            <div class="dde-j-frame">
              <div class="dde-j-head">
                <h2 class="dde-j-title">8. Completed Sample Packet</h2>
                <span class="dde-j-meta">SAMPLE-001 &middot; Demonstration</span>
              </div>
              <div class="dde-j-chips">
                <span class="dde-mini-doc">&#10003; Prepared &amp; Previewed</span>
                <span class="dde-mini-doc">&#10003; Sample Invoice</span>
                <span class="dde-mini-doc">Download Ready</span>
              </div>
            </div>
          </div>

          <div class="dde-journey-controls">
            <div id="ddeHeroBars" class="dde-journey-bars" aria-label="Journey steps">
              <button type="button" class="dde-bar-btn is-active" aria-label="Step 1: Source documents"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 2: Document organization"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 3: Prepared agreement"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 4: Transfer authorization"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 5: Payment verification"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 6: Illustrative stamp placement"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 7: Electronic signature"><span></span></button>
              <button type="button" class="dde-bar-btn" aria-label="Step 8: Completed document"><span></span></button>
            </div>
            <div class="dde-ctrl-btns">
              <button type="button" id="ddeHeroToggle" class="dde-tiny-btn" aria-pressed="false">Pause</button>
              <button type="button" id="ddeHeroReplay" class="dde-tiny-btn">Replay</button>
            </div>
          </div>
        </aside>
      </div>
    </section>
<?php endif; ?>

    <!-- 4. Paid Execution Services Grid (§4 — Visible Above Fold on Desktop) -->
    <section id="services" class="dde-services" aria-labelledby="dde-services-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <h2 id="dde-services-heading" class="dde-section-title">Digital execution services</h2>
          <p class="dde-section-sub">Consent-authorized execution workflows with transparent staging preview status.</p>
        </div>

        <div class="dde-services-grid">
          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>
                </span>
                <span class="thx-badge dde-badge-preview">Staging Preview</span>
              </div>
              <h3>E-Stamp</h3>
              <p>Review stamp duty and initiate digital stamping.</p>
              <p class="dde-service-benefit">Local Page-1 preview &amp; test fee calculation (no statutory stamp issued on staging).</p>
            </div>
            <a class="thx-btn thx-btn--primary dde-service-cta" href="/e-stamp/">Preview E-Stamp</a>
          </article>

          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                </span>
                <span class="thx-badge thx-badge--upcoming">Upcoming</span>
              </div>
              <h3>E-Sign</h3>
              <p>Prepare a PDF and request electronic signatures.</p>
              <p class="dde-service-benefit">Structured signer sequence, audit certificate &amp; status updates.</p>
            </div>
            <button type="button" class="thx-btn thx-btn--ghost-dark dde-service-cta" data-upcoming-service="E-Sign">Upcoming &middot; Availability</button>
          </article>

          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>
                </span>
                <span class="thx-badge thx-badge--upcoming">Upcoming</span>
              </div>
              <h3>E-Stamp + E-Sign</h3>
              <p>Stamp and then sign through one guided order.</p>
              <p class="dde-service-benefit">Sequential execution protecting issued stamps against retry duplication.</p>
            </div>
            <button type="button" class="thx-btn thx-btn--ghost-dark dde-service-cta" data-upcoming-service="Combined E-Stamp + E-Sign">Upcoming &middot; Availability</button>
          </article>

          <article class="dde-service-card">
            <div>
              <div class="dde-card-top">
                <span class="dde-card-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
                </span>
                <span class="thx-badge thx-badge--upcoming">Upcoming</span>
              </div>
              <h3>Contract management</h3>
              <p>Organise contract records and initiate execution.</p>
              <p class="dde-service-benefit">Contract Lifecycle Management (CLM): parties, expiry &amp; drafts.</p>
            </div>
            <button type="button" class="thx-btn thx-btn--ghost-dark dde-service-cta" data-upcoming-service="Contract Lifecycle Management (CLM)">Upcoming &middot; Availability</button>
          </article>
        </div>
      </div>
    </section>

    <!-- Privacy Boundary Strip -->
    <section class="dde-privacy-strip" aria-label="Privacy architecture boundary">
      <div class="thx-container dde-privacy-inner">
        <p class="dde-privacy-text">
          <svg class="dde-privacy-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <span>Free NOX tools process files on your device. Paid execution transfers the selected document only after you authorize it.</span>
        </p>
        <div class="dde-privacy-pills">
          <span class="thx-badge thx-badge--local">0 Bytes Uploaded (Free)</span>
          <span class="thx-badge thx-badge--live">Explicit Consent (Paid)</span>
        </div>
      </div>
    </section>
