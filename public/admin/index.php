<?php
/**
 * Thrunox Systems — Admin Dashboard & Analytics Portal
 *
 * Protected behind PIN session authentication (api/admin_api.php).
 * Features:
 * - Client enquiries management, search, filter, detail modal & CSV export
 * - Section attention & service breakdown 3D charts (Highcharts 3D)
 * - Automatic 10-minute website health & error checks
 * - Direct link to Repository Audit Trail & reports
 */

ini_set('session.cookie_httponly', 1);
ini_set('session.use_only_cookies', 1);
if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
    ini_set('session.cookie_secure', 1);
}
session_start();

$is_authenticated = false;
if (!empty($_SESSION['thrunox_admin_auth']) && $_SESSION['thrunox_admin_auth'] === true) {
    if (time() - ($_SESSION['thrunox_admin_time'] ?? 0) < 1800) {
        $_SESSION['thrunox_admin_time'] = time();
        $is_authenticated = true;
    } else {
        $_SESSION['thrunox_admin_auth'] = false;
    }
}
?>
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Thrunox Systems — Admin Dashboard</title>
  <link rel="icon" href="../logo.png">

  <script>
    (function () {
      try {
        var saved = localStorage.getItem('thx-admin-theme');
        document.documentElement.setAttribute('data-theme', saved === 'dark' ? 'dark' : 'light');
      } catch (e) {}
    })();
  </script>

  <link rel="stylesheet" href="../shared/fonts.css">
  <link rel="stylesheet" href="admin-theme.css?v=3">

  <script src="https://unpkg.com/lucide@latest"></script>
  <script src="js/highcharts.js"></script>
  <script src="js/highcharts-3d.js"></script>
</head>
<body>

  <!-- ============================================================== -->
  <!-- 1. SIGN-IN SCREEN                                              -->
  <!-- ============================================================== -->
  <div id="loginOverlay" class="adm-login-overlay <?= $is_authenticated ? 'adm-hidden' : '' ?>">
    <div class="adm-login-card">
      <div class="adm-login-brand">
        <div class="adm-login-logo-box">
          <img src="../logo.png" alt="Thrunox Systems">
        </div>
        <div>
          <div class="adm-login-brand-name">Thrunox Systems</div>
          <div class="adm-login-brand-sub">Admin Portal</div>
        </div>
      </div>

      <h1 class="adm-login-title">Sign in to Admin</h1>
      <p class="adm-login-desc">Enter your administrator PIN to manage client enquiries, check website health, and review the audit trail.</p>

      <div id="loginError" class="adm-login-error adm-hidden" role="alert">
        <i data-lucide="alert-circle" style="width:16px;height:16px;flex-shrink:0;"></i>
        <span id="loginErrorText">Invalid PIN. Please try again.</span>
      </div>

      <form id="loginForm" onsubmit="handleLogin(event)">
        <div style="margin-bottom:16px;">
          <label for="adminPin" class="adm-field-label">Administrator PIN</label>
          <div class="adm-pin-wrap">
            <input type="password" id="adminPin" class="adm-pin-input" autofocus placeholder="Enter PIN" required autocomplete="current-password">
            <button type="button" class="adm-pin-toggle" onclick="togglePinVisibility()" aria-label="Show or hide PIN" title="Show or hide PIN">
              <i data-lucide="eye" id="pinEyeIcon" style="width:17px;height:17px;"></i>
            </button>
          </div>
        </div>
        <button type="submit" id="loginBtn" class="adm-btn adm-btn-primary adm-btn-lg">
          <i data-lucide="lock"></i> Sign in
        </button>
      </form>

      <div class="adm-login-footer">
        <span>Protected session &middot; 30 min timeout</span>
        <a href="../">Back to website</a>
      </div>
    </div>
  </div>

  <!-- ============================================================== -->
  <!-- 2. AUTHENTICATED ADMIN DASHBOARD                               -->
  <!-- ============================================================== -->
  <div id="dashboardApp" class="adm-app <?= $is_authenticated ? '' : 'adm-hidden' ?>">

    <!-- Shared Sticky Header -->
    <header class="adm-header">
      <div class="adm-header-inner">
        <a href="index.php" class="adm-brand">
          <div class="adm-brand-logo">
            <img src="../logo.png" alt="Thrunox Systems">
          </div>
          <div>
            <div class="adm-brand-title">Thrunox Systems</div>
            <div class="adm-brand-sub"><span class="adm-brand-dot"></span> Admin Portal</div>
          </div>
        </a>

        <nav class="adm-nav" aria-label="Admin navigation">
          <a href="index.php" class="adm-nav-link active" aria-current="page">
            <i data-lucide="layout-dashboard"></i> Dashboard
          </a>
          <a href="audit.php" class="adm-nav-link">
            <i data-lucide="history"></i> Audit Trail
          </a>
          <a href="../" target="_blank" rel="noopener" class="adm-nav-link">
            <i data-lucide="external-link"></i> View Website
          </a>
        </nav>

        <div class="adm-header-actions">
          <button type="button" class="adm-btn adm-btn-icon" onclick="toggleTheme()" aria-label="Toggle light or dark theme" title="Switch light / dark theme">
            <i data-lucide="moon" id="themeIcon"></i>
          </button>
          <button type="button" class="adm-btn adm-btn-danger-ghost" onclick="handleLogout()">
            <i data-lucide="log-out"></i> <span class="adm-hide-sm">Sign out</span>
          </button>
        </div>
      </div>

      <!-- Mobile Navigation Strip -->
      <nav class="adm-mobile-nav" aria-label="Mobile admin navigation">
        <a href="index.php" class="adm-nav-link active">Dashboard</a>
        <a href="audit.php" class="adm-nav-link">Audit Trail</a>
        <a href="../" target="_blank" rel="noopener" class="adm-nav-link">View Website</a>
      </nav>
    </header>

    <main class="adm-main">

      <!-- Page Heading & Live Status -->
      <section class="adm-page-head">
        <div>
          <div class="adm-eyebrow">
            <i data-lucide="sparkles" style="width:14px;height:14px;"></i>
            <span>Overview</span>
          </div>
          <h1 class="adm-page-title">Admin Dashboard</h1>
          <p class="adm-page-desc">See client enquiries, where visitors spend their time, and whether the website is running smoothly.</p>
        </div>

        <div class="adm-head-actions">
          <div id="healthBadge" class="adm-badge adm-badge-ok" style="padding:7px 13px;font-size:12.5px;">
            <span class="adm-status-dot adm-pulse"></span>
            <span id="healthStatusText">All systems healthy</span>
          </div>
          <div class="adm-integrity-chip adm-hide-sm">
            <i data-lucide="clock" style="width:14px;height:14px;"></i>
            <span>Next check: <strong id="countdownTimer" class="adm-tabular adm-text-ink">10:00</strong></span>
          </div>
          <button type="button" onclick="runDiagnosticCheck(true)" class="adm-btn">
            <i data-lucide="refresh-cw" id="diagIcon"></i> Run check
          </button>
        </div>
      </section>

      <!-- Key Metrics -->
      <section class="adm-kpi-grid-4" aria-label="Key metrics">
        <div class="adm-kpi">
          <div class="adm-kpi-top">
            <span class="adm-kpi-label">Client Enquiries</span>
            <div class="adm-kpi-icon adm-icon-teal"><i data-lucide="inbox"></i></div>
          </div>
          <div class="adm-kpi-value" id="kpiTotalInquiries">0</div>
          <div class="adm-kpi-foot">Saved from website forms</div>
        </div>

        <div class="adm-kpi">
          <div class="adm-kpi-top">
            <span class="adm-kpi-label">Unique Visitors</span>
            <div class="adm-kpi-icon adm-icon-info"><i data-lucide="users"></i></div>
          </div>
          <div class="adm-kpi-value" id="kpiUniqueVisitors">1</div>
          <div class="adm-kpi-foot">Unique daily visitor sessions</div>
        </div>

        <div class="adm-kpi">
          <div class="adm-kpi-top">
            <span class="adm-kpi-label">Most Viewed Section</span>
            <div class="adm-kpi-icon adm-icon-gold"><i data-lucide="eye"></i></div>
          </div>
          <div class="adm-kpi-value adm-kpi-value-sm adm-truncate" id="kpiTopSection">Services</div>
          <div class="adm-kpi-foot">Longest average reading time</div>
        </div>

        <div class="adm-kpi">
          <div class="adm-kpi-top">
            <span class="adm-kpi-label">Website Health</span>
            <div class="adm-kpi-icon adm-icon-ok"><i data-lucide="shield-check"></i></div>
          </div>
          <div class="adm-kpi-value adm-text-ok" id="kpiHealthScore">100%</div>
          <div class="adm-kpi-foot">Response time: <strong id="kpiLatency" class="adm-text-ink adm-tabular">-- ms</strong></div>
        </div>
      </section>

      <!-- Charts -->
      <section class="adm-grid-2">
        <div class="adm-card adm-card-pad">
          <div class="adm-card-head">
            <div>
              <h2 class="adm-card-title">Where visitors spend time</h2>
              <p class="adm-card-sub">Share of attention across website sections</p>
            </div>
            <span class="adm-badge adm-badge-teal">3D View</span>
          </div>
          <div id="chartSectionExposure" class="adm-chart-box" style="min-height:330px;height:330px;"></div>
          <div style="margin-top:10px;padding-top:12px;border-top:1px solid var(--adm-border);display:flex;justify-content:space-between;font-size:12px;color:var(--adm-muted);">
            <span>Hover a slice to see exact seconds</span>
            <span>Weighted by time on page</span>
          </div>
        </div>

        <div class="adm-card adm-card-pad">
          <div class="adm-card-head">
            <div>
              <h2 class="adm-card-title">Enquiries by service</h2>
              <p class="adm-card-sub">Which services clients ask about most</p>
            </div>
            <span class="adm-badge adm-badge-gold">Lead Share</span>
          </div>
          <div id="chartInquiryBreakdown" class="adm-chart-box" style="min-height:330px;height:330px;"></div>
          <div style="margin-top:10px;padding-top:12px;border-top:1px solid var(--adm-border);display:flex;justify-content:space-between;font-size:12px;color:var(--adm-muted);">
            <span>Hover a slice to inspect enquiry count</span>
            <span>Updates with latest submissions</span>
          </div>
        </div>
      </section>

      <!-- Client Enquiries Table -->
      <section class="adm-card" style="overflow:hidden;">
        <div class="adm-card-head-border">
          <div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <h2 class="adm-card-title">Client Enquiries</h2>
              <span id="tableCountBadge" class="adm-badge adm-badge-teal">0 enquiries</span>
            </div>
            <p class="adm-card-sub">Messages sent through the Quick Inquiry popup, Contact form, and WhatsApp links</p>
          </div>

          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
            <div class="adm-search-wrap" style="width:230px;">
              <i data-lucide="search"></i>
              <input type="text" id="inqSearchInput" class="adm-input" oninput="filterInquiries()" placeholder="Search name, email, topic...">
            </div>

            <select id="inqCategoryFilter" class="adm-select" onchange="filterInquiries()" aria-label="Filter by service">
              <option value="ALL">All services</option>
              <option value="Project Management">Project Management &amp; Ops</option>
              <option value="Compliance">Compliance &amp; Cyber Security</option>
              <option value="ESG">ESG Advisory</option>
              <option value="Healthcare">Healthcare RCM</option>
              <option value="General">General Inquiries</option>
            </select>

            <a href="../api/admin_api.php?action=export_csv" target="_blank" class="adm-btn">
              <i data-lucide="download"></i> Export CSV
            </a>
          </div>
        </div>

        <div class="adm-table-wrap">
          <table class="adm-table">
            <thead>
              <tr>
                <th>Date &amp; Time</th>
                <th>Client / Company</th>
                <th>Service</th>
                <th>Contact</th>
                <th>Preferred</th>
                <th style="text-align:right;">Actions</th>
              </tr>
            </thead>
            <tbody id="inquiriesTableBody">
              <tr>
                <td colspan="6" style="text-align:center;padding:40px;color:var(--adm-muted);">
                  <i data-lucide="loader" class="adm-spin" style="width:20px;height:20px;margin:0 auto 8px;display:block;color:var(--adm-teal);"></i>
                  Loading enquiries...
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="adm-table-foot">
          <span id="filteredShowingText">Showing 0 of 0 enquiries</span>
          <span style="display:inline-flex;align-items:center;gap:6px;">
            <i data-lucide="lock" style="width:13px;height:13px;color:var(--adm-ok-text);"></i> Protected by administrator sign-in
          </span>
        </div>
      </section>

      <!-- Website Health Checks -->
      <section class="adm-card adm-card-pad">
        <div class="adm-card-head" style="padding-bottom:16px;border-bottom:1px solid var(--adm-border);">
          <div>
            <h2 class="adm-card-title">Website Health Checks</h2>
            <p class="adm-card-sub">Automatic checks run every 10 minutes to make sure pages, storage, and security settings work properly.</p>
          </div>

          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <span style="font-size:12.5px;color:var(--adm-muted);">Next automatic check <strong id="countdownProgressText" class="adm-text-ink adm-tabular">in 10m 00s</strong></span>
            <button type="button" onclick="runDiagnosticCheck(true)" class="adm-btn adm-btn-sm">
              <i data-lucide="play"></i> Check now
            </button>
          </div>
        </div>

        <div class="adm-grid-3" id="healthChecksGrid">
          <div class="adm-check-tile">
            <div class="adm-check-icon"><i data-lucide="globe"></i></div>
            <div style="flex:1;min-width:0;">
              <div class="adm-check-head">
                <h3 class="adm-check-title">Website Response</h3>
                <span class="adm-badge adm-badge-ok" id="diagServerBadge">OK</span>
              </div>
              <p class="adm-check-detail" id="diagServerDetail">Checking server status...</p>
            </div>
          </div>

          <div class="adm-check-tile">
            <div class="adm-check-icon"><i data-lucide="shield-check"></i></div>
            <div style="flex:1;min-width:0;">
              <div class="adm-check-head">
                <h3 class="adm-check-title">Secure Connection (HTTPS)</h3>
                <span class="adm-badge adm-badge-ok" id="diagSslBadge">OK</span>
              </div>
              <p class="adm-check-detail" id="diagSslDetail">Checking connection...</p>
            </div>
          </div>

          <div class="adm-check-tile">
            <div class="adm-check-icon"><i data-lucide="hard-drive"></i></div>
            <div style="flex:1;min-width:0;">
              <div class="adm-check-head">
                <h3 class="adm-check-title">Data Storage</h3>
                <span class="adm-badge adm-badge-ok" id="diagStorageBadge">OK</span>
              </div>
              <p class="adm-check-detail" id="diagStorageDetail">Checking folder permissions...</p>
            </div>
          </div>

          <div class="adm-check-tile">
            <div class="adm-check-icon"><i data-lucide="cpu"></i></div>
            <div style="flex:1;min-width:0;">
              <div class="adm-check-head">
                <h3 class="adm-check-title">Server Engine (PHP)</h3>
                <span class="adm-badge adm-badge-ok" id="diagPhpBadge">OK</span>
              </div>
              <p class="adm-check-detail" id="diagPhpDetail">Checking PHP runtime...</p>
            </div>
          </div>

          <div class="adm-check-tile">
            <div class="adm-check-icon"><i data-lucide="lock"></i></div>
            <div style="flex:1;min-width:0;">
              <div class="adm-check-head">
                <h3 class="adm-check-title">File Protection</h3>
                <span class="adm-badge adm-badge-ok" id="diagHeadersBadge">OK</span>
              </div>
              <p class="adm-check-detail" id="diagHeadersDetail">Checking access rules...</p>
            </div>
          </div>

          <div class="adm-check-tile">
            <div class="adm-check-icon"><i data-lucide="alert-triangle"></i></div>
            <div style="flex:1;min-width:0;">
              <div class="adm-check-head">
                <h3 class="adm-check-title">Error Log</h3>
                <span class="adm-badge adm-badge-ok" id="diagCrashBadge">OK</span>
              </div>
              <p class="adm-check-detail" id="diagCrashDetail">Checking recent errors...</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Audit Trail Callout -->
      <section class="adm-callout">
        <div style="display:flex;align-items:flex-start;gap:14px;max-width:660px;">
          <div class="adm-kpi-icon adm-icon-gold" style="width:44px;height:44px;border-radius:12px;">
            <i data-lucide="history" style="width:22px;height:22px;"></i>
          </div>
          <div>
            <h2 class="adm-card-title" style="font-size:18px;">Change History &amp; Audit Trail</h2>
            <p class="adm-card-sub" style="font-size:13.5px;margin-top:4px;">Browse every website update by date, read plain-English summaries, inspect screenshots and changed files, view admin login history, and export reports.</p>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <a href="../api/admin_api.php?action=export_audit_csv" target="_blank" class="adm-btn">
            <i data-lucide="file-spreadsheet"></i> CSV
          </a>
          <a href="../api/admin_api.php?action=export_audit_json" target="_blank" class="adm-btn">
            <i data-lucide="braces"></i> JSON
          </a>
          <a href="audit.php" class="adm-btn adm-btn-gold">
            Open Audit Trail <i data-lucide="arrow-right"></i>
          </a>
        </div>
      </section>

    </main>

    <footer class="adm-footer">
      <div class="adm-footer-inner">
        <span>Thrunox Systems LLP &middot; Internal Admin Portal</span>
        <span>Protected access &middot; PHP 8.3</span>
      </div>
    </footer>
  </div>

  <!-- ============================================================== -->
  <!-- MODAL: ENQUIRY DETAILS                                         -->
  <!-- ============================================================== -->
  <div id="inquiryDetailModal" class="adm-modal-backdrop adm-hidden" role="dialog" aria-modal="true" aria-labelledby="modalClientName" onclick="if(event.target===this) closeDetailModal()">
    <div class="adm-modal">
      <div class="adm-modal-head">
        <div style="min-width:0;">
          <span class="adm-badge adm-badge-teal" id="modalChannel" style="margin-bottom:6px;">Website Inquiry</span>
          <h3 id="modalClientName" style="margin:0;font-size:18px;font-weight:800;color:var(--adm-ink);">Client Name</h3>
          <p id="modalOrg" style="margin:2px 0 0;font-size:13px;color:var(--adm-muted);">Organisation</p>
        </div>
        <button type="button" class="adm-btn adm-btn-icon adm-btn-sm" onclick="closeDetailModal()" aria-label="Close modal">
          <i data-lucide="x"></i>
        </button>
      </div>

      <div class="adm-modal-body" style="display:flex;flex-direction:column;gap:14px;">
        <div>
          <div style="font-size:11.5px;font-weight:700;color:var(--adm-muted);margin-bottom:3px;">Service Requested</div>
          <div id="modalInterest" style="font-weight:700;color:var(--adm-ink);">-</div>
        </div>
        <div class="adm-grid-2" style="gap:12px;">
          <div>
            <div style="font-size:11.5px;font-weight:700;color:var(--adm-muted);margin-bottom:3px;">Email</div>
            <div id="modalEmail" style="color:var(--adm-ink);overflow-wrap:anywhere;">-</div>
          </div>
          <div>
            <div style="font-size:11.5px;font-weight:700;color:var(--adm-muted);margin-bottom:3px;">Phone / WhatsApp</div>
            <div id="modalPhone" class="adm-tabular" style="color:var(--adm-ink);">-</div>
          </div>
        </div>
        <div>
          <div style="font-size:11.5px;font-weight:700;color:var(--adm-muted);margin-bottom:6px;">Message</div>
          <div id="modalMessage" style="padding:12px 14px;border-radius:10px;background:var(--adm-surface-subtle);border:1px solid var(--adm-border);color:var(--adm-body);white-space:pre-wrap;line-height:1.55;max-height:200px;overflow-y:auto;">-</div>
        </div>
        <div style="padding-top:10px;border-top:1px solid var(--adm-border);display:flex;justify-content:space-between;font-size:12px;color:var(--adm-muted);">
          <span>Submitted: <strong id="modalTimestamp" class="adm-text-ink adm-tabular">-</strong></span>
          <span>Preferred: <strong id="modalPref" class="adm-text-ink">-</strong></span>
        </div>
      </div>

      <div class="adm-modal-foot">
        <a id="modalEmailBtn" href="#" class="adm-btn adm-btn-primary">
          <i data-lucide="mail"></i> Reply by Email
        </a>
        <a id="modalWaBtn" href="#" target="_blank" rel="noopener" class="adm-btn adm-btn-wa">
          <i data-lucide="message-circle"></i> WhatsApp
        </a>
      </div>
    </div>
  </div>

  <script>
    lucide.createIcons();

    let allInquiries = [];
    let filteredInquiries = [];
    let lastCharts = null;
    let sectionChart = null;
    let inquiryChart = null;
    let countdownSeconds = 600;
    let countdownInterval = null;

    function applyThemeIcon() {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const icon = document.getElementById('themeIcon');
      if (icon) {
        icon.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
        lucide.createIcons();
      }
    }
    applyThemeIcon();

    function toggleTheme() {
      const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('thx-admin-theme', next); } catch (e) {}
      applyThemeIcon();
      if (lastCharts) {
        render3DSectionChart(lastCharts.sections_3d);
        render3DInquiryChart(lastCharts.inquiries_3d);
      }
    }

    function togglePinVisibility() {
      const input = document.getElementById('adminPin');
      const icon = document.getElementById('pinEyeIcon');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      if (icon) {
        icon.setAttribute('data-lucide', show ? 'eye-off' : 'eye');
        lucide.createIcons();
      }
    }

    function cssVar(name) {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }

    async function handleLogin(e) {
      e.preventDefault();
      const pin = document.getElementById('adminPin').value.trim();
      const btn = document.getElementById('loginBtn');
      const errBox = document.getElementById('loginError');
      const errText = document.getElementById('loginErrorText');

      btn.disabled = true;
      btn.textContent = 'Signing in...';
      errBox.classList.add('adm-hidden');

      try {
        const res = await fetch('../api/admin_api.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'login', pin })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          document.getElementById('loginOverlay').classList.add('adm-hidden');
          document.getElementById('dashboardApp').classList.remove('adm-hidden');
          initDashboard();
        } else {
          errText.textContent = data.error || 'Invalid PIN. Please try again.';
          errBox.classList.remove('adm-hidden');
        }
      } catch (err) {
        errText.textContent = 'Could not reach the server. Please try again.';
        errBox.classList.remove('adm-hidden');
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i data-lucide="lock"></i> Sign in';
        lucide.createIcons();
      }
    }

    async function handleLogout() {
      try { await fetch('../api/admin_api.php?action=logout'); } catch (e) {}
      window.location.reload();
    }

    async function initDashboard() {
      await loadDashboardData();
      await runDiagnosticCheck(false);
      start10MinTimer();
    }

    async function loadDashboardData() {
      try {
        const res = await fetch('../api/admin_api.php?action=get_dashboard_data');
        if (!res.ok) {
          if (res.status === 401) { window.location.reload(); return; }
          throw new Error('Failed to load dashboard data');
        }
        const data = await res.json();

        document.getElementById('kpiTotalInquiries').textContent = data.summary.total_inquiries;
        document.getElementById('kpiUniqueVisitors').textContent = data.summary.unique_visitors;
        document.getElementById('kpiTopSection').textContent = data.summary.top_section;
        document.getElementById('kpiHealthScore').textContent = data.summary.health_score + '%';

        allInquiries = data.inquiries || [];
        filteredInquiries = allInquiries.slice();
        renderInquiriesTable(filteredInquiries);

        lastCharts = data.charts;
        render3DSectionChart(data.charts.sections_3d);
        render3DInquiryChart(data.charts.inquiries_3d);
      } catch (err) {
        console.error('Data load error:', err);
      }
    }

    function render3DSectionChart(chartData) {
      const labelColor = cssVar('--adm-chart-text') || '#334155';
      const tipBg = cssVar('--adm-chart-tip-bg') || '#14212b';
      const tipText = cssVar('--adm-chart-tip-text') || '#f8fafc';

      sectionChart = Highcharts.chart('chartSectionExposure', {
        chart: {
          type: 'pie',
          backgroundColor: 'transparent',
          height: 330,
          options3d: { enabled: true, alpha: 40, beta: 0 }
        },
        title: { text: null },
        accessibility: { enabled: false },
        legend: {
          enabled: true,
          align: 'center',
          verticalAlign: 'bottom',
          itemStyle: { color: labelColor, fontSize: '12px', fontWeight: '600', fontFamily: 'Manrope, sans-serif' },
          itemHoverStyle: { color: cssVar('--adm-ink') || '#13202c' },
          itemMarginBottom: 4
        },
        tooltip: {
          backgroundColor: tipBg,
          borderWidth: 0,
          style: { color: tipText, fontSize: '12px', fontFamily: 'Manrope, sans-serif' },
          pointFormat: '<b>{point.name}</b><br/>{point.y:.1f}% of time ({point.seconds}s)'
        },
        plotOptions: {
          pie: {
            animation: false,
            allowPointSelect: true,
            cursor: 'pointer',
            showInLegend: true,
            depth: 30,
            size: '78%',
            dataLabels: {
              enabled: true,
              distance: -28,
              format: '{point.y:.0f}%',
              filter: { property: 'percentage', operator: '>', value: 7 },
              style: { color: '#ffffff', fontSize: '11.5px', fontWeight: '700', fontFamily: 'Manrope, sans-serif', textOutline: '1px rgba(0,0,0,0.35)' }
            },
            colors: ['#1e3a5f', '#0d7a72', '#c89641', '#4c6a85', '#2d8a68']
          }
        },
        credits: { enabled: false },
        series: [{ type: 'pie', name: 'Section Attention', data: chartData }]
      });
    }

    function render3DInquiryChart(chartData) {
      const labelColor = cssVar('--adm-chart-text') || '#334155';
      const tipBg = cssVar('--adm-chart-tip-bg') || '#14212b';
      const tipText = cssVar('--adm-chart-tip-text') || '#f8fafc';

      inquiryChart = Highcharts.chart('chartInquiryBreakdown', {
        chart: {
          type: 'pie',
          backgroundColor: 'transparent',
          height: 330,
          options3d: { enabled: true, alpha: 40, beta: 0 }
        },
        title: { text: null },
        accessibility: { enabled: false },
        legend: {
          enabled: true,
          align: 'center',
          verticalAlign: 'bottom',
          itemStyle: { color: labelColor, fontSize: '12px', fontWeight: '600', fontFamily: 'Manrope, sans-serif' },
          itemHoverStyle: { color: cssVar('--adm-ink') || '#13202c' },
          itemMarginBottom: 4
        },
        tooltip: {
          backgroundColor: tipBg,
          borderWidth: 0,
          style: { color: tipText, fontSize: '12px', fontFamily: 'Manrope, sans-serif' },
          pointFormat: '<b>{point.name}</b><br/>{point.y:.1f}% ({point.count} enquiries)'
        },
        plotOptions: {
          pie: {
            animation: false,
            innerSize: '48%',
            depth: 32,
            size: '78%',
            allowPointSelect: true,
            cursor: 'pointer',
            showInLegend: true,
            dataLabels: {
              enabled: true,
              distance: -22,
              format: '{point.y:.0f}%',
              filter: { property: 'percentage', operator: '>', value: 7 },
              style: { color: '#ffffff', fontSize: '11.5px', fontWeight: '700', fontFamily: 'Manrope, sans-serif', textOutline: '1px rgba(0,0,0,0.35)' }
            },
            colors: ['#c89641', '#1e3a5f', '#0d7a72', '#64748b', '#2d8a68']
          }
        },
        credits: { enabled: false },
        series: [{ name: 'Enquiries', data: chartData }]
      });
    }

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (sectionChart) sectionChart.reflow();
        if (inquiryChart) inquiryChart.reflow();
      }, 120);
    });

    function renderInquiriesTable(list) {
      filteredInquiries = list;
      const tbody = document.getElementById('inquiriesTableBody');
      const badge = document.getElementById('tableCountBadge');
      const showing = document.getElementById('filteredShowingText');

      badge.textContent = `${list.length} ${list.length === 1 ? 'enquiry' : 'enquiries'}`;
      showing.textContent = `Showing ${list.length} of ${allInquiries.length} enquiries`;

      if (list.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" style="text-align:center;padding:44px 20px;color:var(--adm-muted);">
              <i data-lucide="inbox" style="width:28px;height:28px;margin:0 auto 8px;display:block;opacity:0.55;"></i>
              No client enquiries match your search yet.
            </td>
          </tr>`;
        lucide.createIcons();
        return;
      }

      tbody.innerHTML = list.map((item, idx) => `
        <tr>
          <td class="adm-tabular adm-text-muted" style="white-space:nowrap;font-size:12.5px;">${escapeHtml(item.timestamp || 'Recent')}</td>
          <td>
            <div style="font-weight:700;color:var(--adm-ink);">${escapeHtml(item.name || 'Anonymous')}</div>
            <div style="font-size:12px;color:var(--adm-muted);">${escapeHtml(item.organization || 'Individual')}</div>
          </td>
          <td><span class="adm-badge adm-badge-gold">${escapeHtml(item.interest || 'General')}</span></td>
          <td>
            <div style="color:var(--adm-ink);font-size:12.5px;">${escapeHtml(item.email || '-')}</div>
            <div class="adm-tabular adm-text-muted" style="font-size:12px;">${escapeHtml(item.phone || '-')}</div>
          </td>
          <td><span class="adm-badge adm-badge-neutral">${escapeHtml(item.preferred_method || 'Email')}</span></td>
          <td style="text-align:right;white-space:nowrap;">
            <button type="button" class="adm-btn adm-btn-sm" onclick="viewInquiryDetail(${idx})" title="View enquiry details">
              <i data-lucide="eye"></i> View
            </button>
            <a href="mailto:${encodeURIComponent(item.email || '')}" class="adm-btn adm-btn-sm adm-btn-icon" style="margin-left:4px;vertical-align:middle;" title="Reply by email" aria-label="Reply by email">
              <i data-lucide="mail"></i>
            </a>
          </td>
        </tr>`).join('');

      lucide.createIcons();
    }

    function filterInquiries() {
      const query = document.getElementById('inqSearchInput').value.trim().toLowerCase();
      const cat = document.getElementById('inqCategoryFilter').value;

      const filtered = allInquiries.filter(item => {
        const text = `${item.name} ${item.organization} ${item.email} ${item.phone} ${item.interest} ${item.message}`.toLowerCase();
        const matchesQuery = !query || text.includes(query);
        const matchesCat = (cat === 'ALL') || (item.interest && item.interest.toLowerCase().includes(cat.toLowerCase()));
        return matchesQuery && matchesCat;
      });
      renderInquiriesTable(filtered);
    }

    function viewInquiryDetail(idx) {
      const item = filteredInquiries[idx];
      if (!item) return;

      document.getElementById('modalChannel').textContent = item.channel || 'Website Inquiry';
      document.getElementById('modalClientName').textContent = item.name || 'Anonymous Client';
      document.getElementById('modalOrg').textContent = item.organization || 'Individual / Unspecified';
      document.getElementById('modalInterest').textContent = item.interest || 'General Inquiry';
      document.getElementById('modalEmail').textContent = item.email || 'Not provided';
      document.getElementById('modalPhone').textContent = item.phone || 'Not provided';
      document.getElementById('modalMessage').textContent = item.message || 'No message provided.';
      document.getElementById('modalTimestamp').textContent = item.timestamp || '-';
      document.getElementById('modalPref').textContent = item.preferred_method || 'Email';

      document.getElementById('modalEmailBtn').href = `mailto:${encodeURIComponent(item.email || '')}?subject=Re:%20Thrunox%20Systems%20Inquiry%20-%20${encodeURIComponent(item.interest || '')}`;
      const cleanPhone = (item.phone || '').replace(/[^0-9]/g, '');
      document.getElementById('modalWaBtn').href = cleanPhone ? `https://wa.me/${cleanPhone}` : 'https://wa.me/919980182009';

      document.getElementById('inquiryDetailModal').classList.remove('adm-hidden');
      lucide.createIcons();
    }

    function closeDetailModal() {
      document.getElementById('inquiryDetailModal').classList.add('adm-hidden');
    }

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDetailModal(); });

    function setCheckBadge(id, status) {
      const el = document.getElementById(id);
      if (!el) return;
      const tile = el.closest('.adm-check-tile');
      const iconBox = tile ? tile.querySelector('.adm-check-icon') : null;
      const st = String(status || 'PASS').toUpperCase();
      if (st === 'PASS' || st === 'OK' || st === 'HEALTHY') {
        el.className = 'adm-badge adm-badge-ok';
        el.textContent = 'OK';
        if (iconBox) iconBox.className = 'adm-check-icon';
      } else if (st === 'WARN' || st === 'WARNING') {
        el.className = 'adm-badge adm-badge-warn';
        el.textContent = 'Warn';
        if (iconBox) iconBox.className = 'adm-check-icon is-warn';
      } else {
        el.className = 'adm-badge adm-badge-bad';
        el.textContent = 'Issue';
        if (iconBox) iconBox.className = 'adm-check-icon is-bad';
      }
    }

    async function runDiagnosticCheck(isManual) {
      const diagIcon = document.getElementById('diagIcon');
      if (diagIcon) diagIcon.classList.add('adm-spin');

      try {
        const res = await fetch('../api/health.php');
        const data = await res.json();

        const statusPill = document.getElementById('healthBadge');
        const statusText = document.getElementById('healthStatusText');
        if (data.status === 'HEALTHY') {
          statusPill.className = 'adm-badge adm-badge-ok';
          statusText.textContent = 'All systems healthy';
        } else if (data.status === 'WARNING') {
          statusPill.className = 'adm-badge adm-badge-warn';
          statusText.textContent = 'Needs attention';
        } else {
          statusPill.className = 'adm-badge adm-badge-bad';
          statusText.textContent = 'Issue detected';
        }
        statusPill.style.padding = '7px 13px';
        statusPill.style.fontSize = '12.5px';

        document.getElementById('kpiLatency').textContent = `${data.latency_ms} ms`;
        document.getElementById('diagServerDetail').textContent = `200 OK — ${data.server_software}`;
        document.getElementById('diagSslDetail').textContent = data.checks.ssl_security.detail;
        document.getElementById('diagStorageDetail').textContent = data.checks.storage_integrity.detail;
        document.getElementById('diagPhpDetail').textContent = data.checks.php_runtime.detail;
        document.getElementById('diagHeadersDetail').textContent = data.checks.security_headers.detail;
        document.getElementById('diagCrashDetail').textContent = data.checks.crash_error_audit.detail;

        setCheckBadge('diagServerBadge', 'OK');
        setCheckBadge('diagSslBadge', data.checks.ssl_security.status);
        setCheckBadge('diagStorageBadge', data.checks.storage_integrity.status);
        setCheckBadge('diagPhpBadge', data.checks.php_runtime.status);
        setCheckBadge('diagHeadersBadge', data.checks.security_headers.status);
        setCheckBadge('diagCrashBadge', data.checks.crash_error_audit.status);

        if (isManual) countdownSeconds = 600;
      } catch (err) {
        console.warn('Diagnostic check issue:', err);
      } finally {
        if (diagIcon) diagIcon.classList.remove('adm-spin');
      }
    }

    function start10MinTimer() {
      if (countdownInterval) clearInterval(countdownInterval);
      countdownInterval = setInterval(() => {
        countdownSeconds--;
        if (countdownSeconds <= 0) {
          countdownSeconds = 600;
          runDiagnosticCheck(false);
          loadDashboardData();
        }
        updateTimerDisplay();
      }, 1000);
      updateTimerDisplay();
    }

    function updateTimerDisplay() {
      const mins = Math.floor(countdownSeconds / 60);
      const secs = countdownSeconds % 60;
      const elem1 = document.getElementById('countdownTimer');
      const elem2 = document.getElementById('countdownProgressText');
      if (elem1) elem1.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      if (elem2) elem2.textContent = `in ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
    }

    function escapeHtml(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    <?php if ($is_authenticated): ?>
      document.addEventListener('DOMContentLoaded', () => { initDashboard(); });
    <?php endif; ?>
  </script>
</body>
</html>
