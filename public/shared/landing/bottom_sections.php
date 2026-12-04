<?php
$isNoxPage = ($routeKey ?? 'dde') === 'nox';
$freeToolsHref = $isNoxPage ? '#nox-tools' : '/nox/';
?>
    <!-- BeforeAfterComparison (§7) -->
    <section id="comparison" class="dde-compare-section" aria-labelledby="compare-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <div>
            <h2 id="compare-heading" class="dde-section-title">From fragmented manual handling to one connected workflow</h2>
            <p class="dde-section-sub">Practical structural clarity across every stage of document preparation and execution.</p>
          </div>
        </div>

        <div class="dde-compare-grid">
          <div class="dde-compare-card">
            <span class="thx-badge thx-badge--upcoming" style="width:fit-content;">Before &bull; Manual Handling</span>
            <h3 style="margin:0;color:var(--thx-navy);">Disconnected tools &amp; manual coordination</h3>
            <div class="dde-compare-rows">
              <div class="dde-compare-row"><small>Document organization</small><span>Files split across email threads, local folders, and ad-hoc websites</span></div>
              <div class="dde-compare-row"><small>Page numbering</small><span>Manual renumbering across printouts or separate PDF editors</span></div>
              <div class="dde-compare-row"><small>Legal index preparation</small><span>Hand-edited index tables that drift out of sync when pages move</span></div>
              <div class="dde-compare-row"><small>Execution tracking</small><span>Status scattered across verbal follow-ups and disconnected receipts</span></div>
              <div class="dde-compare-row"><small>Contract record management</small><span>Static spreadsheets without direct execution links or timeline history</span></div>
            </div>
          </div>

          <div class="dde-compare-card dde-compare-card--connected">
            <span class="thx-badge dde-badge-preview" style="width:fit-content;">After &bull; Connected Thrunox Workflow</span>
            <h3 style="margin:0;color:#ffffff;">Structured privacy-first workspace</h3>
            <div class="dde-compare-rows">
              <div class="dde-compare-row"><small>Document organization</small><span>Local NOX selection &amp; ordered packet preflight right in browser memory</span></div>
              <div class="dde-compare-row"><small>Page numbering</small><span>Deterministic pagination rules with clean front-matter exclusions</span></div>
              <div class="dde-compare-row"><small>Legal index preparation</small><span>Editable index entries paired with automated range recalculation</span></div>
              <div class="dde-compare-row"><small>Execution tracking</small><span>Explicit consent handoff, customer portal ledger &amp; opted-in alert support</span></div>
              <div class="dde-compare-row"><small>Contract record management</small><span>Unified contract metadata &amp; expiry awareness ready for future execution</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- AudienceUseCases (§8) -->
    <section id="audiences" class="dde-audience-section" aria-labelledby="audience-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <div>
            <h2 id="audience-heading" class="dde-section-title">Designed for real legal &amp; business document workflows</h2>
            <p class="dde-section-sub">Select a role to view practical workflows and matching available services.</p>
          </div>
        </div>

        <div id="ddeAudienceTabs" class="dde-audience-tabs" role="tablist" aria-label="Customer role selector">
          <button type="button" role="tab" class="dde-audience-btn" data-audience="advocates" aria-selected="true">Advocates and law firms</button>
          <button type="button" role="tab" class="dde-audience-btn" data-audience="corporate" aria-selected="false">Corporate legal teams</button>
          <button type="button" role="tab" class="dde-audience-btn" data-audience="startups" aria-selected="false">Startups and businesses</button>
          <button type="button" role="tab" class="dde-audience-btn" data-audience="individuals" aria-selected="false">Individuals</button>
        </div>

        <div class="dde-audience-shell">
          <div style="display:grid;gap:14px;">
            <h3 id="ddeAudienceTitle" style="margin:0;font-size:1.25rem;font-weight:800;color:var(--thx-navy);"></h3>
            <ul id="ddeAudienceBullets" class="dde-audience-list"></ul>
            <div id="ddeAudienceRec" style="font:700 .78rem/1.4 var(--thx-font-mono);color:var(--thx-teal);"></div>
            <div>
              <a id="ddeAudienceCta" class="thx-btn thx-btn--primary" href="<?= $freeToolsHref ?>">Open NOX LegalDesk &rarr;</a>
            </div>
          </div>

          <div id="ddeAudienceMock"></div>
        </div>
      </div>
    </section>

    <!-- PrivacyBoundaryVisual (§9) -->
    <section id="privacy-boundary" class="dde-privacy-arch" aria-labelledby="privacy-arch-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <div>
            <h2 id="privacy-arch-heading" class="dde-section-title">Clear Privacy Boundary: Free Local Work vs Authorized Execution</h2>
            <p class="dde-section-sub">Free PDF files never upload. Paid transfer occurs strictly after explicit customer consent.</p>
          </div>
        </div>

        <div class="dde-zone-grid">
          <div class="dde-zone-card">
            <span class="thx-badge thx-badge--local" style="width:fit-content;">Zone A &bull; Customer Device</span>
            <h3 style="margin:0;color:var(--thx-navy);">NOX Browser-Local Preparation</h3>
            <ul style="margin:0;padding-left:18px;font-size:.88rem;color:var(--thx-ink);display:grid;gap:5px;">
              <li>On-device file selection &amp; page rendering via self-hosted scripts</li>
              <li>Client-side SHA-256 checksum computation</li>
              <li>Zero mandatory login, zero ads, and zero analytics tracking inside workspace</li>
              <li>Free PDF preparation stays purely in browser RAM (0 bytes uploaded)</li>
            </ul>
          </div>

          <div class="dde-zone-gate">
            <strong style="font-size:.82rem;">Explicit Consent Gate</strong>
            <span style="font-size:.76rem;color:var(--thx-muted);">Unchecked by default.<br>Discloses destination,<br>file hash &amp; retention.</span>
            <span class="thx-mono" style="font-size:.74rem;font-weight:700;color:var(--thx-gold-deep);">&rarr; USER AUTHORIZES &rarr;</span>
          </div>

          <div class="dde-zone-card dde-zone-card--paid">
            <span class="thx-badge dde-badge-preview" style="width:fit-content;">Zone B &bull; Authorized Paid Execution</span>
            <h3 style="margin:0;color:#ffffff;">Consent-Authorized Execution Portal</h3>
            <ul style="margin:0;padding-left:18px;font-size:.88rem;color:#cbd5e1;display:grid;gap:5px;">
              <li>Authenticated user session inside private isolated account storage</li>
              <li>Verified duty fixture / quote validation &amp; checkout confirmation</li>
              <li>Applicable provider processing (Staging Preview today; live post onboarding)</li>
              <li>Temporary upload retention target limited cleanly to 7 days</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- WhatsAppNotificationPreview (§10) -->
    <section id="notifications" class="dde-whatsapp-section" aria-labelledby="wa-heading">
      <div class="thx-container dde-wa-grid">
        <div style="display:grid;gap:12px;">
          <span class="dde-kicker">Opt-In Status Alerts</span>
          <h2 id="wa-heading" class="dde-section-title">Execution notifications delivered where your team expects them</h2>
          <p style="margin:0;font-size:.94rem;color:var(--thx-muted);">
            Once live provider execution connects cleanly, customers can choose optional WhatsApp updates for order progress updates without checking email continuously.
          </p>
          <ul style="margin:0;padding-left:18px;font-size:.88rem;color:var(--thx-muted);display:grid;gap:6px;">
            <li><strong>Explicit Opt-In Required:</strong> Configurable per account inside <a href="/e-stamp/drafts/">Customer Portal / Drafts</a>.</li>
            <li><strong>Email &amp; Portal Fallback:</strong> Every status transition and document download remains accessible via portal and email.</li>
            <li><strong>No Sensitive Data Shared:</strong> Notification previews exclude Aadhaar numbers, OTP codes, payment credentials, and full PDF contents.</li>
          </ul>
        </div>

        <div>
          <div class="dde-phone-frame" aria-label="Sample WhatsApp execution notification demonstration">
            <div class="dde-phone-screen">
              <div class="dde-phone-top">
                <span>Thrunox Alerts</span>
                <span class="thx-mono" style="font-size:.68rem;color:#99f6e4;">SAMPLE DEMO</span>
              </div>
              <div class="dde-wa-bubble">
                <span class="thx-badge dde-badge-preview" style="width:fit-content;font-size:.62rem;color:var(--thx-gold-deep);">Sample Demonstration Only</span>
                <p style="margin:4px 0 0;font-weight:700;color:var(--thx-navy);">Your document execution is complete.</p>
                <p style="margin:0;">Order reference: <strong class="thx-mono">SAMPLE-001</strong>.</p>
                <p style="margin:0;color:var(--thx-teal);font-weight:700;">View document and invoice securely.</p>
                <span style="font-size:.7rem;color:var(--thx-muted);text-align:right;">Opt-In Preference Example &bull; Verified Status</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Trust & Recognition -->
    <section class="dde-steps-trust" aria-label="Company recognition">
      <div class="thx-container">
        <div class="dde-trust-box">
          <div class="dde-trust-left">
            <img src="/images/dpiit-startup-india@2x.png" alt="DPIIT Startup India Recognition">
            <div>
              <strong style="display:block;color:var(--thx-navy);font-size:.98rem;">THRUNOX SYSTEMS LLP &middot; DPIIT Recognised Startup</strong>
              <span style="font-size:.84rem;color:var(--thx-muted);">Certificate Reference: <span class="thx-tabular">DIPP291502</span> &bull; Government of India</span>
            </div>
          </div>
          <div class="dde-trust-links">
            <a class="thx-btn thx-btn--secondary" href="https://www.startupindia.gov.in/content/sih/en/block-chain-recognised-certificate.html?DIPP=DIPP291502" target="_blank" rel="noopener noreferrer">Verify DPIIT Record</a>
            <a class="thx-btn thx-btn--secondary" href="/thrunox-systems-dpiit-certificate.pdf" target="_blank" rel="noopener noreferrer">View Certificate PDF</a>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQSection (§13) -->
    <section id="faq" class="dde-faq-section" aria-labelledby="faq-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <div>
            <h2 id="faq-heading" class="dde-section-title">Frequently Asked Questions</h2>
            <p class="dde-section-sub">Straight answers on privacy boundaries, staging previews, and account requirements.</p>
          </div>
          <a class="thx-btn thx-btn--secondary" href="/support/">Contact Enterprise Desk &rarr;</a>
        </div>

        <div class="dde-faq-list">
          <details class="dde-faq-item" open>
            <summary><span>Are my files uploaded when using NOX LegalDesk free PDF tools?</span><span aria-hidden="true">+</span></summary>
            <p>No. Free NOX PDF inspection runs completely inside your browser memory using self-hosted scripts. Filenames, text, page counts, and hashes stay on your device (0 bytes uploaded).</p>
          </details>
          <details class="dde-faq-item">
            <summary><span>Does the E-Stamp workflow on staging issue real statutory stamp certificates right now?</span><span aria-hidden="true">+</span></summary>
            <p>No. This staging environment provides a realistic Page-1 placement preview and fixed mock testing fee fixture (&#8377;125) without collecting real payments or issuing statutory certificates.</p>
          </details>
          <details class="dde-faq-item">
            <summary><span>Do I need to create an account before inspecting PDFs?</span><span aria-hidden="true">+</span></summary>
            <p>No. Authentication applies only when saving execution drafts or authorizing paid document transfer inside your private customer portal (`/e-stamp/drafts/`).</p>
          </details>
          <details class="dde-faq-item">
            <summary><span>What file size caps apply to free browser-local NOX PDF preparation?</span><span aria-hidden="true">+</span></summary>
            <p>Configurable device safety limits are 40 MB per file / 100 MB combined / 20 files / 300 pages on desktop, and 15 MB per file / 30 MB combined / 10 files / 100 pages on mobile.</p>
          </details>
          <details class="dde-faq-item">
            <summary><span>How do WhatsApp updates and email notifications work?</span><span aria-hidden="true">+</span></summary>
            <p>WhatsApp execution notifications are strictly opt-in from your customer profile. Customers who prefer not to use WhatsApp continue receiving updates via email and portal order status.</p>
          </details>
        </div>
      </div>
    </section>

    <!-- Closing ConversionCTA (§13) -->
    <section class="dde-cta-band" aria-labelledby="final-cta-title">
      <div class="thx-container">
        <h2 id="final-cta-title">Make your next document digital.</h2>
        <p style="margin:0 auto 20px;color:#cbd5e1;max-width:52ch;">
          Start with privacy-first local PDF preparation in NOX LegalDesk or test our guided E-Stamp preview today.
        </p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
          <a class="thx-btn thx-btn--primary" href="/e-stamp/">Start Execution</a>
          <a class="thx-btn thx-btn--ghost-dark" href="<?= $freeToolsHref ?>">Explore Free PDF Tools</a>
        </div>
      </div>
    </section>
  </main>

  <footer class="thx-footer">
    <div class="thx-container">
      <div class="thx-footer-grid">
        <div>
          <span class="thx-footer-logo-pill">
            <img src="/1000081988-removebg-preview.png" alt="Thrunox Systems LLP">
          </span>
          <p style="margin:0 0 8px;font-size:.86rem;max-width:34ch;">
            Notions in Motion. Results in Reality. Digital compliance, governance &amp; legal execution infrastructure by Thrunox Systems LLP.
          </p>
        </div>

        <div>
          <h3>Digital Execution</h3>
          <ul>
            <li><a href="/e-stamp/">E-Stamp (Staging Preview)</a></li>
            <li><a href="#services">E-Sign (Upcoming)</a></li>
            <li><a href="#services">Combined Execution (Upcoming)</a></li>
            <li><a href="#services">Contract Management (Upcoming)</a></li>
          </ul>
        </div>

        <div>
          <h3>NOX LegalDesk</h3>
          <ul>
            <li><a href="<?= $isNoxPage ? '#nox-tools' : '/nox/' ?>">All Free PDF Tools</a></li>
            <li><a href="<?= $isNoxPage ? '#tool-merge' : '/nox/#tool-merge' ?>">Merge &amp; Split PDF</a></li>
            <li><a href="<?= $isNoxPage ? '#tool-legal-index' : '/nox/#tool-legal-index' ?>">Pagination &amp; Legal Index</a></li>
            <li><a href="/e-stamp/drafts/">Customer Portal / Drafts</a></li>
          </ul>
        </div>

        <div>
          <h3>Support &amp; Governance</h3>
          <ul>
            <li><a href="/support/">Enterprise Support Desk</a></li>
            <li><a href="/roadmap/">Release Roadmap</a></li>
            <li><a href="/privacy-policy.pdf" target="_blank" rel="noopener noreferrer">Privacy Policy</a></li>
            <li><a href="/terms-and-conditions.pdf" target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</a></li>
            <li><a href="/">Thrunox Corporate Site</a></li>
          </ul>
        </div>
      </div>

      <div class="thx-footer-bottom">
        <span>&copy; 2026 Thrunox Systems LLP. All Rights Reserved.</span>
        <span>DPIIT Recognised Startup (DIPP291502) &bull; Temporary paid files follow a 7-day target deletion policy.</span>
      </div>
    </div>
  </footer>

  <!-- Modals: Device Limits & Upcoming Availability -->
  <dialog id="ddeLimitsDialog" class="dde-dialog" aria-labelledby="ddeLimitsTitle">
    <h3 id="ddeLimitsTitle" style="margin:0 0 8px;color:var(--thx-navy);">Local Processing Limits &amp; Privacy</h3>
    <p style="margin:0;font-size:.88rem;color:var(--thx-muted);">
      Free NOX utilities run inside browser memory to protect confidential documents:
    </p>
    <table class="dde-limits-table">
      <thead>
        <tr><th>Limit (Configurable Cap)</th><th>Desktop</th><th>Mobile</th></tr>
      </thead>
      <tbody class="thx-tabular">
        <tr><td>Single PDF file</td><td>40 MB</td><td>15 MB</td></tr>
        <tr><td>Combined job size</td><td>100 MB</td><td>30 MB</td></tr>
        <tr><td>Maximum source files</td><td>20 files</td><td>10 files</td></tr>
        <tr><td>Maximum source pages</td><td>300 pages</td><td>100 pages</td></tr>
      </tbody>
    </table>
    <p style="margin:0 0 14px;font-size:.8rem;color:var(--thx-muted);">
      Note: Caps reflect browser safety limits, not guaranteed device memory or paid provider upload limits.
    </p>
    <button type="button" class="thx-btn thx-btn--navy" data-close-dialog>Close</button>
  </dialog>

  <dialog id="ddeUpcomingDialog" class="dde-dialog" aria-labelledby="ddeUpcomingTitle">
    <h3 id="ddeUpcomingTitle" style="margin:0 0 8px;color:var(--thx-navy);"><span id="ddeUpcomingName">Service</span> &mdash; Upcoming Availability</h3>
    <p style="margin:0 0 12px;font-size:.9rem;color:var(--thx-muted);">
      This workflow unlocks after provider onboarding and sandbox validation. You can explore the E-Stamp preview today or contact our Enterprise Support Desk.
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:10px;">
      <a class="thx-btn thx-btn--primary" href="/e-stamp/">Try E-Stamp Preview</a>
      <a class="thx-btn thx-btn--secondary" href="/support/">Enterprise Support Desk</a>
      <button type="button" class="thx-btn thx-btn--secondary" data-close-dialog>Close</button>
    </div>
  </dialog>
