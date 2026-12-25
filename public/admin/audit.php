<?php
/**
 * Thrunox Systems — Admin Audit Trail & Change History
 *
 * Protected behind the same PIN session authentication as /admin/index.php.
 * Presents date-wise repository history, plain-English explanations,
 * changed files, screenshot evidence (with honest provenance tags),
 * IP tracking disclosures, live server access logs, and CSV/JSON/Print exports.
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
  <title>Thrunox Systems — Audit Trail &amp; Change History</title>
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
          <div class="adm-login-brand-sub">Audit Trail</div>
        </div>
      </div>

      <h1 class="adm-login-title">Sign in to Audit Trail</h1>
      <p class="adm-login-desc">Enter your administrator PIN to view website change history, screenshots, and login activity.</p>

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
        <span>All sign-in attempts are logged</span>
        <a href="index.php">Back to Dashboard</a>
      </div>
    </div>
  </div>

  <!-- ============================================================== -->
  <!-- 2. AUTHENTICATED AUDIT TRAIL                                   -->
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
          <a href="index.php" class="adm-nav-link">
            <i data-lucide="layout-dashboard"></i> Dashboard
          </a>
          <a href="audit.php" class="adm-nav-link active" aria-current="page">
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
        <a href="index.php" class="adm-nav-link">Dashboard</a>
        <a href="audit.php" class="adm-nav-link active">Audit Trail</a>
        <a href="../" target="_blank" rel="noopener" class="adm-nav-link">View Website</a>
      </nav>
    </header>

    <main class="adm-main">

      <!-- Print-only Report Header -->
      <div class="adm-print-header">
        <h1 style="margin:0;font-size:22px;font-weight:800;color:#0f172a;">Thrunox Systems — Change History &amp; Audit Report</h1>
        <p id="printMetaLine" style="margin:4px 0 0;font-size:12px;color:#475569;">Prepared for review</p>
        <p id="printShaLine" class="adm-mono" style="margin:4px 0 0;font-size:11px;color:#334155;"></p>
      </div>

      <!-- Page Heading & Export Actions -->
      <section class="adm-page-head">
        <div>
          <div class="adm-eyebrow">
            <i data-lucide="history" style="width:14px;height:14px;"></i>
            <span>Change History</span>
            <span style="color:var(--adm-border-strong);">&middot;</span>
            <span id="repoRangeBadge" style="color:var(--adm-muted);font-weight:600;">Loading dates...</span>
          </div>
          <h1 class="adm-page-title">Audit Trail</h1>
          <p class="adm-page-desc">Every website update grouped by date, with plain-English notes, changed files, screenshots, and admin sign-in logs.</p>
        </div>

        <div class="adm-head-actions no-print">
          <div class="adm-integrity-chip" title="SHA-256 checksum verifies the audit dataset has not been altered">
            <i data-lucide="fingerprint" style="width:15px;height:15px;color:var(--adm-ok-text);"></i>
            <span class="adm-hide-sm">Checksum:</span>
            <code id="integrityHashShort" class="adm-mono">verifying...</code>
            <button type="button" onclick="copyIntegrityHash()" title="Copy full SHA-256 checksum" aria-label="Copy full SHA-256 checksum" style="border:0;background:transparent;padding:2px;cursor:pointer;color:var(--adm-muted);display:flex;">
              <i data-lucide="copy" style="width:14px;height:14px;"></i>
            </button>
          </div>
          <a href="../api/admin_api.php?action=export_audit_csv" target="_blank" class="adm-btn">
            <i data-lucide="file-spreadsheet"></i> CSV
          </a>
          <a href="../api/admin_api.php?action=export_audit_json" target="_blank" class="adm-btn">
            <i data-lucide="braces"></i> JSON
          </a>
          <button type="button" onclick="window.print()" class="adm-btn adm-btn-gold">
            <i data-lucide="printer"></i> Print / PDF
          </button>
        </div>
      </section>

      <!-- Summary Metric Cards -->
      <section class="adm-kpi-grid-6" aria-label="Audit summary">
        <div class="adm-kpi">
          <div class="adm-kpi-top">
            <span class="adm-kpi-label">Total Updates</span>
            <div class="adm-kpi-icon adm-icon-info"><i data-lucide="git-commit-horizontal"></i></div>
          </div>
          <div id="kpiTotalCommits" class="adm-kpi-value">&mdash;</div>
          <div id="kpiBranchSplit" class="adm-kpi-foot">Loading...</div>
        </div>

        <div class="adm-kpi">
          <div class="adm-kpi-top">
            <span class="adm-kpi-label">Active Days</span>
            <div class="adm-kpi-icon adm-icon-teal"><i data-lucide="calendar"></i></div>
          </div>
          <div id="kpiActiveDays" class="adm-kpi-value">&mdash;</div>
          <div id="kpiDateSpan" class="adm-kpi-foot adm-truncate">&mdash;</div>
        </div>

        <div class="adm-kpi">
          <div class="adm-kpi-top">
            <span class="adm-kpi-label">Important</span>
            <div class="adm-kpi-icon adm-icon-warn"><i data-lucide="alert-circle"></i></div>
          </div>
          <div id="kpiHighRisk" class="adm-kpi-value adm-text-warn">&mdash;</div>
          <div class="adm-kpi-foot">API, login, DB, config</div>
        </div>

        <div class="adm-kpi">
          <div class="adm-kpi-top">
            <span class="adm-kpi-label">Screenshots</span>
            <div class="adm-kpi-icon adm-icon-purple"><i data-lucide="images"></i></div>
          </div>
          <div id="kpiScreenshots" class="adm-kpi-value">&mdash;</div>
          <div id="kpiScreenshotsSplit" class="adm-kpi-foot">Saved + renders + live</div>
        </div>

        <div class="adm-kpi">
          <div class="adm-kpi-top">
            <span class="adm-kpi-label">Lines Changed</span>
            <div class="adm-kpi-icon adm-icon-ok"><i data-lucide="file-diff"></i></div>
          </div>
          <div id="kpiLinesAdded" class="adm-kpi-value adm-kpi-value-sm adm-text-ok">&mdash;</div>
          <div id="kpiLinesDeleted" class="adm-kpi-foot adm-text-bad">&mdash;</div>
        </div>

        <div class="adm-kpi">
          <div class="adm-kpi-top">
            <span class="adm-kpi-label">Access Events</span>
            <div class="adm-kpi-icon adm-icon-gold"><i data-lucide="activity"></i></div>
          </div>
          <div id="kpiLiveEvents" class="adm-kpi-value">0</div>
          <div class="adm-kpi-foot">Admin logins &amp; exports</div>
        </div>
      </section>

      <!-- Clear Transparency Note -->
      <section class="adm-callout-info">
        <div class="adm-grid-2" style="gap:20px;font-size:13px;line-height:1.6;color:var(--adm-body);">
          <div style="display:flex;gap:10px;align-items:flex-start;">
            <i data-lucide="info" style="width:17px;height:17px;color:var(--adm-gold-text);flex-shrink:0;margin-top:2px;"></i>
            <div>
              <strong style="display:block;color:var(--adm-ink);margin-bottom:2px;">About IP Addresses</strong>
              <span id="ipDisclosureText">Standard Git commits do not store IP addresses, so older entries show <strong>Not recorded in Git history</strong> instead of guessed values. Every new admin login, audit view, and report download records the real client IP in the <strong>Access Log</strong> tab.</span>
            </div>
          </div>
          <div style="display:flex;gap:10px;align-items:flex-start;">
            <i data-lucide="camera" style="width:17px;height:17px;color:var(--adm-teal);flex-shrink:0;margin-top:2px;"></i>
            <div>
              <strong style="display:block;color:var(--adm-ink);margin-bottom:2px;">About Screenshots</strong>
              <span id="screenshotDisclosureText"><strong>Saved at commit</strong> images are the exact files stored in Git at that time. <strong>Live capture</strong> images were taken from the current site on 2026-12-23 and labeled clearly so history and current state stay separate.</span>
            </div>
          </div>
        </div>
      </section>

      <!-- View Tabs -->
      <div id="tabNavBar" class="adm-tabs no-print" role="tablist" aria-label="Audit views">
        <button type="button" onclick="switchTab('beforeafter')" data-tab="beforeafter" class="adm-tab-btn active" role="tab" aria-selected="true">
          <i data-lucide="columns-2"></i> Before &amp; After
          <span id="tabCountBeforeAfter" class="adm-tab-count">0</span>
        </button>
        <button type="button" onclick="switchTab('timeline')" data-tab="timeline" class="adm-tab-btn" role="tab" aria-selected="false">
          <i data-lucide="history"></i> Full Timeline
          <span id="tabCountTimeline" class="adm-tab-count">0</span>
        </button>
        <button type="button" onclick="switchTab('gallery')" data-tab="gallery" class="adm-tab-btn" role="tab" aria-selected="false">
          <i data-lucide="images"></i> Screenshots
          <span id="tabCountGallery" class="adm-tab-count">0</span>
        </button>
        <button type="button" onclick="switchTab('accesslog')" data-tab="accesslog" class="adm-tab-btn" role="tab" aria-selected="false">
          <i data-lucide="shield"></i> Access Log
          <span id="tabCountEvents" class="adm-tab-count">0</span>
        </button>
      </div>

      <!-- ============================================================== -->
      <!-- TAB 0: BEFORE & AFTER VISUAL CHANGELOG                         -->
      <!-- ============================================================== -->
      <div id="tab-beforeafter" style="display:flex;flex-direction:column;gap:18px;">
        <div class="adm-card adm-card-pad" style="padding:16px 20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <h2 class="adm-card-title" style="font-size:15.5px;">Major Changes Since 3 December 2026</h2>
            <p class="adm-card-sub">Real screenshots rendered directly from exact Git commits — click any image to inspect full size.</p>
          </div>
          <div id="baFilterBar" class="adm-pill-bar" role="group" aria-label="Filter Before &amp; After by page">
            <button type="button" class="adm-pill-btn active" onclick="filterBeforeAfter('ALL', this)">All Pages</button>
            <button type="button" class="adm-pill-btn" onclick="filterBeforeAfter('Hero Section', this)">Hero Section</button>
            <button type="button" class="adm-pill-btn" onclick="filterBeforeAfter('Templates', this)">Templates</button>
            <button type="button" class="adm-pill-btn" onclick="filterBeforeAfter('PDF Tools', this)">PDF Tools</button>
            <button type="button" class="adm-pill-btn" onclick="filterBeforeAfter('E-Stamp', this)">E-Stamp</button>
            <button type="button" class="adm-pill-btn" onclick="filterBeforeAfter('Landing & DDE', this)">Landing &amp; DDE</button>
            <button type="button" class="adm-pill-btn" onclick="filterBeforeAfter('Admin & Audit', this)">Admin &amp; Audit</button>
          </div>
        </div>

        <div id="beforeAfterContainer" style="display:flex;flex-direction:column;gap:18px;">
          <div class="adm-card adm-card-pad" style="text-align:center;color:var(--adm-muted);padding:48px 20px;">
            <i data-lucide="loader" class="adm-spin" style="width:24px;height:24px;margin:0 auto 10px;display:block;color:var(--adm-teal);"></i>
            Loading Before &amp; After comparisons...
          </div>
        </div>
      </div>

      <!-- ============================================================== -->
      <!-- TAB 1: TIMELINE                                                -->
      <!-- ============================================================== -->
      <div id="tab-timeline" class="adm-hidden" style="display:flex;flex-direction:column;gap:20px;">

        <!-- Activity Chart -->
        <section id="chartCard" class="adm-card adm-card-pad">
          <div class="adm-card-head" style="margin-bottom:10px;">
            <div>
              <h2 class="adm-card-title">Updates by Date</h2>
              <p class="adm-card-sub">Click any bar to filter the timeline to that day</p>
            </div>
            <button type="button" id="clearDateClickBtn" onclick="clearFilters()" class="adm-btn adm-btn-sm adm-hidden">
              <i data-lucide="x"></i> Clear date filter
            </button>
          </div>
          <div id="dailyActivityChart" style="width:100%;height:210px;"></div>
        </section>

        <!-- Search & Filters -->
        <section id="filtersCard" class="adm-card adm-card-pad" style="padding:18px 20px;">
          <div class="adm-filter-grid">
            <div class="adm-search-wrap">
              <i data-lucide="search"></i>
              <input id="searchInput" type="text" class="adm-input" oninput="applyFilters()" placeholder="Search updates, file names, or authors...">
            </div>

            <select id="branchFilter" class="adm-select" onchange="applyFilters()" aria-label="Filter by branch">
              <option value="ALL">All branches</option>
              <option value="HEAD">Current staging</option>
              <option value="DIVERGED">Other branches</option>
              <option value="WORKTREE">Uncommitted changes</option>
            </select>

            <select id="authorFilter" class="adm-select" onchange="applyFilters()" aria-label="Filter by author">
              <option value="ALL">All authors</option>
            </select>

            <select id="riskFilter" class="adm-select" onchange="applyFilters()" aria-label="Filter by priority">
              <option value="ALL">All priority levels</option>
              <option value="Critical">Critical only</option>
              <option value="High">High &amp; critical</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select id="evidenceFilter" class="adm-select" onchange="applyFilters()" aria-label="Filter by screenshot">
              <option value="ALL">All screenshots</option>
              <option value="HAS_SHOT">Has screenshot</option>
              <option value="git_render">Git commit render (Before/After)</option>
              <option value="original_repo_snapshot">Saved at commit</option>
              <option value="live_snapshot">Live capture</option>
              <option value="not_archived">No screenshot saved</option>
              <option value="not_applicable">Backend only</option>
            </select>
          </div>

          <div class="adm-filter-row">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:12.5px;color:var(--adm-muted);">
              <label style="display:inline-flex;align-items:center;gap:6px;">
                From <input id="dateFrom" type="date" class="adm-input" style="height:34px;font-size:12.5px;" onchange="applyFilters()">
              </label>
              <label style="display:inline-flex;align-items:center;gap:6px;">
                To <input id="dateTo" type="date" class="adm-input" style="height:34px;font-size:12.5px;" onchange="applyFilters()">
              </label>
              <select id="categoryFilter" class="adm-select" style="height:34px;font-size:12.5px;" onchange="applyFilters()" aria-label="Filter by area">
                <option value="ALL">All website areas</option>
              </select>
              <select id="sortOrder" class="adm-select" style="height:34px;font-size:12.5px;" onchange="applyFilters()" aria-label="Sort order">
                <option value="DESC">Newest first</option>
                <option value="ASC">Oldest first</option>
              </select>
            </div>

            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
              <span id="filteredSummaryText" style="font-size:12.5px;color:var(--adm-muted);margin-right:4px;">Showing 0 updates</span>
              <button type="button" onclick="toggleAllFiles(true)" class="adm-btn adm-btn-sm">Expand files</button>
              <button type="button" onclick="toggleAllFiles(false)" class="adm-btn adm-btn-sm">Collapse</button>
              <button type="button" onclick="clearFilters()" class="adm-btn adm-btn-sm">Reset</button>
            </div>
          </div>
        </section>

        <!-- Date-Grouped Feed -->
        <section id="auditTimelineContainer" style="display:flex;flex-direction:column;gap:18px;">
          <div class="adm-card adm-card-pad" style="text-align:center;color:var(--adm-muted);padding:48px 20px;">
            <i data-lucide="loader" class="adm-spin" style="width:24px;height:24px;margin:0 auto 10px;display:block;color:var(--adm-teal);"></i>
            Loading change history...
          </div>
        </section>
      </div>

      <!-- ============================================================== -->
      <!-- TAB 2: SCREENSHOT GALLERY                                      -->
      <!-- ============================================================== -->
      <div id="tab-gallery" class="adm-hidden" style="display:flex;flex-direction:column;gap:22px;">
        <section class="adm-card adm-card-pad">
          <div class="adm-card-head" style="padding-bottom:14px;border-bottom:1px solid var(--adm-border);">
            <div>
              <h2 class="adm-card-title">Exact Git Commit Renders (Before &amp; After)</h2>
              <p class="adm-card-sub">Rendered by headless Chrome on 2026-12-25 directly from exact archived Git commit snapshots (Dec 3 &rarr; Dec 25)</p>
            </div>
            <span id="gitRenderGalleryBadge" class="adm-badge adm-badge-teal">0 images</span>
          </div>
          <div id="gitRenderGalleryGrid" class="adm-gallery-grid"></div>
        </section>

        <section class="adm-card adm-card-pad">
          <div class="adm-card-head" style="padding-bottom:14px;border-bottom:1px solid var(--adm-border);">
            <div>
              <h2 class="adm-card-title">Saved Repository Screenshots</h2>
              <p class="adm-card-sub">Original images committed directly into the repository alongside updates</p>
            </div>
            <span id="repoGalleryBadge" class="adm-badge adm-badge-ok">0 images</span>
          </div>
          <div id="repoGalleryGrid" class="adm-gallery-grid"></div>
        </section>

        <section class="adm-card adm-card-pad">
          <div class="adm-card-head" style="padding-bottom:14px;border-bottom:1px solid var(--adm-border);">
            <div>
              <h2 class="adm-card-title">Live Captures (Working Tree)</h2>
              <p class="adm-card-sub">Screenshots captured from the live local working tree on 2026-12-23 and 2026-12-25</p>
            </div>
            <span id="liveGalleryBadge" class="adm-badge adm-badge-warn">0 images</span>
          </div>
          <div id="liveGalleryGrid" class="adm-gallery-grid"></div>
        </section>
      </div>

      <!-- ============================================================== -->
      <!-- TAB 3: ACCESS LOG                                              -->
      <!-- ============================================================== -->
      <div id="tab-accesslog" class="adm-hidden">
        <section class="adm-card" style="overflow:hidden;">
          <div class="adm-card-head-border">
            <div>
              <h2 class="adm-card-title">Admin Access Log</h2>
              <p class="adm-card-sub">Live record of sign-ins, blocked attempts, audit views, and report downloads with client IP addresses</p>
            </div>
            <button type="button" onclick="refreshLiveEvents()" class="adm-btn adm-btn-sm">
              <i data-lucide="refresh-cw"></i> Refresh
            </button>
          </div>
          <div class="adm-table-wrap">
            <table class="adm-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Action</th>
                  <th>Result</th>
                  <th>IP Address</th>
                  <th>Forwarded IP</th>
                  <th>Session</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody id="accessLogBody">
                <tr>
                  <td colspan="7" style="text-align:center;padding:44px 20px;color:var(--adm-muted);">No access events recorded yet.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

    </main>

    <footer class="adm-footer">
      <div class="adm-footer-inner">
        <span>Thrunox Systems LLP &middot; Confidential Audit Trail</span>
        <span id="footerMeta">Protected by administrator sign-in</span>
      </div>
    </footer>
  </div>

  <!-- ============================================================== -->
  <!-- LIGHTBOX MODAL                                                 -->
  <!-- ============================================================== -->
  <div id="lightboxModal" class="adm-modal-backdrop adm-hidden" role="dialog" aria-modal="true" aria-labelledby="lbCaption" onclick="if(event.target===this) closeLightbox()">
    <div class="adm-modal adm-modal-wide">
      <div class="adm-modal-head">
        <div style="min-width:0;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
            <span id="lbProvenanceBadge" class="adm-badge adm-badge-ok">Saved at commit</span>
            <span id="lbMeta" class="adm-mono" style="font-size:11.5px;color:var(--adm-muted);"></span>
          </div>
          <h3 id="lbCaption" style="margin:0;font-size:16px;font-weight:800;color:var(--adm-ink);">Screenshot</h3>
        </div>
        <button type="button" class="adm-btn adm-btn-icon adm-btn-sm" onclick="closeLightbox()" aria-label="Close preview">
          <i data-lucide="x"></i>
        </button>
      </div>
      <div class="adm-lb-canvas">
        <img id="lbImage" src="" alt="">
      </div>
      <div class="adm-modal-foot" style="justify-content:space-between;font-size:12px;color:var(--adm-muted);">
        <span id="lbSourcePath" class="adm-mono adm-truncate"></span>
        <span id="lbCapturedAt" class="adm-tabular"></span>
      </div>
    </div>
  </div>

  <div id="toast" class="adm-toast adm-hidden" role="status" aria-live="polite"></div>

  <script>
    lucide.createIcons();

    let auditData = null;
    let integritySha256 = '';
    let liveEvents = [];
    let dailyChart = null;
    let allFilesExpanded = false;
    let shotRegistry = [];

    const RISK_BADGE = {
      Critical: 'adm-badge-bad',
      High:     'adm-badge-warn',
      Medium:   'adm-badge-info',
      Low:      'adm-badge-neutral'
    };
    const FILE_STATUS_LABEL = {
      A: { text: 'Added',    cls: 'adm-badge-ok' },
      M: { text: 'Modified', cls: 'adm-badge-warn' },
      D: { text: 'Deleted',  cls: 'adm-badge-bad' },
      R: { text: 'Renamed',  cls: 'adm-badge-purple' },
      C: { text: 'Copied',   cls: 'adm-badge-info' }
    };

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
      if (auditData && auditData.summary) {
        renderDailyChart(auditData.summary.daily_activity || []);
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

    function registerShot(shot) {
      const idx = shotRegistry.length;
      shotRegistry.push(shot);
      return idx;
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
          await loadAuditData();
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

    async function loadAuditData() {
      try {
        const res = await fetch('../api/admin_api.php?action=get_audit_data');
        if (!res.ok) {
          if (res.status === 401) { window.location.reload(); return; }
          throw new Error('Failed to load audit dataset');
        }
        const json = await res.json();
        integritySha256 = json.integrity_sha256 || '';
        auditData = json.audit || {};
        liveEvents = json.live_events || [];
        hydratePortal();
      } catch (err) {
        document.getElementById('auditTimelineContainer').innerHTML = `
          <div class="adm-card adm-card-pad" style="text-align:center;color:var(--adm-bad-text);">
            Could not load audit trail: ${escapeHtml(err.message)}
          </div>`;
      }
    }

    function hydratePortal() {
      shotRegistry = [];
      const meta = auditData.metadata || {};
      const sum = auditData.summary || {};

      document.getElementById('repoRangeBadge').textContent = `${meta.date_range_start || ''} to ${meta.date_range_end || ''} (${meta.active_days || 0} active days)`;
      document.getElementById('integrityHashShort').textContent = integritySha256 ? integritySha256.slice(0, 12) + '…' + integritySha256.slice(-6) : 'unavailable';
      document.getElementById('printMetaLine').textContent = `Repository: ${meta.repository || ''} | Generated: ${meta.generated_at_ist || ''} | Total Updates: ${sum.total_commits || 0} (+${meta.uncommitted_files_count || 0} uncommitted files)`;
      document.getElementById('printShaLine').textContent = `Dataset SHA-256: ${integritySha256}`;
      document.getElementById('footerMeta').textContent = `Snapshot: ${meta.generated_at_ist || ''} · Branch: ${meta.current_branch || ''} (${meta.head_short || ''})`;

      if (meta.ip_disclosure) document.getElementById('ipDisclosureText').textContent = meta.ip_disclosure;
      if (meta.screenshot_disclosure) document.getElementById('screenshotDisclosureText').textContent = meta.screenshot_disclosure;

      document.getElementById('kpiTotalCommits').textContent = sum.total_commits ?? 0;
      document.getElementById('kpiBranchSplit').textContent = `${sum.head_commits ?? 0} staging · ${sum.diverged_commits ?? 0} other`;
      document.getElementById('kpiActiveDays').textContent = sum.active_days ?? 0;
      document.getElementById('kpiDateSpan').textContent = `${meta.date_range_start || ''} → ${meta.date_range_end || ''}`;
      const highCrit = ((sum.risk_counts || {}).High || 0) + ((sum.risk_counts || {}).Critical || 0);
      document.getElementById('kpiHighRisk').textContent = highCrit;
      document.getElementById('kpiScreenshots').textContent = sum.total_evidence_images ?? 0;
      document.getElementById('kpiScreenshotsSplit').textContent = `${sum.archived_repo_images ?? 0} saved · ${sum.git_rendered_images ?? 0} renders · ${sum.live_captured_images ?? 0} live`;
      document.getElementById('kpiLinesAdded').textContent = '+' + Number(sum.total_insertions || 0).toLocaleString();
      document.getElementById('kpiLinesDeleted').textContent = '-' + Number(sum.total_deletions || 0).toLocaleString() + ' removed';
      document.getElementById('kpiLiveEvents').textContent = liveEvents.length;

      document.getElementById('tabCountBeforeAfter').textContent = (auditData.highlights || []).length;
      document.getElementById('tabCountTimeline').textContent = (auditData.entries || []).length;
      document.getElementById('tabCountGallery').textContent = (auditData.gallery || []).length;
      document.getElementById('tabCountEvents').textContent = liveEvents.length;

      const authorSel = document.getElementById('authorFilter');
      authorSel.innerHTML = '<option value="ALL">All authors</option>' +
        (sum.authors || []).map(a => `<option value="${escapeHtml(a.label)}">${escapeHtml(a.label)} (${a.count})</option>`).join('') +
        (meta.has_uncommitted_changes ? '<option value="Local Working Tree <Uncommitted workspace snapshot>">Uncommitted changes (1)</option>' : '');

      const catSel = document.getElementById('categoryFilter');
      catSel.innerHTML = '<option value="ALL">All website areas</option>' +
        (sum.categories || []).map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)} (${c.count})</option>`).join('');

      if (meta.date_range_start) document.getElementById('dateFrom').min = meta.date_range_start;
      if (meta.date_range_end) document.getElementById('dateTo').max = meta.date_range_end;

      renderBeforeAfter('ALL');
      renderDailyChart(sum.daily_activity || []);
      applyFilters();
      renderGallery(auditData.gallery || []);
      renderAccessLog(liveEvents);
      lucide.createIcons();
    }

    let currentBaPage = 'ALL';
    function filterBeforeAfter(pageName, btn) {
      currentBaPage = pageName;
      document.querySelectorAll('#baFilterBar .adm-pill-btn').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      renderBeforeAfter(pageName);
    }

    function renderBeforeAfter(pageFilter) {
      const container = document.getElementById('beforeAfterContainer');
      const all = (auditData && auditData.highlights) ? auditData.highlights : [];
      const list = pageFilter === 'ALL' ? all : all.filter(h => h.page === pageFilter);
      if (!list.length) {
        container.innerHTML = '<div class="adm-card adm-card-pad" style="text-align:center;color:var(--adm-muted);padding:44px 20px;">No Before &amp; After comparisons available for this page yet.</div>';
        return;
      }

      container.innerHTML = list.map(h => {
        const bIdx = registerShot(h.before);
        const aIdx = registerShot(h.after);
        const extraHtml = (h.extra && h.extra.length)
          ? `<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
              <span style="font-size:12px;font-weight:700;color:var(--adm-muted);">Additional snapshot:</span>
              ${h.extra.map(es => {
                const eIdx = registerShot(es);
                return `
                  <button type="button" class="adm-btn adm-btn-sm" onclick="openLightboxByIndex(${eIdx})">
                    <i data-lucide="image"></i> ${escapeHtml(es.caption)}
                  </button>`;
              }).join('')}
            </div>`
          : '';
        const changesHtml = (h.changes && h.changes.length)
          ? `<div class="adm-ba-changes">
              <div style="font-size:12px;font-weight:800;color:var(--adm-ink);text-transform:uppercase;letter-spacing:0.04em;">What changed</div>
              <ul>${h.changes.map(ch => `<li>${escapeHtml(ch)}</li>`).join('')}</ul>
            </div>`
          : '';

        return `
          <article class="adm-ba-card" id="ba-${escapeHtml(h.id)}">
            <div class="adm-ba-meta">
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
                <span class="adm-badge adm-badge-gold">${escapeHtml(h.badge)}</span>
                <span class="adm-badge adm-badge-teal">${escapeHtml(h.page)}</span>
              </div>
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:12px;color:var(--adm-muted);" class="adm-tabular">
                <span><strong class="adm-mono" style="color:var(--adm-ink);">${escapeHtml(h.before_commit)}</strong> (${escapeHtml(h.before_time_ist)}) &rarr; <strong class="adm-mono" style="color:var(--adm-ink);">${escapeHtml(h.after_commit)}</strong> (${escapeHtml(h.after_time_ist)})</span>
                <span class="adm-badge adm-badge-neutral" title="Verified: Git commits and GitHub REST API do not expose author IP addresses">IP: Not in Git</span>
              </div>
            </div>

            <div>
              <h3 style="margin:0 0 4px;font-size:18px;font-weight:800;color:var(--adm-ink);letter-spacing:-0.015em;">${escapeHtml(h.title)}</h3>
              <p style="margin:0;font-size:13.5px;color:var(--adm-body);line-height:1.55;">${escapeHtml(h.summary)}</p>
            </div>

            <div class="adm-ba-grid">
              <button type="button" class="adm-ba-pane" onclick="openLightboxByIndex(${bIdx})">
                <div class="adm-ba-pane-head">
                  <span class="adm-badge adm-badge-neutral">BEFORE</span>
                  <span class="adm-tabular adm-text-muted adm-truncate">${escapeHtml(h.before_time_ist)} &middot; <span class="adm-mono">${escapeHtml(h.before_commit)}</span></span>
                </div>
                <div class="adm-ba-img-wrap">
                  <img src="${escapeHtml(h.before.url)}" alt="Before: ${escapeHtml(h.title)}" loading="lazy">
                </div>
              </button>

              <div class="adm-ba-arrow" aria-hidden="true"><i data-lucide="arrow-right" style="width:16px;height:16px;"></i></div>

              <button type="button" class="adm-ba-pane is-after" onclick="openLightboxByIndex(${aIdx})">
                <div class="adm-ba-pane-head">
                  <span class="adm-badge adm-badge-ok">AFTER</span>
                  <span class="adm-tabular adm-text-muted adm-truncate">${escapeHtml(h.after_time_ist)} &middot; <span class="adm-mono">${escapeHtml(h.after_commit)}</span></span>
                </div>
                <div class="adm-ba-img-wrap">
                  <img src="${escapeHtml(h.after.url)}" alt="After: ${escapeHtml(h.title)}" loading="lazy">
                </div>
              </button>
            </div>

            ${extraHtml}
            ${changesHtml}
          </article>`;
      }).join('');
      lucide.createIcons();
    }

    function jumpToBeforeAfter(id) {
      switchTab('beforeafter');
      filterBeforeAfter('ALL', document.querySelector('#baFilterBar .adm-pill-btn'));
      setTimeout(() => {
        const el = document.getElementById('ba-' + id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }

    function renderDailyChart(daily) {
      if (typeof Highcharts === 'undefined' || !daily.length) return;
      const muted = cssVar('--adm-chart-muted') || '#64748b';
      const grid = cssVar('--adm-chart-grid') || 'rgba(19,32,44,0.07)';
      const tipBg = cssVar('--adm-chart-tip-bg') || '#14212b';
      const tipText = cssVar('--adm-chart-tip-text') || '#f8fafc';

      dailyChart = Highcharts.chart('dailyActivityChart', {
        chart: { type: 'column', backgroundColor: 'transparent', height: 210, spacing: [8, 8, 8, 8] },
        title: { text: null },
        credits: { enabled: false },
        accessibility: { enabled: false },
        legend: {
          enabled: true, align: 'right', verticalAlign: 'top',
          itemStyle: { color: muted, fontSize: '12px', fontWeight: '600', fontFamily: 'Manrope, sans-serif' }
        },
        xAxis: {
          categories: daily.map(d => d.date),
          labels: { style: { color: muted, fontSize: '11px', fontFamily: 'Manrope, sans-serif' }, rotation: -30 },
          lineColor: grid, tickColor: grid
        },
        yAxis: {
          title: { text: null },
          gridLineColor: grid,
          labels: { style: { color: muted, fontSize: '11px' } },
          allowDecimals: false
        },
        tooltip: {
          shared: true,
          backgroundColor: tipBg,
          borderWidth: 0,
          style: { color: tipText, fontSize: '12px', fontFamily: 'Manrope, sans-serif' },
          headerFormat: '<b>{point.x}</b><br/>'
        },
        plotOptions: {
          column: {
            borderWidth: 0,
            borderRadius: 5,
            cursor: 'pointer',
            point: {
              events: {
                click: function () {
                  const chosen = this.category;
                  document.getElementById('dateFrom').value = chosen;
                  document.getElementById('dateTo').value = chosen;
                  document.getElementById('clearDateClickBtn').classList.remove('adm-hidden');
                  applyFilters();
                }
              }
            }
          }
        },
        series: [
          { name: 'Total updates', color: '#0d7a72', data: daily.map(d => d.commits) },
          { name: 'Important (High / Critical)', color: '#c89641', data: daily.map(d => d.high_or_critical) }
        ]
      });
    }

    function applyFilters() {
      if (!auditData) return;
      const q = document.getElementById('searchInput').value.trim().toLowerCase();
      const branch = document.getElementById('branchFilter').value;
      const author = document.getElementById('authorFilter').value;
      const risk = document.getElementById('riskFilter').value;
      const ev = document.getElementById('evidenceFilter').value;
      const cat = document.getElementById('categoryFilter').value;
      const dFrom = document.getElementById('dateFrom').value;
      const dTo = document.getElementById('dateTo').value;
      const sort = document.getElementById('sortOrder').value;

      let list = (auditData.entries || []).filter(item => {
        if (branch === 'HEAD' && (!item.in_head || item.type === 'working_tree')) return false;
        if (branch === 'DIVERGED' && (item.in_head || item.type === 'working_tree')) return false;
        if (branch === 'WORKTREE' && item.type !== 'working_tree') return false;
        if (author !== 'ALL' && `${item.author} <${item.email}>` !== author) return false;
        if (risk === 'Critical' && item.risk !== 'Critical') return false;
        if (risk === 'High' && item.risk !== 'High' && item.risk !== 'Critical') return false;
        if (risk === 'Medium' && item.risk !== 'Medium') return false;
        if (risk === 'Low' && item.risk !== 'Low') return false;
        if (ev === 'HAS_SHOT' && (!item.screenshots || item.screenshots.length === 0)) return false;
        if (['original_repo_snapshot', 'git_render', 'live_snapshot', 'not_archived', 'not_applicable'].includes(ev) && item.screenshot_status !== ev) return false;
        if (cat !== 'ALL' && item.category !== cat) return false;
        if (dFrom && item.date < dFrom) return false;
        if (dTo && item.date > dTo) return false;
        if (q) {
          const fileBlob = (item.files || []).map(f => f.path).join(' ');
          const haystack = `${item.hash} ${item.short_hash} ${item.date} ${item.branch} ${item.author} ${item.email} ${item.subject} ${item.explanation} ${item.category} ${item.risk} ${fileBlob}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      });

      list.sort((a, b) => {
        const keyA = (a.type === 'working_tree' ? '9999-99-99 99:99:99' : a.timestamp_ist);
        const keyB = (b.type === 'working_tree' ? '9999-99-99 99:99:99' : b.timestamp_ist);
        if (keyA !== keyB) return sort === 'ASC' ? keyA.localeCompare(keyB) : keyB.localeCompare(keyA);
        return sort === 'ASC' ? (a.seq - b.seq) : (b.seq - a.seq);
      });

      document.getElementById('filteredSummaryText').textContent = `Showing ${list.length} of ${(auditData.entries || []).length} updates`;
      renderTimeline(list);
    }

    function clearFilters() {
      document.getElementById('searchInput').value = '';
      document.getElementById('branchFilter').value = 'ALL';
      document.getElementById('authorFilter').value = 'ALL';
      document.getElementById('riskFilter').value = 'ALL';
      document.getElementById('evidenceFilter').value = 'ALL';
      document.getElementById('categoryFilter').value = 'ALL';
      document.getElementById('dateFrom').value = '';
      document.getElementById('dateTo').value = '';
      document.getElementById('clearDateClickBtn').classList.add('adm-hidden');
      applyFilters();
    }

    function renderTimeline(entries) {
      const container = document.getElementById('auditTimelineContainer');
      if (!entries.length) {
        container.innerHTML = `
          <div class="adm-card adm-card-pad" style="text-align:center;color:var(--adm-muted);padding:48px 20px;">
            <i data-lucide="search-x" style="width:28px;height:28px;margin:0 auto 8px;display:block;opacity:0.55;"></i>
            No updates match the selected filters.
          </div>`;
        lucide.createIcons();
        return;
      }

      const groups = [];
      const groupMap = new Map();
      for (const entry of entries) {
        const d = entry.date || 'Unknown';
        if (!groupMap.has(d)) {
          const g = { date: d, items: [], ins: 0, del: 0, high: 0 };
          groupMap.set(d, g);
          groups.push(g);
        }
        const g = groupMap.get(d);
        g.items.push(entry);
        g.ins += Number(entry.insertions || 0);
        g.del += Number(entry.deletions || 0);
        if (entry.risk === 'High' || entry.risk === 'Critical') g.high++;
      }

      container.innerHTML = groups.map(g => `
        <div class="adm-date-group">
          <div class="adm-date-head">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span style="font-weight:800;font-size:14.5px;color:var(--adm-ink);">${escapeHtml(formatWeekday(g.date) || g.date)}</span>
              <span class="adm-badge adm-badge-neutral adm-tabular">${g.items.length} ${g.items.length === 1 ? 'update' : 'updates'}</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;" class="adm-tabular">
              <span class="adm-text-ok">+${g.ins.toLocaleString()}</span>
              <span class="adm-text-bad">-${g.del.toLocaleString()}</span>
              ${g.high > 0 ? `<span class="adm-badge adm-badge-warn">${g.high} important</span>` : ''}
            </div>
          </div>
          <div>${g.items.map(renderEntryCard).join('')}</div>
        </div>`).join('');

      lucide.createIcons();
    }

    function renderEntryCard(item) {
      const isWt = item.type === 'working_tree';
      const riskCls = RISK_BADGE[item.risk] || RISK_BADGE.Low;
      const drawerId = `files-${item.seq}-${String(item.short_hash || 'wt').replace(/[^a-zA-Z0-9]/g, '')}`;

      const shotsHtml = (item.screenshots && item.screenshots.length)
        ? `<div class="adm-shot-strip">
            ${item.screenshots.map(s => {
              const idx = registerShot(s);
              const isOrig = s.provenance === 'original_repo_snapshot';
              const isRender = s.provenance === 'git_render';
              const tagCls = isOrig ? 'adm-badge-ok' : isRender ? 'adm-badge-teal' : 'adm-badge-warn';
              const tagTxt = isOrig ? 'Saved' : isRender ? 'Git Render' : 'Live';
              return `
                <button type="button" class="adm-shot-thumb" onclick="openLightboxByIndex(${idx})">
                  <div class="adm-shot-thumb-img">
                    <img src="${escapeHtml(s.url)}" alt="${escapeHtml(s.caption)}" loading="lazy">
                    <span class="adm-shot-tag ${tagCls}">${tagTxt}</span>
                  </div>
                  <div class="adm-shot-cap adm-truncate">${escapeHtml(s.caption)}</div>
                </button>`;
            }).join('')}
          </div>`
        : `<div style="margin-top:10px;font-size:12.5px;color:var(--adm-muted);display:flex;align-items:center;gap:6px;">
            <i data-lucide="${item.screenshot_status === 'not_applicable' ? 'server' : 'image-off'}" style="width:14px;height:14px;flex-shrink:0;"></i>
            <span>${escapeHtml(item.screenshot_note || 'No screenshot saved for this update.')}</span>
          </div>`;

      const filesRows = (item.files || []).map(f => {
        const meta = FILE_STATUS_LABEL[f.status] || FILE_STATUS_LABEL.M;
        const statTxt = f.binary
          ? '<span class="adm-text-muted">binary file</span>'
          : `<span class="adm-text-ok">+${f.insertions ?? 0}</span> <span class="adm-text-bad">-${f.deletions ?? 0}</span>`;
        return `
          <div class="adm-file-row">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
              <span class="adm-badge ${meta.cls}" style="padding:1px 7px;font-size:10.5px;">${meta.text}</span>
              <span class="adm-mono adm-truncate" style="color:var(--adm-ink);">${escapeHtml(f.path)}</span>
            </div>
            <span class="adm-tabular" style="white-space:nowrap;font-weight:700;">${statTxt}</span>
          </div>`;
      }).join('');

      return `
        <article class="adm-entry ${isWt ? 'adm-entry-wt' : ''}">
          <div class="adm-entry-layout">
            <div style="min-width:0;">
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
                <span class="adm-badge ${riskCls}">${escapeHtml(item.risk)} priority</span>
                <span class="adm-badge adm-badge-teal">${escapeHtml(item.category)}</span>
                <span class="adm-badge ${item.in_head ? 'adm-badge-info' : 'adm-badge-purple'}">${escapeHtml(item.branch)}</span>
                ${isWt ? '<span class="adm-badge adm-badge-warn">Uncommitted</span>' : ''}
                ${item.is_merge ? '<span class="adm-badge adm-badge-neutral">Merge</span>' : ''}
                ${item.before_after ? `<button type="button" class="adm-btn adm-btn-sm no-print" onclick="jumpToBeforeAfter('${escapeHtml(item.before_after.id)}')" style="min-height:24px;padding:0 10px;font-size:11.5px;border-color:var(--adm-gold-border);background:var(--adm-gold-soft);color:var(--adm-gold-text);"><i data-lucide="columns-2" style="width:12px;height:12px;"></i> Before &amp; After</button>` : ''}
              </div>

              <h3 class="adm-entry-title">${escapeHtml(item.subject)}</h3>
              <p class="adm-entry-desc">${escapeHtml(String(item.explanation || '').replace(/`/g, ''))}</p>
              <p class="adm-entry-note"><strong>Why this rating:</strong> ${escapeHtml(item.risk_reason)}</p>

              ${shotsHtml}
            </div>

            <div class="adm-meta-box">
              <div class="adm-meta-row">
                <span class="adm-meta-key">Time</span>
                <span class="adm-meta-val adm-tabular" title="${escapeHtml(item.timestamp_utc)}">${escapeHtml(item.time_ist)}</span>
              </div>
              <div class="adm-meta-row">
                <span class="adm-meta-key">Reference</span>
                <span class="adm-meta-val adm-mono" style="display:inline-flex;align-items:center;gap:5px;color:var(--adm-teal);">
                  ${escapeHtml(item.short_hash)}
                  ${!isWt ? `<button type="button" onclick="copyText('${escapeHtml(item.hash)}', 'Copied full commit ID')" title="Copy full commit ID" aria-label="Copy full commit ID" class="no-print" style="border:0;background:transparent;padding:0;cursor:pointer;color:var(--adm-muted);display:flex;"><i data-lucide="copy" style="width:13px;height:13px;"></i></button>` : ''}
                </span>
              </div>
              <div class="adm-meta-row">
                <span class="adm-meta-key">Author</span>
                <span class="adm-meta-val" title="${escapeHtml(item.email)}">${escapeHtml(item.author)}</span>
              </div>
              <div class="adm-meta-divider"></div>
              <div class="adm-meta-row">
                <span class="adm-meta-key">IP address</span>
                <span class="adm-meta-val adm-text-warn" style="font-size:11.5px;font-weight:600;" title="${escapeHtml(item.ip_source)}">${escapeHtml(item.ip_address)}</span>
              </div>
              <div class="adm-meta-divider"></div>
              <div class="adm-meta-row adm-tabular">
                <span class="adm-meta-key">${item.files_count} ${item.files_count === 1 ? 'file' : 'files'}</span>
                <span class="adm-meta-val">
                  <span class="adm-text-ok">+${item.insertions}</span> / <span class="adm-text-bad">-${item.deletions}</span>
                </span>
              </div>
              <button type="button" onclick="toggleFileDrawer('${drawerId}')" class="adm-btn adm-btn-sm no-print" style="width:100%;margin-top:2px;">
                <i data-lucide="files"></i> Show changed files (${item.files_count})
              </button>
            </div>
          </div>

          <div id="${drawerId}" class="adm-files-drawer ${allFilesExpanded ? '' : 'adm-hidden'}">
            ${filesRows || '<div style="padding:8px;color:var(--adm-muted);font-size:12.5px;">No file changes listed.</div>'}
          </div>
        </article>`;
    }

    function toggleFileDrawer(id) {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('adm-hidden');
    }

    function toggleAllFiles(expand) {
      allFilesExpanded = expand;
      document.querySelectorAll('.adm-files-drawer').forEach(el => {
        el.classList.toggle('adm-hidden', !expand);
      });
    }

    function renderGallery(gallery) {
      const renderItems = gallery.filter(g => g.provenance === 'git_render');
      const repoItems = gallery.filter(g => g.provenance === 'original_repo_snapshot');
      const liveItems = gallery.filter(g => g.provenance === 'live_snapshot');
      document.getElementById('gitRenderGalleryBadge').textContent = `${renderItems.length} images`;
      document.getElementById('repoGalleryBadge').textContent = `${repoItems.length} images`;
      document.getElementById('liveGalleryBadge').textContent = `${liveItems.length} images`;

      const renderCard = (s) => {
        const idx = registerShot(s);
        const isOrig = s.provenance === 'original_repo_snapshot';
        const isRender = s.provenance === 'git_render';
        const tagCls = isOrig ? 'adm-badge-ok' : isRender ? 'adm-badge-teal' : 'adm-badge-warn';
        const tagTxt = isOrig ? 'Saved at commit' : isRender ? 'Git commit render' : 'Live capture';
        const kb = Math.max(1, Math.round((s.bytes || 0) / 1024));
        return `
          <button type="button" class="adm-gallery-card" onclick="openLightboxByIndex(${idx})">
            <div class="adm-gallery-img">
              <img src="${escapeHtml(s.url)}" alt="${escapeHtml(s.caption)}" loading="lazy">
              <span class="adm-shot-tag ${tagCls}">${tagTxt}</span>
            </div>
            <div class="adm-gallery-body">
              <div class="adm-truncate" style="font-size:13px;font-weight:700;color:var(--adm-ink);">${escapeHtml(s.caption)}</div>
              <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--adm-muted);" class="adm-tabular">
                <span class="adm-mono">${escapeHtml(s.commit)}</span>
                <span>${kb} KB</span>
              </div>
              <div class="adm-truncate" style="font-size:11.5px;color:var(--adm-faint);">${escapeHtml(s.captured_at)}</div>
            </div>
          </button>`;
      };

      document.getElementById('gitRenderGalleryGrid').innerHTML = renderItems.map(renderCard).join('') || '<p style="color:var(--adm-muted);font-size:13px;">No Git commit renders found.</p>';
      document.getElementById('repoGalleryGrid').innerHTML = repoItems.map(renderCard).join('') || '<p style="color:var(--adm-muted);font-size:13px;">No saved repository screenshots found.</p>';
      document.getElementById('liveGalleryGrid').innerHTML = liveItems.map(renderCard).join('') || '<p style="color:var(--adm-muted);font-size:13px;">No live captures found.</p>';
    }

    function renderAccessLog(events) {
      const tbody = document.getElementById('accessLogBody');
      if (!events || !events.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:44px 20px;color:var(--adm-muted);">No access events recorded yet.</td></tr>';
        return;
      }
      tbody.innerHTML = events.map(e => {
        const stCls = e.status === 'OK' ? 'adm-badge-ok' : e.status === 'DENIED' ? 'adm-badge-bad' : 'adm-badge-warn';
        const stLabel = e.status === 'OK' ? 'Success' : e.status === 'DENIED' ? 'Blocked' : (e.status || 'Notice');
        return `
          <tr>
            <td class="adm-tabular" style="white-space:nowrap;font-size:12px;">
              <div style="font-weight:600;color:var(--adm-ink);">${escapeHtml(e.timestamp_ist || '')}</div>
              <div class="adm-text-muted" style="font-size:11px;">${escapeHtml(e.timestamp_utc || '')}</div>
            </td>
            <td style="font-weight:700;color:var(--adm-ink);">${escapeHtml(String(e.event || '').replace(/_/g, ' '))}</td>
            <td><span class="adm-badge ${stCls}">${escapeHtml(stLabel)}</span></td>
            <td class="adm-mono" style="font-weight:700;color:var(--adm-ink);">${escapeHtml(e.client_ip || 'unknown')}</td>
            <td class="adm-mono adm-text-muted" style="font-size:12px;">${escapeHtml(e.x_forwarded_for || '—')}</td>
            <td class="adm-mono adm-text-muted" style="font-size:11.5px;">${escapeHtml(e.session_ref || 'none')}</td>
            <td style="max-width:280px;font-size:12px;">
              <div class="adm-truncate" style="color:var(--adm-body);">${escapeHtml(e.detail || '')}</div>
              <div class="adm-truncate adm-text-muted" style="font-size:11px;" title="${escapeHtml(e.user_agent || '')}">${escapeHtml(e.user_agent || '')}</div>
            </td>
          </tr>`;
      }).join('');
    }

    async function refreshLiveEvents() {
      try {
        const res = await fetch('../api/admin_api.php?action=get_audit_events');
        if (!res.ok) return;
        const json = await res.json();
        liveEvents = json.events || [];
        document.getElementById('kpiLiveEvents').textContent = liveEvents.length;
        document.getElementById('tabCountEvents').textContent = liveEvents.length;
        renderAccessLog(liveEvents);
        showToast('Access log refreshed');
      } catch (e) {}
    }

    function switchTab(name) {
      ['beforeafter', 'timeline', 'gallery', 'accesslog'].forEach(t => {
        document.getElementById(`tab-${t}`).classList.toggle('adm-hidden', t !== name);
      });
      document.querySelectorAll('.adm-tab-btn').forEach(btn => {
        const active = btn.dataset.tab === name;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      if (name === 'timeline' && dailyChart) {
        setTimeout(() => dailyChart.reflow(), 50);
      }
      lucide.createIcons();
    }

    function openLightboxByIndex(idx) {
      const shot = shotRegistry[idx];
      if (!shot) return;
      const isOrig = shot.provenance === 'original_repo_snapshot';
      const isRender = shot.provenance === 'git_render';
      const badge = document.getElementById('lbProvenanceBadge');
      badge.textContent = isOrig ? 'Saved at commit' : isRender ? 'Git commit render' : 'Live capture';
      badge.className = `adm-badge ${isOrig ? 'adm-badge-ok' : isRender ? 'adm-badge-teal' : 'adm-badge-warn'}`;
      document.getElementById('lbMeta').textContent = shot.commit ? `Ref: ${shot.commit}` : '';
      document.getElementById('lbCaption').textContent = shot.caption || shot.name || '';
      document.getElementById('lbImage').src = shot.url;
      document.getElementById('lbImage').alt = shot.caption || '';
      document.getElementById('lbSourcePath').textContent = shot.source_path || '';
      document.getElementById('lbCapturedAt').textContent = shot.captured_at || '';
      document.getElementById('lightboxModal').classList.remove('adm-hidden');
      lucide.createIcons();
    }

    function closeLightbox() {
      document.getElementById('lightboxModal').classList.add('adm-hidden');
      document.getElementById('lbImage').src = '';
    }

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

    function formatWeekday(dateStr) {
      const d = new Date(dateStr + 'T00:00:00');
      if (isNaN(d)) return '';
      return d.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' });
    }

    function copyIntegrityHash() {
      if (integritySha256) copyText(integritySha256, 'Copied SHA-256 checksum');
    }

    function copyText(txt, msg) {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(txt).then(() => showToast(msg)).catch(() => {});
      }
    }

    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.remove('adm-hidden');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => t.classList.add('adm-hidden'), 2200);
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
      document.addEventListener('DOMContentLoaded', () => { loadAuditData(); });
    <?php endif; ?>
  </script>
</body>
</html>
