<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NOX LegalDesk Hub | Digital Document Execution &amp; Milestone Roadmap — Thrunox Systems</title>
  <meta name="description" content="Explore Thrunox NOX LegalDesk: try live Milestone 1 E-Stamp document preview on-device, track upcoming eSign, Combined DDE, and CLM milestones (M2-M5), and consult our LegalTech team.">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/nox/nox.css">
</head>
<body class="nox-body">

  <!-- Band 1: Announcement Bar -->
  <div class="nox-announce" role="region" aria-label="Release update">
    <div class="nox-announce-inner">
      <span class="nox-announce-pill">M1 Live Staging</span>
      <span>Milestone 1 Digital E-Stamp browser preview &amp; private draft vault are active now.</span>
      <a class="nox-announce-link" href="/e-stamp/">Launch E-Stamp Workbench &rarr;</a>
    </div>
  </div>

  <!-- Band 2: Cloned Sticky Dark Navbar with Crisp White Logo Pill -->
  <header class="nox-navbar">
    <div class="nox-container nox-nav-inner">
      <a class="nox-brand-link" href="/" aria-label="Back to Thrunox Systems Home">
        <span class="nox-logo-pill">
          <img src="/1000081988-removebg-preview.png" alt="Thrunox Systems">
        </span>
        <span class="nox-brand-badge">NOX LegalDesk</span>
      </a>

      <nav class="nox-nav-links" aria-label="NOX hub sections">
        <a href="#milestones">Milestone Hub</a>
        <a href="#nox-lead-card">Talk to Team</a>
        <a href="#nox-architecture">Privacy Engine</a>
        <a href="/">Thrunox Home</a>
      </nav>

      <div class="nox-nav-actions">
        <a class="nox-nav-btn-ghost" href="/e-stamp/drafts/">Saved Drafts</a>
        <a class="nox-nav-btn-primary" href="/e-stamp/">Free E-Stamp Preview &rarr;</a>
      </div>

      <button
        type="button"
        id="noxMenuToggle"
        class="nox-menu-toggle"
        aria-label="Toggle navigation menu"
        aria-expanded="false"
        aria-controls="noxMobileDrawer">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>
    </div>

    <div id="noxMobileDrawer" class="nox-mobile-drawer">
      <nav class="nox-mobile-drawer-links" aria-label="Mobile NOX navigation">
        <a href="#milestones">Milestone Hub (M1–M5)</a>
        <a href="#nox-lead-card">Talk to Team</a>
        <a href="#nox-architecture">Privacy Architecture</a>
        <a href="/">Back to Thrunox Systems</a>
      </nav>
      <div class="nox-mobile-drawer-ctas">
        <a class="nox-nav-btn-ghost" href="/e-stamp/drafts/">Saved Drafts</a>
        <a class="nox-nav-btn-primary" href="/e-stamp/">Free E-Stamp Preview &rarr;</a>
      </div>
    </div>
  </header>

  <main>
    <!-- Band 3: Split Hero Cloned from Melento Talk-to-Sales -->
    <section id="nox-talk-hero" class="nox-talk-hero" aria-labelledby="nox-hero-heading">
      <div class="nox-container nox-split-grid">

        <!-- Left Column: Value Stack + Checklist + Interactive Architecture Carousel -->
        <div>
          <div class="nox-hero-kicker">Thrunox LegalTech &amp; Compliance Desk</div>
          <h1 id="nox-hero-heading" class="nox-hero-title">Talk to our LegalTech &amp; Compliance team</h1>
          <p class="nox-hero-lead">
            Deploy local-first Digital Document Execution in stages. Inspect PDFs and preview E-Stamping live under Milestone 1 today, or book walkthroughs for our upcoming eSign, Combined DDE, and CLM milestones.
          </p>

          <ul class="nox-check-list">
            <li>
              <span class="nox-check-icon" aria-hidden="true">&#10003;</span>
              <span><strong>On-Device First:</strong> Client-side page rendering and SHA-256 verification stay in your browser (<code>0 bytes uploaded</code> during preview; 40 MB / 300p desktop, 15 MB / 100p mobile).</span>
            </li>
            <li>
              <span class="nox-check-icon" aria-hidden="true">&#10003;</span>
              <span><strong>Private Drafts Vault:</strong> When you choose to save progress, encrypted files store in our private Supabase <code>dde-documents</code> bucket with user-scoped RLS policies.</span>
            </li>
            <li>
              <span class="nox-check-icon" aria-hidden="true">&#10003;</span>
              <span><strong>Staged 5-Milestone Rollout:</strong> Launch Milestone 1 E-Stamp workflows immediately while locking early priority across Milestones 2 through 5.</span>
            </li>
          </ul>

          <!-- Left Lower Carousel (Adapted from Melento Proof Card) -->
          <div id="noxProofCarousel" class="nox-carousel-card" aria-roledescription="carousel" aria-label="NOX LegalDesk highlights">
            <div class="nox-carousel-header">
              <span class="nox-carousel-tag">Live Architecture Walkthrough</span>
              <div class="nox-carousel-controls">
                <button type="button" id="noxPrevSlide" class="nox-arrow-btn" aria-label="Previous highlight">&lsaquo;</button>
                <button type="button" id="noxNextSlide" class="nox-arrow-btn" aria-label="Next highlight">&rsaquo;</button>
              </div>
            </div>

            <div class="nox-slide-viewport">
              <article class="nox-slide is-active" data-slide-index="0">
                <h2>Milestone 1 · E-Stamp Workbench (In Progress)</h2>
                <p>Drop a PDF locally, calibrate Page-1 stamp positioning visually, capture state &amp; party fields, verify fee breakdown via our pricing sandbox, and sync drafts privately.</p>
              </article>
              <article class="nox-slide" data-slide-index="1">
                <h2>Zero-Upload Browser Processing Guarantee</h2>
                <p>No sensitive legal document crosses the wire during inspection or stamping calculation. Handoff triggers strictly on explicit user confirmation.</p>
              </article>
              <article class="nox-slide" data-slide-index="2">
                <h2>Upcoming M2–M5 Enterprise Sequence</h2>
                <p>Planned progressive activation of Aadhaar OTP &amp; DSC eSign (M2), unified Stamp + Sign + KYC (M3), Contract Lifecycle approvals (M4), and offline NOX utilities (M5).</p>
              </article>
            </div>

            <div class="nox-slide-footer">
              <div id="noxCarouselDots" class="nox-dots" role="tablist" aria-label="Carousel slide selector">
                <button type="button" class="nox-dot is-active" aria-label="Slide 1" aria-selected="true"></button>
                <button type="button" class="nox-dot" aria-label="Slide 2" aria-selected="false"></button>
                <button type="button" class="nox-dot" aria-label="Slide 3" aria-selected="false"></button>
              </div>
              <a class="nox-slide-link" href="#milestones">Inspect all 5 milestones &darr;</a>
            </div>
          </div>
        </div>

        <!-- Right Column: Framed Consultation Card with 2x2 Grid + 5 Selectable Capability Tiles -->
        <div id="nox-lead-card" class="nox-form-outer">
          <div class="nox-form-inner">
            <div class="nox-form-head">
              <div>
                <h2>Schedule a NOX LegalDesk Consultation</h2>
                <p>Tell us your workflow stage and select relevant capabilities below.</p>
              </div>
              <span id="noxSelectedCount" class="nox-selected-count">1 selected</span>
            </div>

            <form id="noxConsultationForm" novalidate>
              <div class="nox-form-grid">
                <div class="nox-field">
                  <label for="noxName">Full Name *</label>
                  <input id="noxName" class="nox-input" type="text" name="name" autocomplete="name" required placeholder="e.g., Arjun Mehta">
                </div>
                <div class="nox-field">
                  <label for="noxOrg">Organization *</label>
                  <input id="noxOrg" class="nox-input" type="text" name="organization" autocomplete="organization" required placeholder="e.g., Apex Legal &amp; Finance">
                </div>
                <div class="nox-field">
                  <label for="noxEmail">Work Email *</label>
                  <input id="noxEmail" class="nox-input" type="email" name="email" autocomplete="email" required placeholder="name@company.com">
                </div>
                <div class="nox-field">
                  <label for="noxPhone">Phone / WhatsApp</label>
                  <div class="nox-phone-wrap">
                    <span class="nox-phone-prefix">+91</span>
                    <input id="noxPhone" type="tel" name="phone" autocomplete="tel" placeholder="98765 43210">
                  </div>
                </div>
              </div>

              <div class="nox-field nox-field-full">
                <label for="noxNotes">How can we help with your document workflow?</label>
                <textarea id="noxNotes" class="nox-textarea" name="message" rows="3" placeholder="Share document types, states, monthly volume, or specific milestone questions..."></textarea>
              </div>

              <div>
                <span class="nox-tiles-label">Which capabilities or milestones are you exploring?</span>
                <div id="noxTileGrid" class="nox-tile-grid" role="group" aria-label="Capability selector">
                  <button type="button" class="nox-tile-btn is-selected" data-tile-key="estamp" data-topic="Digital E-Stamp (M1 Live)" aria-pressed="true">
                    <span class="nox-tile-status nox-tile-status--live">Live · M1</span>
                    <span class="nox-tile-name">Digital E-Stamp</span>
                  </button>
                  <button type="button" class="nox-tile-btn" data-tile-key="esign" data-topic="Aadhaar & DSC eSign (M2 Upcoming)" aria-pressed="false">
                    <span class="nox-tile-status">Upcoming</span>
                    <span class="nox-tile-name">M2 · Aadhaar &amp; DSC eSign</span>
                  </button>
                  <button type="button" class="nox-tile-btn" data-tile-key="combined" data-topic="Combined eSign + Stamp (M3 Upcoming)" aria-pressed="false">
                    <span class="nox-tile-status">Upcoming</span>
                    <span class="nox-tile-name">M3 · Combined Stamp + Sign</span>
                  </button>
                  <button type="button" class="nox-tile-btn" data-tile-key="clm" data-topic="CLM & Approvals (M4 Upcoming)" aria-pressed="false">
                    <span class="nox-tile-status">Upcoming</span>
                    <span class="nox-tile-name">M4 · CLM &amp; Approvals</span>
                  </button>
                  <button type="button" class="nox-tile-btn" data-tile-key="nox-offline" data-topic="Offline NOX Engine & API (M5 Gated)" aria-pressed="false">
                    <span class="nox-tile-status">Gated · M5</span>
                    <span class="nox-tile-name">M5 · NOX Engine &amp; AI</span>
                  </button>
                </div>
              </div>

              <div class="nox-form-actions">
                <button type="submit" id="noxSubmitBtn" class="nox-submit-btn">
                  Request Consultation &rarr;
                </button>
                <div class="nox-whatsapp-row">
                  <a id="noxWhatsAppLink" class="nox-whatsapp-link" href="https://wa.me/919980182009" target="_blank" rel="noopener noreferrer">
                    Connect on WhatsApp instead &rarr;
                  </a>
                  <p class="nox-legal-note">
                    By submitting, you agree to our <a href="/terms-and-conditions.pdf" target="_blank" rel="noopener noreferrer">Terms</a> &amp; <a href="/privacy-policy.pdf" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.
                  </p>
                </div>
              </div>

              <div id="noxFormFeedback" class="nox-form-feedback" role="status" aria-live="polite"></div>
            </form>
          </div>
        </div>

      </div>
    </section>

    <!-- Band 4: Architectural Commitment Statement -->
    <section class="nox-quote-band" aria-label="Architectural commitment">
      <div class="nox-container">
        <p class="nox-quote-text">
          &ldquo;Sensitive legal drafts shouldn&rsquo;t be uploaded to remote servers just to preview page placement or calculate statutory duty. NOX LegalDesk runs verification locally first&mdash;and transmits only when you authorize execution.&rdquo;
        </p>
        <div class="nox-quote-attrib">Thrunox Systems · Privacy-First LegalTech Engineering</div>
      </div>
    </section>

    <!-- Band 5: Complete 5-Milestone Feature Roadmap Hub -->
    <section id="milestones" class="nox-milestones-section" aria-labelledby="nox-milestones-heading">
      <div class="nox-container">
        <div class="nox-section-top">
          <div>
            <p class="nox-section-eyebrow">5-Milestone Product Roadmap</p>
            <h2 id="nox-milestones-heading" class="nox-section-title">What is live now &amp; what unlocks next</h2>
          </div>

          <div class="nox-filter-bar" role="group" aria-label="Filter milestones by release stage">
            <button type="button" class="nox-filter-btn" data-milestone-filter="all" aria-pressed="true">All Milestones (5)</button>
            <button type="button" class="nox-filter-btn" data-milestone-filter="live" aria-pressed="false">Live Now (M1)</button>
            <button type="button" class="nox-filter-btn" data-milestone-filter="upcoming" aria-pressed="false">Upcoming (M2–M5)</button>
          </div>
        </div>
        <p id="noxFilterStatus" class="nox-sr-only" aria-live="polite">Showing all 5 NOX LegalDesk milestones.</p>

        <!-- Highlighted Milestone 1 (Live Staging / In Progress) -->
        <article id="milestone-1-card" class="nox-m1-hero">
          <div>
            <span class="nox-status-pill nox-status-pill--live">Milestone 1 · In Progress &amp; Live Staging</span>
            <h3>E-Stamp Document Preview, Pricing &amp; Private Drafts</h3>
            <p class="nox-m1-desc">
              Available immediately for live evaluation. Preview statutory stamp positioning locally in the browser, verify duty estimates against our sandbox ledger, create an account, and store drafts inside encrypted private storage.
            </p>
            <div class="nox-m1-actions">
              <a class="nox-btn-gold" href="/e-stamp/">Open E-Stamp Preview &rarr;</a>
              <a class="nox-btn-dark-outline" href="/e-stamp/drafts/">Open Saved Drafts</a>
            </div>
          </div>

          <div class="nox-m1-features">
            <h4>Active Capabilities &amp; Hardening</h4>
            <ul class="nox-feature-ul">
              <li><span class="nox-dot-gold">&#9679;</span><span>On-device PDF page-1 preview &amp; SHA-256 hash generation with zero remote upload</span></li>
              <li><span class="nox-dot-gold">&#9679;</span><span>Guided state, article, category, first/second party &amp; consideration capture</span></li>
              <li><span class="nox-dot-gold">&#9679;</span><span>Server-validated duty breakdown via <code>pricing_sandbox.php</code> before saving</span></li>
              <li><span class="nox-dot-gold">&#9679;</span><span>Account sign-up, password reset, WhatsApp opt-in &amp; private <code>dde-documents</code> bucket sync</span></li>
            </ul>
          </div>
        </article>

        <!-- Upcoming & Gated Milestones Grid (M2 to M5) -->
        <div class="nox-upcoming-grid">
          <article class="nox-m-card" data-milestone-group="upcoming">
            <div>
              <div class="nox-m-card-head">
                <span class="nox-m-code">MILESTONE 02</span>
                <span class="nox-status-pill nox-status-pill--upcoming">Upcoming</span>
              </div>
              <h3>eSign &amp; Verified Execution Flows</h3>
              <p>Multi-party electronic signature workflows integrated cleanly with your stamped agreement structure.</p>
              <ul>
                <li>Aadhaar OTP &amp; DSC token signer coordination</li>
                <li>Sequential &amp; parallel signing invite order</li>
                <li>Signed hash certificates &amp; immutable audit log entries</li>
              </ul>
            </div>
            <div class="nox-m-card-foot">
              <span class="nox-m-gate-note">Status: Upcoming · Staging Queue</span>
              <button
                type="button"
                class="nox-m-waitlist-btn"
                data-select-tile="esign"
                data-preset-note="Interested in early access for Milestone 2 (Aadhaar & DSC eSign).">
                Request M2 Early Access &rarr;
              </button>
            </div>
          </article>

          <article class="nox-m-card" data-milestone-group="upcoming">
            <div>
              <div class="nox-m-card-head">
                <span class="nox-m-code">MILESTONE 03</span>
                <span class="nox-status-pill nox-status-pill--upcoming">Upcoming · P1 Gated</span>
              </div>
              <h3>Combined eSign + E-Stamp &amp; KYC</h3>
              <p>Unified single-session legal packet execution combining statutory duty stamping, KYC checks, and execution.</p>
              <ul>
                <li>Single consent &amp; payment packet for stamp + sign</li>
                <li>Optional participant KYC verification hooks</li>
                <li>Automated execution bundle download &amp; archival</li>
              </ul>
            </div>
            <div class="nox-m-card-foot">
              <span class="nox-m-gate-note">Status: Upcoming · P1 Gated</span>
              <button
                type="button"
                class="nox-m-waitlist-btn"
                data-select-tile="combined"
                data-preset-note="Interested in Milestone 3 (Combined Stamp + eSign + KYC) roadmap briefing.">
                Request M3 Briefing &rarr;
              </button>
            </div>
          </article>

          <article class="nox-m-card" data-milestone-group="upcoming">
            <div>
              <div class="nox-m-card-head">
                <span class="nox-m-code">MILESTONE 04</span>
                <span class="nox-status-pill nox-status-pill--upcoming">Upcoming · P1 Enterprise</span>
              </div>
              <h3>CLM Templates &amp; Approval Routing</h3>
              <p>End-to-end Contract Lifecycle Management before and after stamp and signature execution.</p>
              <ul>
                <li>Standardized agreement templates &amp; variable autofill</li>
                <li>Multi-level internal legal &amp; finance sign-off gates</li>
                <li>Renewal tracking, obligation deadlines &amp; version history</li>
              </ul>
            </div>
            <div class="nox-m-card-foot">
              <span class="nox-m-gate-note">Status: Upcoming · Enterprise Queue</span>
              <button
                type="button"
                class="nox-m-waitlist-btn"
                data-select-tile="clm"
                data-preset-note="Interested in Milestone 4 (CLM Templates & Approval Routing) walkthrough.">
                Request M4 Walkthrough &rarr;
              </button>
            </div>
          </article>

          <article class="nox-m-card" data-milestone-group="upcoming">
            <div>
              <div class="nox-m-card-head">
                <span class="nox-m-code">MILESTONE 05</span>
                <span class="nox-status-pill nox-status-pill--gated">Upcoming · P2 Gated</span>
              </div>
              <h3>Offline NOX Utilities &amp; Enterprise APIs</h3>
              <p>Expanded privacy-first PDF utilities alongside high-volume enterprise connectors and webhook orchestration.</p>
              <ul>
                <li>Zero-upload Merge, Split, Protect &amp; Compress browser toolkit</li>
                <li>ERP / CRM execution APIs &amp; real-time webhook status events</li>
                <li>Structured clause redline insights under strict human review</li>
              </ul>
            </div>
            <div class="nox-m-card-foot">
              <span class="nox-m-gate-note">Status: Gated P2 · Partner Priority</span>
              <button
                type="button"
                class="nox-m-waitlist-btn"
                data-select-tile="nox-offline"
                data-preset-note="Interested in Milestone 5 (Offline NOX Toolkit & Enterprise APIs) waitlist.">
                Join M5 Waitlist &rarr;
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Band 6: Local-First Architecture & Guardrails -->
    <section id="nox-architecture" class="nox-arch-section" aria-labelledby="nox-arch-heading">
      <div class="nox-container">
        <p class="nox-section-eyebrow">Engineering &amp; Compliance Guardrails</p>
        <h2 id="nox-arch-heading" class="nox-section-title">Built around transparent architectural boundaries</h2>

        <div class="nox-arch-grid">
          <div class="nox-arch-card">
            <span class="nox-arch-code">PRIVACY BOUNDARY</span>
            <h3>Zero-Upload Local Inspection</h3>
            <p>PDF previewing, stamp overlay positioning, and SHA-256 hashing run directly inside browser memory with 0 bytes transmitted prior to explicit draft save.</p>
          </div>
          <div class="nox-arch-card">
            <span class="nox-arch-code">DEVICE ENVELOPES</span>
            <h3>Predictable Client Limits</h3>
            <p>Bounded browser limits prevent crashes across devices: up to <strong>40 MB / 300 pages</strong> on desktop browsers and <strong>15 MB / 100 pages</strong> on mobile devices.</p>
          </div>
          <div class="nox-arch-card">
            <span class="nox-arch-code">VAULT GOVERNANCE</span>
            <h3>Scoped Private Draft Storage</h3>
            <p>Saved drafts stay isolated inside authenticated <code>dde-documents</code> storage backed by row-level access policies until you export or proceed.</p>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Band 7: Footer -->
  <footer class="nox-footer">
    <div class="nox-container">
      <div class="nox-footer-inner">
        <a class="nox-brand-link" href="/" aria-label="Thrunox Systems Home">
          <span class="nox-logo-pill">
            <img src="/1000081988-removebg-preview.png" alt="Thrunox Systems">
          </span>
          <span class="nox-brand-badge">NOX LegalDesk</span>
        </a>

        <div class="nox-footer-links">
          <a href="/">Thrunox Home</a>
          <a href="/#services">Services</a>
          <a href="/e-stamp/">M1 E-Stamp Preview</a>
          <a href="/e-stamp/drafts/">Saved Drafts</a>
          <a href="/terms-and-conditions.pdf" target="_blank" rel="noopener noreferrer">Terms</a>
          <a href="/privacy-policy.pdf" target="_blank" rel="noopener noreferrer">Privacy</a>
        </div>
      </div>

      <div class="nox-footer-bottom">
        <span>Thrunox Systems Pvt. Ltd. · Digital Compliance, Governance &amp; LegalTech Solutions</span>
        <span>Desk: <a href="mailto:contact@thrunoxsystems.in" style="color:#f3cf8e;text-decoration:none;">contact@thrunoxsystems.in</a></span>
      </div>
    </div>
  </footer>

  <script src="/nox/nox.js" defer></script>
</body>
</html>
