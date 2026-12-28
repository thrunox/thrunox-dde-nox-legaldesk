<?php
$v = fn(string $rel): string => $rel . '?v=' . (@filemtime(__DIR__ . '/..' . $rel) ?: '20261204');
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Platform Release Roadmap &amp; Architecture | Thrunox DDE</title>
  <meta name="description" content="Dedicated release visibility across Thrunox Digital Document Execution and NOX LegalDesk capabilities.">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="stylesheet" href="<?= $v('/shared/fonts.css') ?>">
  <link rel="stylesheet" href="<?= $v('/shared/tokens.css') ?>">
  <link rel="stylesheet" href="<?= $v('/shared/shell.css') ?>">
  <style>
    .rm-hero {
      background: linear-gradient(135deg, #0f1a22 0%, #14212b 65%, #192b3a 100%);
      color: var(--thx-on-dark);
      padding: clamp(28px, 4vw, 44px) 0;
      border-bottom: 1px solid rgba(200, 150, 65, 0.35);
    }
    .rm-hero h1 { margin: 6px 0 8px; font-size: clamp(1.75rem, 3vw, 2.35rem); font-weight: 800; color: #fff; line-height: 1.12; }
    .rm-hero p { margin: 0; color: var(--thx-on-dark-muted); max-width: 62ch; }
    .rm-band { padding: clamp(28px, 4vw, 48px) 0; }
    .rm-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
    .rm-col {
      background: var(--thx-surface);
      border: 1px solid var(--thx-border);
      border-top: 3px solid var(--thx-gold);
      border-radius: var(--radius-xl);
      padding: 22px;
      display: grid;
      gap: 14px;
      align-content: start;
    }
    .rm-col--live { border-top-color: var(--thx-teal); }
    .rm-item {
      padding: 12px 14px;
      border-radius: 10px;
      background: var(--thx-bg-subtle);
      border: 1px solid var(--thx-border);
      display: grid;
      gap: 4px;
    }
    .rm-item strong { color: var(--thx-navy); font-size: 0.94rem; }
    .rm-item span { font-size: 0.84rem; color: var(--thx-muted); }
    @media (max-width: 960px) { .rm-grid { grid-template-columns: minmax(0, 1fr); } }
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
          <span class="thx-product-sub">Release Roadmap</span>
        </span>
      </a>

      <nav class="thx-nav" aria-label="Primary navigation">
        <a class="thx-nav-link" href="/nox/">NOX LegalDesk</a>
        <a class="thx-nav-link" href="/e-stamp/">E-Stamp Preview</a>
        <a class="thx-nav-link" href="/support/">Enterprise Support</a>
      </nav>

      <div class="thx-nav-right">
        <a class="thx-parent-link" href="/">&larr; Thrunox Corporate</a>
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
        <a href="/nox/">NOX LegalDesk</a>
        <a href="/e-stamp/">E-Stamp Staging Preview</a>
        <a href="/support/">Enterprise Support</a>
      </nav>
    </div>
  </header>

  <section class="rm-hero">
    <div class="thx-container">
      <span class="thx-mono" style="font-size:.74rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--thx-gold-btn);">Platform Availability &amp; Staging Architecture</span>
      <h1>Thrunox DDE + NOX Release Status</h1>
      <p>
        Transparent release states maintained separately from customer workspaces so active preview workflows and upcoming external partner integrations remain easy to distinguish.
      </p>
    </div>
  </section>

  <main class="rm-band">
    <div class="thx-container rm-grid">
      <section class="rm-col rm-col--live" aria-label="Active on staging today">
        <span class="thx-badge thx-badge--local" style="width:fit-content;">Active On Staging</span>
        <h2 style="margin:0;color:var(--thx-navy);font-size:1.2rem;">Available to Test Now</h2>
        <div class="rm-item">
          <strong>NOX On-Device PDF Inspector</strong>
          <span>Browser-local PDF selection, SHA-256 verification, page preview, and signature warning (0 bytes transmitted).</span>
        </div>
        <div class="rm-item">
          <strong>E-Stamp Staging Preview &amp; Auth Portal</strong>
          <span>Local Page-1 preview, mock ₹125 sandbox fee fixture, Google PKCE &amp; Email sign-in, and explicit transfer consent.</span>
        </div>
        <div class="rm-item">
          <strong>Dedicated Enterprise Support Desk</strong>
          <span>Separate inquiry routing at <a href="/support/">/support/</a> wired directly to backend intake.</span>
        </div>
      </section>

      <section class="rm-col" aria-label="Upcoming local preparation tools">
        <span class="thx-badge dde-badge-preview" style="width:fit-content;background:var(--thx-gold-soft);color:var(--thx-gold-deep);border-color:#d4bf98;">Engineering Track</span>
        <h2 style="margin:0;color:var(--thx-navy);font-size:1.2rem;">Local PDF Write Builders</h2>
        <div class="rm-item">
          <strong>Merge, Split &amp; Page Reordering</strong>
          <span>Browser Worker PDF generation allowing local multi-file export without server upload.</span>
        </div>
        <div class="rm-item">
          <strong>Pagination, Annexures &amp; Legal Index</strong>
          <span>Deterministic brief numbering, divider insertion, editable TOC index tables, and clickable outlines.</span>
        </div>
        <div class="rm-item">
          <strong>Zero-Upload Safety Boundaries</strong>
          <span>All local assembly respects desktop (40/100 MB) and mobile (15/30 MB) browser guardrails.</span>
        </div>
      </section>

      <section class="rm-col" aria-label="External provider dependencies">
        <span class="thx-badge thx-badge--upcoming" style="width:fit-content;">Partner &amp; Sandbox Pending</span>
        <h2 style="margin:0;color:var(--thx-navy);font-size:1.2rem;">Upcoming Production Execution</h2>
        <div class="rm-item">
          <strong>Live Pricing Sandbox &amp; Payment Gateway</strong>
          <span>Live state-duty API responses and authenticated payment verification replacing staging test fixtures.</span>
        </div>
        <div class="rm-item">
          <strong>E-Sign &amp; Combined Stamp + Sign</strong>
          <span>Licensed electronic signing, sequential routing, and retry-safe Stage A protection.</span>
        </div>
        <div class="rm-item">
          <strong>CLM Register &amp; Verified WABA Alerts</strong>
          <span>Agreement register lifecycle tracking plus opted-in WhatsApp status notifications with email fallback.</span>
        </div>
      </section>
    </div>
  </main>

  <footer class="thx-footer">
    <div class="thx-container">
      <div class="thx-footer-bottom" style="margin-top:0;border-top:0;padding-top:0;">
        <span>&copy; 2026 Thrunox Systems LLP. DPIIT Recognised Startup (DIPP291502).</span>
        <span><a href="/nox/">Back to NOX LegalDesk</a> &bull; <a href="/support/">Enterprise Support</a></span>
      </div>
    </div>
  </footer>

  <script src="/shared/shell.js" defer></script>
</body>
</html>
