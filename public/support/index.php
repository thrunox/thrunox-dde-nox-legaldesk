<?php
$v = fn(string $rel): string => $rel . '?v=' . (@filemtime(__DIR__ . '/..' . $rel) ?: '20261204');
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Enterprise Support &amp; Execution Desk | Thrunox DDE</title>
  <meta name="description" content="Connect with Thrunox Systems LLP for Digital Document Execution onboarding, E-Sign, Combined Stamp + Sign, Contract Management, and security documentation.">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="stylesheet" href="<?= $v('/shared/fonts.css') ?>">
  <link rel="stylesheet" href="<?= $v('/shared/tokens.css') ?>">
  <link rel="stylesheet" href="<?= $v('/shared/shell.css') ?>">
  <style>
    .sup-hero {
      background: linear-gradient(135deg, #0f1a22 0%, #14212b 65%, #192b3a 100%);
      color: var(--thx-on-dark);
      padding: clamp(28px, 4vw, 44px) 0;
      border-bottom: 1px solid rgba(200, 150, 65, 0.35);
    }
    .sup-hero h1 { margin: 6px 0 8px; font-size: clamp(1.75rem, 3vw, 2.35rem); font-weight: 800; color: #fff; line-height: 1.12; }
    .sup-hero p { margin: 0; color: var(--thx-on-dark-muted); max-width: 60ch; }
    .sup-band { padding: clamp(28px, 4vw, 48px) 0; }
    .sup-grid { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: clamp(20px, 3vw, 34px); align-items: start; }
    .sup-card {
      background: var(--thx-surface);
      border: 1px solid var(--thx-border);
      border-top: 3px solid var(--thx-gold);
      border-radius: var(--radius-xl);
      padding: clamp(20px, 3vw, 28px);
      box-shadow: var(--shadow-card);
    }
    .sup-field-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    .sup-label { display: block; font-size: 0.86rem; font-weight: 700; color: var(--thx-navy); margin-bottom: 6px; }
    .sup-input, .sup-select, .sup-textarea {
      width: 100%;
      min-height: 44px;
      padding: 10px 12px;
      border: 1px solid var(--thx-border-strong);
      border-radius: var(--radius-md);
      font-family: inherit;
      font-size: 0.92rem;
      color: var(--thx-ink);
      background: var(--thx-surface);
    }
    .sup-textarea { min-height: 112px; resize: vertical; }
    .sup-radios { display: flex; flex-wrap: wrap; gap: 14px; padding-top: 4px; }
    .sup-radio-lbl { display: inline-flex; align-items: center; gap: 6px; font-size: 0.88rem; font-weight: 600; color: var(--thx-ink); cursor: pointer; }
    .sup-status {
      margin-top: 14px;
      padding: 12px 14px;
      border-radius: var(--radius-md);
      font-size: 0.88rem;
      font-weight: 600;
      border: 1px solid var(--thx-border);
      background: var(--thx-bg-subtle);
    }
    .sup-status.is-ok { background: var(--thx-teal-soft); border-color: #99d5ce; color: var(--thx-teal); }
    .sup-status.is-err { background: #fef2f2; border-color: #fecaca; color: #b42318; }
    .sup-aside-stack { display: grid; gap: 16px; }
    .sup-channel {
      background: var(--thx-surface);
      border: 1px solid var(--thx-border);
      border-radius: var(--radius-lg);
      padding: 18px;
      display: grid;
      gap: 8px;
    }
    @media (max-width: 960px) {
      .sup-grid, .sup-field-row { grid-template-columns: minmax(0, 1fr); }
    }
  </style>
<link rel="stylesheet" href="/shared/theme.css?v=1">
<script src="/shared/theme.js?v=1"></script>
<script defer src="/shared/activity.js"></script>
</head>
<body class="thx-app-body">

  <header class="thx-header">
    <div class="thx-container thx-header-inner">
      <a class="thx-brand" href="/nox/" aria-label="Thrunox Digital Document Execution Home">
        <img src="/1000081988-removebg-preview.png" alt="Thrunox Systems LLP">
        <span class="thx-brand-divider" aria-hidden="true"></span>
        <span class="thx-product-id">
          <span class="thx-product-name">Thrunox DDE</span>
          <span class="thx-product-sub">Enterprise Support Desk</span>
        </span>
      </a>

      <nav class="thx-nav" aria-label="Primary navigation">
        <div class="thx-nav-item" data-dropdown-root>
          <button type="button" class="thx-nav-trigger" data-dropdown-trigger aria-expanded="false" aria-controls="supExecDropdown">
            Digital Execution
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div id="supExecDropdown" class="thx-dropdown" role="menu">
            <a href="/e-stamp/" role="menuitem"><span>E-Stamp</span><span class="thx-badge thx-badge--upcoming" style="background:rgba(234,196,123,.2);color:var(--thx-gold-deep);border-color:#d4bf98;">Staging Preview</span></a>
            <a href="/nox/#services" role="menuitem"><span>E-Sign</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
            <a href="/nox/#services" role="menuitem"><span>E-Stamp + E-Sign</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
            <a href="/nox/#services" role="menuitem"><span>Contract Management</span><span class="thx-badge thx-badge--upcoming">Upcoming</span></a>
          </div>
        </div>
        <a class="thx-nav-link" href="/nox/">NOX LegalDesk</a>
        <a class="thx-nav-link" href="/e-stamp/drafts/">Track Order</a>
        <a class="thx-nav-link" href="/support/" aria-current="page">Enterprise Support</a>
      </nav>

      <div class="thx-nav-right">
        <a class="thx-parent-link" href="/">&larr; Thrunox Corporate</a>
        <a class="thx-signin-link" href="/e-stamp/drafts/">Sign In</a>
        <a class="thx-btn thx-btn--primary" href="/e-stamp/">Start Execution</a>
      </div>

      <div class="thx-mobile-actions">
        <a class="thx-btn thx-btn--primary" style="min-height:40px;padding:6px 12px;font-size:.82rem;" href="/e-stamp/">Start</a>
        <button type="button" id="thxMenuBtn" class="thx-menu-btn" aria-label="Open navigation menu" aria-expanded="false" aria-controls="thxDrawer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
        </button>
      </div>
    </div>

    <div id="thxDrawer" class="thx-drawer">
      <nav class="thx-drawer-links" aria-label="Mobile navigation">
        <a href="/nox/">NOX LegalDesk Home</a>
        <a href="/nox/tools/">Free PDF Tools</a>
        <a href="/e-stamp/">E-Stamp Staging Preview</a>
        <a href="/e-stamp/drafts/">Track Order / Sign In</a>
        <a href="/roadmap/">Release Roadmap</a>
      </nav>
    </div>
  </header>

  <section class="sup-hero">
    <div class="thx-container">
      <span class="thx-mono" style="font-size:.74rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--thx-gold-btn);">Enterprise Desk &amp; Onboarding</span>
      <h1>Digital Document Execution Consultation</h1>
      <p>
        Separated cleanly from free NOX PDF tools so lawyers, startups, and legal operations teams can discuss volume execution, upcoming E-Sign/CLM modules, or security compliance directly with Thrunox.
      </p>
    </div>
  </section>

  <main class="sup-band">
    <div class="thx-container sup-grid">
      <section class="sup-card" aria-labelledby="sup-form-title">
        <h2 id="sup-form-title" style="margin:0 0 6px;font-size:1.35rem;color:var(--thx-navy);">Send an Enterprise Execution Inquiry</h2>
        <p style="margin:0 0 18px;font-size:.88rem;color:var(--thx-muted);">
          Requests submit directly to Thrunox staging inquiry intake (no PDF files uploaded here).
        </p>

        <form id="supInquiryForm" novalidate style="display:grid;gap:14px;">
          <div class="sup-field-row">
            <div>
              <label class="sup-label" for="supName">Full Name <span style="color:#b42318">*</span></label>
              <input class="sup-input" id="supName" name="name" type="text" required placeholder="Priya Sharma">
            </div>
            <div>
              <label class="sup-label" for="supOrg">Organisation / Firm</label>
              <input class="sup-input" id="supOrg" name="organization" type="text" placeholder="Law Chambers / Company LLP">
            </div>
          </div>

          <div class="sup-field-row">
            <div>
              <label class="sup-label" for="supEmail">Business Email <span style="color:#b42318">*</span></label>
              <input class="sup-input" id="supEmail" name="email" type="email" required placeholder="legal@company.in">
            </div>
            <div>
              <label class="sup-label" for="supPhone">Phone / WhatsApp</label>
              <input class="sup-input" id="supPhone" name="phone" type="tel" placeholder="+91 98XXXXXXXX">
            </div>
          </div>

          <div>
            <label class="sup-label" for="supInterest">Workflow Interest</label>
            <select class="sup-select" id="supInterest" name="interest">
              <option value="Enterprise E-Stamp Onboarding">Enterprise E-Stamp Onboarding</option>
              <option value="E-Sign">E-Sign Early Access &amp; Workflow</option>
              <option value="Combined">Combined E-Stamp + E-Sign Integration</option>
              <option value="CLM">Contract Lifecycle Management (CLM)</option>
              <option value="Corporate Legal">Legal Team &amp; Security Architecture Review</option>
              <option value="General Corporate Inquiry">General Support / Custom Volume</option>
            </select>
          </div>

          <div>
            <span class="sup-label">Preferred Response Channel</span>
            <div class="sup-radios">
              <label class="sup-radio-lbl"><input type="radio" name="preferred_method" value="Email" checked> Email</label>
              <label class="sup-radio-lbl"><input type="radio" name="preferred_method" value="WhatsApp"> WhatsApp</label>
              <label class="sup-radio-lbl"><input type="radio" name="preferred_method" value="Phone"> Phone</label>
            </div>
          </div>

          <div>
            <label class="sup-label" for="supMessage">Requirement Summary <span style="color:#b42318">*</span></label>
            <textarea class="sup-textarea" id="supMessage" name="message" required placeholder="Share states/jurisdictions, expected monthly agreements, or integration timeline..."></textarea>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
            <button id="supSubmitBtn" type="submit" class="thx-btn thx-btn--primary">Submit Inquiry</button>
            <a class="thx-btn thx-btn--secondary" href="/nox/">Back to NOX LegalDesk</a>
          </div>

          <div id="supStatusBox" class="sup-status" role="status" aria-live="polite" hidden></div>
        </form>
      </section>

      <aside class="sup-aside-stack" aria-label="Direct contact and troubleshooting">
        <div class="sup-channel">
          <span class="thx-badge thx-badge--local" style="width:fit-content;">Direct Channels</span>
          <h3 style="margin:2px 0;font-size:1.05rem;color:var(--thx-navy);">Speak with Thrunox Partner Desk</h3>
          <p style="margin:0;font-size:.86rem;color:var(--thx-muted);">
            Email: <a href="mailto:contact@thrunoxsystems.in">contact@thrunoxsystems.in</a><br>
            Phone: <a href="tel:+919980182009">+91-9980182009</a>
          </p>
          <a class="thx-btn thx-btn--navy" href="https://wa.me/919980182009?text=Hello%20Thrunox%20Systems%2C%20I%20would%20like%20to%20discuss%20Digital%20Document%20Execution%20onboarding." target="_blank" rel="noopener noreferrer">
            Open WhatsApp Desk &rarr;
          </a>
        </div>

        <div class="sup-channel">
          <h3 style="margin:0;font-size:1.02rem;color:var(--thx-navy);">Looking for Free PDF Tools or Drafts?</h3>
          <p style="margin:0;font-size:.86rem;color:var(--thx-muted);">
            You do not need support onboarding to inspect PDFs on-device or test E-Stamp placement previews.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <a class="thx-btn thx-btn--secondary" href="/nox/">Free NOX Tools &rarr;</a>
            <a class="thx-btn thx-btn--secondary" href="/e-stamp/">E-Stamp Preview &rarr;</a>
          </div>
        </div>

        <div class="sup-channel" style="background:var(--thx-teal-soft);border-color:#99d5ce;">
          <strong style="color:var(--thx-navy);font-size:.94rem;">Browser Limits Reference</strong>
          <p style="margin:0;font-size:.82rem;color:var(--thx-ink);">
            NOX free PDF preflight caps: <strong>40 MB/file, 100 MB job, 20 files, 300 pages</strong> on desktop; <strong>15 MB/file, 30 MB job, 10 files, 100 pages</strong> on mobile.
          </p>
        </div>
      </aside>
    </div>
  </main>

  <footer class="thx-footer">
    <div class="thx-container">
      <div class="thx-footer-grid">
        <div>
          <span class="thx-footer-logo-pill"><img src="/1000081988-removebg-preview.png" alt="Thrunox Systems LLP"></span>
          <p style="margin:0 0 8px;font-size:.86rem;max-width:34ch;">Notions in Motion. Results in Reality. Thrunox Systems LLP.</p>
        </div>
        <div>
          <h3>Platform</h3>
          <ul>
            <li><a href="/nox/">NOX LegalDesk Home</a></li>
            <li><a href="/nox/tools/">Free PDF Tools</a></li>
            <li><a href="/e-stamp/">E-Stamp Staging Preview</a></li>
          </ul>
        </div>
        <div>
          <h3>Account &amp; Roadmap</h3>
          <ul>
            <li><a href="/e-stamp/drafts/">Customer Portal / Drafts</a></li>
            <li><a href="/roadmap/">Release Roadmap</a></li>
            <li><a href="/">Thrunox Corporate Site</a></li>
          </ul>
        </div>
        <div>
          <h3>Legal</h3>
          <ul>
            <li><a href="/privacy-policy.pdf" target="_blank" rel="noopener noreferrer">Privacy Policy</a></li>
            <li><a href="/terms-and-conditions.pdf" target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</a></li>
            <li><a href="mailto:contact@thrunoxsystems.in">contact@thrunoxsystems.in</a></li>
          </ul>
        </div>
      </div>
      <div class="thx-footer-bottom">
        <span>&copy; 2026 Thrunox Systems LLP. All Rights Reserved.</span>
        <span>DPIIT Recognised Startup (DIPP291502)</span>
      </div>
    </div>
  </footer>

  <script src="/shared/shell.js" defer></script>
  <script src="/support/support.js" defer></script>
</body>
</html>
