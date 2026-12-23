<?php
/**
 * Thrunox Systems — Admin Repository Audit Trail & Security Change Log
 *
 * Protected behind the same PIN session authentication as /admin/index.php.
 * Provides date-wise full repository history, plain-English explanations,
 * changed files & diff stats, visual screenshot evidence (with honest
 * provenance tags), transparent IP tracking disclosures, live server-side
 * IP-tracked admin access logs, and client/cybersecurity exports (CSV, JSON, Print/PDF).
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
<html lang="en" class="h-full bg-[#070B14]">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Thrunox Systems — Admin Audit Trail &amp; Security Change Log</title>
  <link rel="icon" href="../logo.png">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Manrope:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">

  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['Manrope', 'sans-serif'],
            display: ['Space Grotesk', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace']
          }
        }
      }
    }
  </script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <script src="js/highcharts.js"></script>

  <style>
    body { font-family: 'Manrope', sans-serif; }
    .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: #070B14; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #1E293B; border-radius: 4px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #0EA5E9; }
    .tab-btn.active {
      background: rgba(8, 145, 178, 0.2);
      border-color: rgba(34, 211, 238, 0.6);
      color: #67E8F9;
    }
    @media print {
      body { background: #ffffff !important; color: #0f172a !important; }
      header, .no-print, #loginOverlay, #lightboxModal, #tabNavBar, #filtersCard, #chartCard { display: none !important; }
      #dashboardApp { display: block !important; }
      .print-header { display: block !important; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 18px; }
      .print-surface { background: #ffffff !important; border-color: #cbd5e1 !important; color: #0f172a !important; box-shadow: none !important; }
      .print-text-dark { color: #0f172a !important; }
      .print-text-muted { color: #475569 !important; }
      .commit-files-drawer { display: block !important; }
      .date-group-body { display: block !important; }
      .break-inside-avoid { break-inside: avoid; page-break-inside: avoid; }
    }
    .print-header { display: none; }
  </style>
</head>
<body class="h-full text-slate-100 flex flex-col bg-[#070B14] custom-scrollbar selection:bg-cyan-500/30 selection:text-cyan-200">

  <!-- ============================================================== -->
  <!-- 1. LOGIN OVERLAY (Exact same admin PIN auth as index.php)      -->
  <!-- ============================================================== -->
  <div id="loginOverlay" class="<?= $is_authenticated ? 'hidden' : 'flex' ?> fixed inset-0 z-50 bg-[#070B14]/95 backdrop-blur-md items-center justify-center p-4">
    <div class="w-full max-w-md bg-[#0D1424] border border-cyan-500/30 rounded-2xl p-8 shadow-2xl shadow-cyan-950/80 text-center relative overflow-hidden">
      <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-cyan-400 to-amber-500"></div>

      <div class="flex items-center justify-center gap-3 mb-6">
        <img src="../logo.png" alt="Thrunox Systems" class="h-10 w-auto object-contain">
        <div class="text-left">
          <h2 class="text-base font-extrabold text-white leading-tight">Thrunox Systems</h2>
          <span class="text-[10px] font-mono text-cyan-400 tracking-wider uppercase font-semibold">Security Audit Trail</span>
        </div>
      </div>

      <h3 class="text-lg font-bold text-white mb-2">Protected Audit Console</h3>
      <p class="text-xs text-slate-400 mb-6">Enter your administrator PIN to inspect repository history, visual evidence, and IP-tracked access logs.</p>

      <div id="loginError" class="hidden mb-4 p-3 bg-red-950/80 border border-red-500/50 rounded-xl text-xs text-red-200 text-left flex items-center gap-2">
        <i data-lucide="alert-circle" class="w-4 h-4 text-red-400 shrink-0"></i>
        <span id="loginErrorText">Invalid PIN. Please try again.</span>
      </div>

      <form id="loginForm" onsubmit="handleLogin(event)" class="space-y-4">
        <div>
          <label for="adminPin" class="block text-xs font-mono font-medium text-slate-300 text-left mb-1.5 uppercase">Security PIN</label>
          <input type="password" id="adminPin" autofocus placeholder="•••••" required
                 class="w-full text-center tracking-widest text-lg font-mono px-4 py-3 bg-[#070B14] border border-slate-700 rounded-xl text-cyan-300 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all placeholder-slate-600">
        </div>
        <button type="submit" id="loginBtn" class="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-900/40 transition-all flex items-center justify-center gap-2">
          <i data-lucide="lock" class="w-4 h-4"></i> Authenticate &amp; View Audit Trail
        </button>
      </form>

      <div class="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
        <span>All attempts are IP-logged</span>
        <a href="index.php" class="text-cyan-400 hover:underline">Back to Admin</a>
      </div>
    </div>
  </div>

  <!-- ============================================================== -->
  <!-- 2. AUTHENTICATED AUDIT TRAIL PORTAL                            -->
  <!-- ============================================================== -->
  <div id="dashboardApp" class="<?= $is_authenticated ? 'flex' : 'hidden' ?> flex-col min-h-screen">

    <!-- Top Header -->
    <header class="bg-[#0A0F1D] border-b border-cyan-500/20 sticky top-0 z-40 px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xl">
      <div class="flex items-center gap-3 sm:gap-4">
        <a href="index.php" class="flex items-center gap-2.5 group">
          <img src="../logo.png" alt="Thrunox Systems" class="h-8 w-auto object-contain">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-sm font-extrabold text-white tracking-wide">THRUNOX SYSTEMS</span>
              <span class="px-2 py-0.5 text-[10px] font-bold rounded-md bg-amber-950/80 text-amber-300 border border-amber-500/40">AUDIT TRAIL</span>
            </div>
            <span class="text-[10px] text-slate-400 hidden sm:block">Repository Change Log &amp; Cybersecurity Evidence Center</span>
          </div>
        </a>

        <!-- Admin Section Nav -->
        <nav class="hidden md:flex items-center gap-1 ml-2 pl-4 border-l border-slate-800">
          <a href="index.php" class="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors flex items-center gap-1.5">
            <i data-lucide="layout-dashboard" class="w-3.5 h-3.5"></i> Dashboard
          </a>
          <a href="audit.php" class="px-3 py-1.5 rounded-lg text-xs font-bold text-cyan-300 bg-cyan-950/70 border border-cyan-500/40 flex items-center gap-1.5">
            <i data-lucide="shield-check" class="w-3.5 h-3.5"></i> Audit Trail
          </a>
          <a href="../" target="_blank" class="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors flex items-center gap-1.5">
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i> Live Site
          </a>
        </nav>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <a href="../api/admin_api.php?action=export_audit_csv" target="_blank"
           class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan-400/60 text-xs font-bold text-slate-100 transition-all inline-flex items-center gap-1.5">
          <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5 text-emerald-400"></i>
          <span>CSV</span>
        </a>
        <a href="../api/admin_api.php?action=export_audit_json" target="_blank"
           class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan-400/60 text-xs font-bold text-slate-100 transition-all inline-flex items-center gap-1.5">
          <i data-lucide="braces" class="w-3.5 h-3.5 text-cyan-400"></i>
          <span>JSON</span>
        </a>
        <button onclick="window.print()"
                class="px-3 py-1.5 rounded-xl bg-amber-950/70 hover:bg-amber-900 border border-amber-500/40 text-amber-200 hover:text-white text-xs font-bold transition-all inline-flex items-center gap-1.5">
          <i data-lucide="printer" class="w-3.5 h-3.5 text-amber-400"></i>
          <span class="hidden sm:inline">Print / PDF</span>
        </button>
        <button onclick="handleLogout()"
                class="px-3 py-1.5 rounded-xl bg-red-950/70 hover:bg-red-900 border border-red-700/50 text-red-200 hover:text-white text-xs font-bold transition-all inline-flex items-center gap-1.5">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          <span class="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>

    <!-- Mobile Sub-Nav -->
    <div class="md:hidden no-print bg-[#0A0F1D] border-b border-slate-800 px-4 py-2 flex items-center gap-2 overflow-x-auto">
      <a href="index.php" class="px-3 py-1 rounded-lg text-xs font-semibold text-slate-400 bg-slate-900 border border-slate-800 whitespace-nowrap">Dashboard</a>
      <a href="audit.php" class="px-3 py-1 rounded-lg text-xs font-bold text-cyan-300 bg-cyan-950/70 border border-cyan-500/40 whitespace-nowrap">Audit Trail</a>
      <a href="../" target="_blank" class="px-3 py-1 rounded-lg text-xs font-semibold text-slate-400 bg-slate-900 border border-slate-800 whitespace-nowrap">Live Site</a>
    </div>

    <!-- Main Container -->
    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">

      <!-- Print-only Cover Header -->
      <div class="print-header">
        <h1 class="text-2xl font-extrabold text-slate-900">Thrunox Systems — Repository Change Audit Trail Report</h1>
        <p class="text-xs text-slate-600 mt-1" id="printMetaLine">Generated for Client &amp; Cybersecurity Review</p>
        <p class="text-[11px] font-mono text-slate-700 mt-1" id="printShaLine"></p>
      </div>

      <!-- Page Heading + Integrity Chip -->
      <section class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-400">Compliance &amp; Forensics</span>
            <span class="text-slate-600">•</span>
            <span id="repoRangeBadge" class="text-[11px] font-mono text-slate-400">Loading window...</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display print-text-dark">
            Repository Audit Trail
          </h1>
          <p class="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl print-text-muted">
            Chronological record of every Git commit across all branches and the current workspace snapshot — with plain-English explanations, changed files, risk classification, visual evidence, and live IP-tracked admin access events.
          </p>
        </div>

        <div class="bg-[#0D1424] border border-cyan-500/20 rounded-xl px-4 py-2.5 flex items-center gap-3 shrink-0 print-surface">
          <div class="p-2 rounded-lg bg-emerald-950/70 border border-emerald-500/30 text-emerald-400">
            <i data-lucide="fingerprint" class="w-4 h-4"></i>
          </div>
          <div class="min-w-0">
            <div class="text-[10px] font-mono uppercase tracking-wider text-slate-400">Dataset Integrity (SHA-256)</div>
            <div class="flex items-center gap-2">
              <code id="integrityHashShort" class="text-xs font-mono text-emerald-300 font-semibold">verifying...</code>
              <button onclick="copyIntegrityHash()" title="Copy full SHA-256 checksum" class="no-print text-slate-400 hover:text-cyan-300">
                <i data-lucide="copy" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- KPI Summary Cards -->
      <section class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div class="bg-[#0D1424] border border-cyan-500/20 rounded-2xl p-4 print-surface">
          <span class="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Git Commits</span>
          <div id="kpiTotalCommits" class="text-2xl font-extrabold text-white mt-1 print-text-dark">—</div>
          <span id="kpiBranchSplit" class="text-[10px] text-slate-400 mt-1 block">Loading...</span>
        </div>
        <div class="bg-[#0D1424] border border-cyan-500/20 rounded-2xl p-4 print-surface">
          <span class="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Active Days</span>
          <div id="kpiActiveDays" class="text-2xl font-extrabold text-cyan-300 mt-1 print-text-dark">—</div>
          <span id="kpiDateSpan" class="text-[10px] text-slate-400 mt-1 block truncate">—</span>
        </div>
        <div class="bg-[#0D1424] border border-amber-500/20 rounded-2xl p-4 print-surface">
          <span class="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">High / Critical</span>
          <div id="kpiHighRisk" class="text-2xl font-extrabold text-amber-300 mt-1 print-text-dark">—</div>
          <span class="text-[10px] text-slate-400 mt-1 block">API, Auth, DB, Config</span>
        </div>
        <div class="bg-[#0D1424] border border-purple-500/20 rounded-2xl p-4 print-surface">
          <span class="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Screenshots</span>
          <div id="kpiScreenshots" class="text-2xl font-extrabold text-purple-300 mt-1 print-text-dark">—</div>
          <span id="kpiScreenshotsSplit" class="text-[10px] text-slate-400 mt-1 block">Repo + Live</span>
        </div>
        <div class="bg-[#0D1424] border border-emerald-500/20 rounded-2xl p-4 print-surface">
          <span class="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Code Churn</span>
          <div id="kpiLinesAdded" class="text-xl font-extrabold text-emerald-400 mt-1 print-text-dark">—</div>
          <span id="kpiLinesDeleted" class="text-[10px] text-rose-400 mt-1 block font-mono">—</span>
        </div>
        <div class="bg-[#0D1424] border border-sky-500/20 rounded-2xl p-4 print-surface">
          <span class="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Live IP Events</span>
          <div id="kpiLiveEvents" class="text-2xl font-extrabold text-sky-300 mt-1 print-text-dark">0</div>
          <span class="text-[10px] text-slate-400 mt-1 block">Admin accesses logged</span>
        </div>
      </section>

      <!-- Honesty & Compliance Disclosure Banner (Crucial for Cybersecurity Teams) -->
      <section class="bg-[#0D1424] border border-amber-500/30 rounded-2xl p-4 sm:p-5 print-surface">
        <div class="flex items-start gap-3">
          <div class="p-2 rounded-xl bg-amber-950/70 border border-amber-500/30 text-amber-400 shrink-0 mt-0.5">
            <i data-lucide="info" class="w-4 h-4"></i>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-slate-300 print-text-dark">
            <div>
              <strong class="text-amber-300 font-bold uppercase tracking-wide text-[10px] font-mono block mb-1">IP Address Tracking Disclosure</strong>
              <p id="ipDisclosureText">Standard Git commits do not store source IP addresses. Historical commits accurately display <code class="text-amber-200 font-mono text-[11px]">Not recorded in Git history</code> (no fabricated IPs). Going forward, all Admin Portal logins, audit trail views, and CSV/JSON report exports are captured with <strong>real client IP addresses</strong> in the Live Server Access Log tab.</p>
            </div>
            <div>
              <strong class="text-cyan-300 font-bold uppercase tracking-wide text-[10px] font-mono block mb-1">Screenshot Provenance &amp; Working Tree</strong>
              <p id="screenshotDisclosureText"><strong>Original Repo Snapshots</strong> are exact images committed directly into the repository at that commit. <strong>Live Snapshots (2026-12-23)</strong> are genuine Chrome captures of the current working tree, clearly labeled so historical and current views are never confused.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- View Tabs -->
      <div id="tabNavBar" class="no-print flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button onclick="switchTab('timeline')" data-tab="timeline" class="tab-btn active px-4 py-2 rounded-xl border border-slate-700 text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center gap-2">
          <i data-lucide="history" class="w-3.5 h-3.5"></i> Change Audit Trail
          <span id="tabCountTimeline" class="px-1.5 py-0.5 rounded-md bg-slate-900 text-[10px] font-mono text-slate-300">0</span>
        </button>
        <button onclick="switchTab('gallery')" data-tab="gallery" class="tab-btn px-4 py-2 rounded-xl border border-slate-700 text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center gap-2">
          <i data-lucide="images" class="w-3.5 h-3.5"></i> Screenshot Evidence Gallery
          <span id="tabCountGallery" class="px-1.5 py-0.5 rounded-md bg-slate-900 text-[10px] font-mono text-slate-300">0</span>
        </button>
        <button onclick="switchTab('accesslog')" data-tab="accesslog" class="tab-btn px-4 py-2 rounded-xl border border-slate-700 text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center gap-2">
          <i data-lucide="radar" class="w-3.5 h-3.5"></i> Live Server Access Log (IP-Tracked)
          <span id="tabCountEvents" class="px-1.5 py-0.5 rounded-md bg-slate-900 text-[10px] font-mono text-slate-300">0</span>
        </button>
      </div>

      <!-- ============================================================== -->
      <!-- TAB 1: CHANGE AUDIT TRAIL                                      -->
      <!-- ============================================================== -->
      <div id="tab-timeline" class="space-y-5">

        <!-- Daily Activity Chart -->
        <section id="chartCard" class="bg-[#0D1424] border border-cyan-500/20 rounded-2xl p-4 sm:p-5">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <h2 class="text-sm font-extrabold text-white flex items-center gap-2">
                <i data-lucide="bar-chart-3" class="w-4 h-4 text-cyan-400"></i> Date-Wise Change Volume
              </h2>
              <p class="text-[11px] text-slate-400">Click any date bar to filter the audit trail to that exact day</p>
            </div>
            <button id="clearDateClickBtn" onclick="clearFilters()" class="hidden px-2.5 py-1 rounded-lg bg-cyan-950/70 border border-cyan-500/40 text-[11px] font-bold text-cyan-300 hover:text-white">
              Clear Filters
            </button>
          </div>
          <div id="dailyActivityChart" class="w-full" style="height: 200px;"></div>
        </section>

        <!-- Search & Filter Bar -->
        <section id="filtersCard" class="bg-[#0D1424] border border-slate-800 rounded-2xl p-4 space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div class="sm:col-span-2 relative">
              <i data-lucide="search" class="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"></i>
              <input id="searchInput" type="text" oninput="applyFilters()" placeholder="Search hash, subject, file path, explanation..."
                     class="w-full pl-9 pr-3 py-2 bg-[#070B14] border border-slate-700 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400">
            </div>

            <select id="branchFilter" onchange="applyFilters()" class="px-3 py-2 bg-[#070B14] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-400">
              <option value="ALL">All Branches + Worktree</option>
              <option value="HEAD">Current HEAD (staging)</option>
              <option value="DIVERGED">Other / Diverged Branches</option>
              <option value="WORKTREE">Uncommitted Working Tree</option>
            </select>

            <select id="authorFilter" onchange="applyFilters()" class="px-3 py-2 bg-[#070B14] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-400">
              <option value="ALL">All Authors</option>
            </select>

            <select id="riskFilter" onchange="applyFilters()" class="px-3 py-2 bg-[#070B14] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-400">
              <option value="ALL">All Risk Levels</option>
              <option value="Critical">Critical Only</option>
              <option value="High">High &amp; Critical</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select id="evidenceFilter" onchange="applyFilters()" class="px-3 py-2 bg-[#070B14] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-400">
              <option value="ALL">All Evidence States</option>
              <option value="HAS_SHOT">Has Screenshot</option>
              <option value="original_repo_snapshot">Original Repo Snapshot</option>
              <option value="live_snapshot">Live Snapshot (2026-12-23)</option>
              <option value="not_archived">Not Archived at Commit</option>
              <option value="not_applicable">Backend / N/A</option>
            </select>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <label class="text-[11px] text-slate-400 flex items-center gap-1.5">
                From <input id="dateFrom" type="date" onchange="applyFilters()" class="px-2 py-1 bg-[#070B14] border border-slate-700 rounded-lg text-[11px] text-slate-200">
              </label>
              <label class="text-[11px] text-slate-400 flex items-center gap-1.5">
                To <input id="dateTo" type="date" onchange="applyFilters()" class="px-2 py-1 bg-[#070B14] border border-slate-700 rounded-lg text-[11px] text-slate-200">
              </label>
              <select id="categoryFilter" onchange="applyFilters()" class="px-2.5 py-1 bg-[#070B14] border border-slate-700 rounded-lg text-[11px] text-slate-200">
                <option value="ALL">All Modules</option>
              </select>
              <select id="sortOrder" onchange="applyFilters()" class="px-2.5 py-1 bg-[#070B14] border border-slate-700 rounded-lg text-[11px] text-slate-200">
                <option value="DESC">Newest First</option>
                <option value="ASC">Oldest First (From Start)</option>
              </select>
            </div>

            <div class="flex items-center gap-2">
              <span id="filteredSummaryText" class="text-[11px] font-mono text-slate-400">Showing 0 entries</span>
              <button onclick="toggleAllFiles(true)" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200">Expand Files</button>
              <button onclick="toggleAllFiles(false)" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200">Collapse Files</button>
              <button onclick="clearFilters()" class="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-cyan-300">Reset</button>
            </div>
          </div>
        </section>

        <!-- Date-Wise Grouped Audit Feed -->
        <section id="auditTimelineContainer" class="space-y-4">
          <div class="bg-[#0D1424] border border-slate-800 rounded-2xl p-10 text-center text-slate-400 text-sm">
            <i data-lucide="loader" class="w-6 h-6 animate-spin mx-auto mb-2 text-cyan-400"></i>
            Loading repository audit trail...
          </div>
        </section>
      </div>

      <!-- ============================================================== -->
      <!-- TAB 2: SCREENSHOT EVIDENCE GALLERY                             -->
      <!-- ============================================================== -->
      <div id="tab-gallery" class="hidden space-y-6">
        <section class="bg-[#0D1424] border border-cyan-500/20 rounded-2xl p-5">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800">
            <div>
              <h2 class="text-base font-extrabold text-white flex items-center gap-2">
                <i data-lucide="archive" class="w-4 h-4 text-emerald-400"></i> Original Repository Snapshots
              </h2>
              <p class="text-xs text-slate-400 mt-0.5">Exact historical images committed directly into the Git repository at their respective commits</p>
            </div>
            <span id="repoGalleryBadge" class="px-2.5 py-1 rounded-lg bg-emerald-950/70 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono font-bold">0 Images</span>
          </div>
          <div id="repoGalleryGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"></div>
        </section>

        <section class="bg-[#0D1424] border border-amber-500/20 rounded-2xl p-5">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800">
            <div>
              <h2 class="text-base font-extrabold text-white flex items-center gap-2">
                <i data-lucide="camera" class="w-4 h-4 text-amber-400"></i> Live Current-State Snapshots (Captured 2026-12-23)
              </h2>
              <p class="text-xs text-slate-400 mt-0.5">Headless Chrome captures taken from the live local working tree on 2026-12-23 for current visual reference</p>
            </div>
            <span id="liveGalleryBadge" class="px-2.5 py-1 rounded-lg bg-amber-950/70 border border-amber-500/30 text-amber-300 text-[11px] font-mono font-bold">0 Images</span>
          </div>
          <div id="liveGalleryGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"></div>
        </section>
      </div>

      <!-- ============================================================== -->
      <!-- TAB 3: LIVE SERVER ACCESS LOG (REAL IP TRACKING)               -->
      <!-- ============================================================== -->
      <div id="tab-accesslog" class="hidden space-y-4">
        <section class="bg-[#0D1424] border border-sky-500/20 rounded-2xl overflow-hidden">
          <div class="p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-base font-extrabold text-white flex items-center gap-2">
                <i data-lucide="radar" class="w-4 h-4 text-sky-400"></i> Live Admin &amp; Audit Access Events (IP-Tracked)
              </h2>
              <p class="text-xs text-slate-400 mt-0.5">Real server-side records of logins, failed attempts, audit views, and cybersecurity report downloads (latest 300 events)</p>
            </div>
            <button onclick="refreshLiveEvents()" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i> Refresh
            </button>
          </div>
          <div class="overflow-x-auto custom-scrollbar">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#070B14] text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th class="py-3 px-4">Timestamp (IST / UTC)</th>
                  <th class="py-3 px-4">Event</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4">Client IP (REMOTE_ADDR)</th>
                  <th class="py-3 px-4">Forwarded For</th>
                  <th class="py-3 px-4">Session Ref</th>
                  <th class="py-3 px-4">Details / User-Agent</th>
                </tr>
              </thead>
              <tbody id="accessLogBody" class="divide-y divide-slate-800/60 text-slate-300">
                <tr>
                  <td colspan="7" class="text-center py-10 text-slate-500">No live server access events recorded yet.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

    </main>

    <!-- Footer -->
    <footer class="bg-[#0A0F1D] border-t border-slate-800 py-4 px-6 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
      <div>Thrunox Systems LLP — Confidential Admin Audit Trail &amp; Cybersecurity Evidence Console</div>
      <div id="footerMeta" class="font-mono text-[11px] text-slate-500">Protected by server-side PIN session &amp; Apache deny rules</div>
    </footer>
  </div>

  <!-- ============================================================== -->
  <!-- LIGHTBOX MODAL (Screenshot Evidence Preview)                   -->
  <!-- ============================================================== -->
  <div id="lightboxModal" class="hidden fixed inset-0 z-50 bg-black/90 backdrop-blur-sm items-center justify-center p-4" onclick="if(event.target===this) closeLightbox()">
    <div class="bg-[#0D1424] border border-cyan-500/30 rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl">
      <div class="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-4">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span id="lbProvenanceBadge" class="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase"></span>
            <span id="lbMeta" class="text-[11px] font-mono text-slate-400 truncate"></span>
          </div>
          <h3 id="lbCaption" class="text-sm font-bold text-white mt-0.5 truncate"></h3>
        </div>
        <button onclick="closeLightbox()" class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white shrink-0">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="bg-[#05080F] p-3 flex items-center justify-center max-h-[75vh] overflow-auto">
        <img id="lbImage" src="" alt="" class="max-w-full max-h-[70vh] rounded-lg border border-slate-800 object-contain">
      </div>
      <div class="px-5 py-2.5 bg-[#0A0F1D] border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span id="lbSourcePath" class="font-mono truncate"></span>
        <span id="lbCapturedAt" class="font-mono"></span>
      </div>
    </div>
  </div>

  <!-- Toast -->
  <div id="toast" class="hidden fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-cyan-950 border border-cyan-500/50 text-cyan-200 text-xs font-bold shadow-xl"></div>

  <!-- ============================================================== -->
  <!-- JAVASCRIPT APPLICATION                                         -->
  <!-- ============================================================== -->
  <script>
    lucide.createIcons();

    let auditData = null;
    let integritySha256 = '';
    let liveEvents = [];
    let dailyChart = null;
    let activeTab = 'timeline';
    let allFilesExpanded = false;

    const RISK_BADGE = {
      Critical: 'bg-rose-950/90 border-rose-500/60 text-rose-300',
      High:     'bg-amber-950/80 border-amber-500/50 text-amber-300',
      Medium:   'bg-cyan-950/70 border-cyan-500/40 text-cyan-300',
      Low:      'bg-slate-800/90 border-slate-600/50 text-slate-300'
    };

    const STATUS_BADGE = {
      A: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
      M: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
      D: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
      R: 'bg-purple-950/80 text-purple-300 border-purple-500/40',
      C: 'bg-sky-950/80 text-sky-300 border-sky-500/40'
    };

    async function handleLogin(e) {
      e.preventDefault();
      const pin = document.getElementById('adminPin').value.trim();
      const btn = document.getElementById('loginBtn');
      const errBox = document.getElementById('loginError');
      const errText = document.getElementById('loginErrorText');

      btn.disabled = true;
      btn.textContent = 'Verifying PIN...';
      errBox.classList.add('hidden');

      try {
        const res = await fetch('../api/admin_api.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'login', pin })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          document.getElementById('loginOverlay').classList.add('hidden');
          document.getElementById('loginOverlay').classList.remove('flex');
          document.getElementById('dashboardApp').classList.remove('hidden');
          document.getElementById('dashboardApp').classList.add('flex');
          await loadAuditData();
        } else {
          errText.textContent = data.error || 'Invalid PIN. Access denied.';
          errBox.classList.remove('hidden');
        }
      } catch (err) {
        errText.textContent = 'Connection error. Please try again.';
        errBox.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i data-lucide="lock" class="w-4 h-4"></i> Authenticate &amp; View Audit Trail';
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
          <div class="bg-red-950/50 border border-red-500/40 rounded-2xl p-6 text-center text-red-200 text-xs">
            Unable to load audit trail dataset: ${escapeHtml(err.message)}
          </div>`;
      }
    }

    function hydratePortal() {
      const meta = auditData.metadata || {};
      const sum = auditData.summary || {};

      // Header / Integrity / Print Cover
      document.getElementById('repoRangeBadge').textContent = `${meta.date_range_start || ''} → ${meta.date_range_end || ''} (${meta.active_days || 0} active days)`;
      document.getElementById('integrityHashShort').textContent = integritySha256 ? integritySha256.slice(0, 16) + '…' + integritySha256.slice(-8) : 'unavailable';
      document.getElementById('printMetaLine').textContent = `Repository: ${meta.repository || ''} | Generated: ${meta.generated_at_ist || ''} | Total Commits: ${sum.total_commits || 0} (+${meta.uncommitted_files_count || 0} uncommitted files)`;
      document.getElementById('printShaLine').textContent = `Dataset SHA-256: ${integritySha256}`;
      document.getElementById('footerMeta').textContent = `Snapshot: ${meta.generated_at_ist || ''} | HEAD: ${meta.head_short || ''} (${meta.current_branch || ''})`;

      if (meta.ip_disclosure) document.getElementById('ipDisclosureText').textContent = meta.ip_disclosure;
      if (meta.screenshot_disclosure) document.getElementById('screenshotDisclosureText').textContent = meta.screenshot_disclosure;

      // KPIs
      document.getElementById('kpiTotalCommits').textContent = sum.total_commits ?? 0;
      document.getElementById('kpiBranchSplit').textContent = `${sum.head_commits ?? 0} HEAD · ${sum.diverged_commits ?? 0} other branches`;
      document.getElementById('kpiActiveDays').textContent = sum.active_days ?? 0;
      document.getElementById('kpiDateSpan').textContent = `${meta.date_range_start || ''} → ${meta.date_range_end || ''}`;
      const highCrit = ((sum.risk_counts || {}).High || 0) + ((sum.risk_counts || {}).Critical || 0);
      document.getElementById('kpiHighRisk').textContent = highCrit;
      document.getElementById('kpiScreenshots').textContent = sum.total_evidence_images ?? 0;
      document.getElementById('kpiScreenshotsSplit').textContent = `${sum.archived_repo_images ?? 0} repo · ${sum.live_captured_images ?? 0} live`;
      document.getElementById('kpiLinesAdded').textContent = '+' + Number(sum.total_insertions || 0).toLocaleString();
      document.getElementById('kpiLinesDeleted').textContent = '-' + Number(sum.total_deletions || 0).toLocaleString() + ' removed';
      document.getElementById('kpiLiveEvents').textContent = liveEvents.length;

      // Tab counts
      document.getElementById('tabCountTimeline').textContent = (auditData.entries || []).length;
      document.getElementById('tabCountGallery').textContent = (auditData.gallery || []).length;
      document.getElementById('tabCountEvents').textContent = liveEvents.length;

      // Populate filter dropdowns
      const authorSel = document.getElementById('authorFilter');
      authorSel.innerHTML = '<option value="ALL">All Authors</option>' +
        (sum.authors || []).map(a => `<option value="${escapeHtml(a.label)}">${escapeHtml(a.label)} (${a.count})</option>`).join('') +
        (meta.has_uncommitted_changes ? '<option value="Local Working Tree <Uncommitted workspace snapshot>">Uncommitted Working Tree (1)</option>' : '');

      const catSel = document.getElementById('categoryFilter');
      catSel.innerHTML = '<option value="ALL">All Modules</option>' +
        (sum.categories || []).map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)} (${c.count})</option>`).join('');

      if (meta.date_range_start) document.getElementById('dateFrom').min = meta.date_range_start;
      if (meta.date_range_end) document.getElementById('dateTo').max = meta.date_range_end;

      renderDailyChart(sum.daily_activity || []);
      applyFilters();
      renderGallery(auditData.gallery || []);
      renderAccessLog(liveEvents);
      lucide.createIcons();
    }

    function renderDailyChart(daily) {
      if (typeof Highcharts === 'undefined' || !daily.length) return;
      dailyChart = Highcharts.chart('dailyActivityChart', {
        chart: { type: 'column', backgroundColor: 'transparent', height: 200, spacing: [8, 8, 8, 8] },
        title: { text: null },
        credits: { enabled: false },
        accessibility: { enabled: false },
        legend: {
          enabled: true,
          align: 'right',
          verticalAlign: 'top',
          itemStyle: { color: '#94A3B8', fontSize: '10px', fontWeight: '600' }
        },
        xAxis: {
          categories: daily.map(d => d.date),
          labels: { style: { color: '#94A3B8', fontSize: '10px', fontFamily: 'JetBrains Mono, monospace' }, rotation: -35 },
          lineColor: '#1E293B',
          tickColor: '#1E293B'
        },
        yAxis: {
          title: { text: null },
          gridLineColor: 'rgba(148,163,184,0.08)',
          labels: { style: { color: '#64748B', fontSize: '10px' } },
          allowDecimals: false
        },
        tooltip: {
          shared: true,
          backgroundColor: '#0A0F1D',
          borderColor: '#06B6D4',
          style: { color: '#E2E8F0', fontSize: '11px' },
          headerFormat: '<b>{point.x}</b><br/>'
        },
        plotOptions: {
          column: {
            borderWidth: 0,
            borderRadius: 4,
            cursor: 'pointer',
            point: {
              events: {
                click: function () {
                  const chosen = this.category;
                  document.getElementById('dateFrom').value = chosen;
                  document.getElementById('dateTo').value = chosen;
                  document.getElementById('clearDateClickBtn').classList.remove('hidden');
                  applyFilters();
                }
              }
            }
          }
        },
        series: [
          { name: 'Total Commits', color: '#06B6D4', data: daily.map(d => d.commits) },
          { name: 'High / Critical', color: '#F59E0B', data: daily.map(d => d.high_or_critical) }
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
        if (['original_repo_snapshot', 'live_snapshot', 'not_archived', 'not_applicable'].includes(ev) && item.screenshot_status !== ev) return false;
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

      document.getElementById('filteredSummaryText').textContent = `Showing ${list.length} of ${(auditData.entries || []).length} entries`;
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
      document.getElementById('clearDateClickBtn').classList.add('hidden');
      applyFilters();
    }

    function renderTimeline(entries) {
      const container = document.getElementById('auditTimelineContainer');
      if (!entries.length) {
        container.innerHTML = `
          <div class="bg-[#0D1424] border border-slate-800 rounded-2xl p-10 text-center text-slate-400 text-xs">
            <i data-lucide="search-x" class="w-7 h-7 mx-auto mb-2 text-slate-600"></i>
            No audit entries match the selected filters.
          </div>`;
        lucide.createIcons();
        return;
      }

      // Group date-wise preserving sort order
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

      container.innerHTML = groups.map(g => {
        const weekday = formatWeekday(g.date);
        return `
          <div class="bg-[#0D1424] border border-cyan-500/20 rounded-2xl overflow-hidden print-surface">
            <div class="px-4 sm:px-5 py-3 bg-[#0A0F1D] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="px-2.5 py-1 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold">${escapeHtml(g.date)}</span>
                <span class="text-xs font-semibold text-slate-300 print-text-dark">${escapeHtml(weekday)}</span>
                <span class="text-[11px] font-mono text-slate-400">${g.items.length} change${g.items.length === 1 ? '' : 's'}</span>
              </div>
              <div class="flex items-center gap-2 text-[11px] font-mono">
                <span class="text-emerald-400">+${g.ins.toLocaleString()}</span>
                <span class="text-rose-400">-${g.del.toLocaleString()}</span>
                ${g.high > 0 ? `<span class="px-2 py-0.5 rounded-md bg-amber-950/70 border border-amber-500/40 text-amber-300">${g.high} high/critical</span>` : ''}
              </div>
            </div>
            <div class="date-group-body divide-y divide-slate-800/70">
              ${g.items.map(renderEntryCard).join('')}
            </div>
          </div>`;
      }).join('');

      lucide.createIcons();
    }

    function renderEntryCard(item) {
      const isWt = item.type === 'working_tree';
      const riskCls = RISK_BADGE[item.risk] || RISK_BADGE.Low;
      const drawerId = `files-${item.seq}-${item.short_hash.replace(/[^a-zA-Z0-9]/g, '')}`;
      const shotsHtml = (item.screenshots && item.screenshots.length)
        ? `<div class="mt-3 flex flex-wrap gap-2.5">
            ${item.screenshots.map(s => {
              const isOrig = s.provenance === 'original_repo_snapshot';
              const tagCls = isOrig ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40' : 'bg-amber-950/90 text-amber-300 border-amber-500/40';
              return `
                <button type="button" onclick='openLightbox(${JSON.stringify(s).replace(/'/g, "&#39;")})'
                        class="group text-left rounded-xl overflow-hidden border border-slate-700 hover:border-cyan-400/70 bg-[#070B14] transition-all w-44 shrink-0">
                  <div class="relative h-24 overflow-hidden bg-slate-950">
                    <img src="${escapeHtml(s.url)}" alt="${escapeHtml(s.caption)}" loading="lazy" class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300">
                    <span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${tagCls}">${isOrig ? 'ORIGINAL' : 'LIVE 12-23'}</span>
                  </div>
                  <div class="px-2 py-1.5 text-[10px] text-slate-300 truncate">${escapeHtml(s.caption)}</div>
                </button>`;
            }).join('')}
          </div>`
        : `<div class="mt-2 text-[11px] text-slate-500 italic flex items-center gap-1.5">
            <i data-lucide="${item.screenshot_status === 'not_applicable' ? 'server' : 'image-off'}" class="w-3.5 h-3.5 shrink-0"></i>
            <span>${escapeHtml(item.screenshot_note || 'No screenshot recorded.')}</span>
          </div>`;

      const filesRows = (item.files || []).map(f => {
        const sCls = STATUS_BADGE[f.status] || STATUS_BADGE.M;
        const statTxt = f.binary
          ? '<span class="text-slate-500">binary</span>'
          : `<span class="text-emerald-400">+${f.insertions ?? 0}</span> <span class="text-rose-400">-${f.deletions ?? 0}</span>`;
        return `
          <div class="flex items-center justify-between gap-2 py-1 px-2 rounded hover:bg-white/[0.02] text-[11px] font-mono">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-1.5 py-0.5 rounded border text-[9px] font-bold shrink-0 ${sCls}">${escapeHtml(f.status)}</span>
              <span class="text-slate-300 truncate print-text-dark">${escapeHtml(f.path)}</span>
            </div>
            <span class="shrink-0 whitespace-nowrap">${statTxt}</span>
          </div>`;
      }).join('');

      return `
        <article class="p-4 sm:p-5 hover:bg-white/[0.015] transition-colors break-inside-avoid ${isWt ? 'bg-amber-950/10' : ''}">
          <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-1.5 mb-2">
                <span class="px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold ${riskCls}">${escapeHtml(item.risk)} Risk</span>
                <span class="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-200 text-[10px] font-semibold">${escapeHtml(item.category)}</span>
                <span class="px-2 py-0.5 rounded-md ${item.in_head ? 'bg-cyan-950/60 border-cyan-500/30 text-cyan-300' : 'bg-purple-950/60 border-purple-500/30 text-purple-300'} border text-[10px] font-mono">
                  ${escapeHtml(item.branch)}
                </span>
                ${isWt ? '<span class="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-bold uppercase">Uncommitted</span>' : ''}
                ${item.is_merge ? '<span class="px-2 py-0.5 rounded-md bg-indigo-950/70 border border-indigo-500/40 text-indigo-300 text-[10px] font-mono">Merge</span>' : ''}
              </div>

              <h3 class="text-sm font-bold text-white leading-snug print-text-dark">${escapeHtml(item.subject)}</h3>
              <p class="text-xs text-slate-300 mt-1.5 leading-relaxed print-text-muted">${escapeHtml(String(item.explanation || '').replace(/`/g, ''))}</p>
              <p class="text-[11px] text-slate-500 mt-1"><strong class="text-slate-400">Security note:</strong> ${escapeHtml(item.risk_reason)}</p>

              ${shotsHtml}
            </div>

            <!-- Right Metadata Column -->
            <div class="lg:w-72 shrink-0 bg-[#070B14] border border-slate-800 rounded-xl p-3 space-y-1.5 text-[11px] print-surface">
              <div class="flex items-center justify-between gap-2">
                <span class="text-slate-500">Time</span>
                <span class="font-mono text-slate-200 print-text-dark">${escapeHtml(item.time_ist)}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-slate-500">UTC</span>
                <span class="font-mono text-slate-400 text-[10px]">${escapeHtml(item.timestamp_utc)}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-slate-500">Commit</span>
                <span class="font-mono text-cyan-300 font-semibold flex items-center gap-1">
                  ${escapeHtml(item.short_hash)}
                  ${!isWt ? `<button type="button" onclick="copyText('${escapeHtml(item.hash)}', 'Copied full commit SHA-1')" title="Copy full SHA-1" class="no-print text-slate-500 hover:text-cyan-300"><i data-lucide="copy" class="w-3 h-3"></i></button>` : ''}
                </span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-slate-500">Author</span>
                <span class="text-slate-200 font-semibold truncate print-text-dark" title="${escapeHtml(item.email)}">${escapeHtml(item.author)}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-slate-500">Email</span>
                <span class="font-mono text-[10px] text-slate-400 truncate" title="${escapeHtml(item.email)}">${escapeHtml(item.email)}</span>
              </div>
              <div class="pt-1.5 border-t border-slate-800 flex items-start justify-between gap-3">
                <span class="text-slate-500 whitespace-nowrap shrink-0">IP Address</span>
                <span class="font-mono text-[10px] text-amber-300/90 text-right leading-tight" title="${escapeHtml(item.ip_source)}">${escapeHtml(item.ip_address)}</span>
              </div>
              <div class="pt-1.5 border-t border-slate-800 flex items-center justify-between gap-2">
                <span class="text-slate-500 font-mono">${item.files_count} file(s)</span>
                <span class="font-mono">
                  <span class="text-emerald-400">+${item.insertions}</span>
                  <span class="text-slate-600 mx-0.5">/</span>
                  <span class="text-rose-400">-${item.deletions}</span>
                </span>
              </div>
              <button type="button" onclick="toggleFileDrawer('${drawerId}')" class="no-print w-full mt-1 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-bold text-slate-300 flex items-center justify-center gap-1">
                <i data-lucide="files" class="w-3 h-3 text-cyan-400"></i> Toggle Changed Files (${item.files_count})
              </button>
            </div>
          </div>

          <div id="${drawerId}" class="commit-files-drawer ${allFilesExpanded ? '' : 'hidden'} mt-3 pt-2.5 border-t border-slate-800/80 bg-[#070B14]/70 rounded-xl p-2 max-h-64 overflow-y-auto custom-scrollbar">
            ${filesRows || '<div class="text-[11px] text-slate-500 px-2 py-1">No file changes recorded.</div>'}
          </div>
        </article>`;
    }

    function toggleFileDrawer(id) {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden');
    }

    function toggleAllFiles(expand) {
      allFilesExpanded = expand;
      document.querySelectorAll('.commit-files-drawer').forEach(el => {
        el.classList.toggle('hidden', !expand);
      });
    }

    function renderGallery(gallery) {
      const repoItems = gallery.filter(g => g.provenance === 'original_repo_snapshot');
      const liveItems = gallery.filter(g => g.provenance === 'live_snapshot');
      document.getElementById('repoGalleryBadge').textContent = `${repoItems.length} Images`;
      document.getElementById('liveGalleryBadge').textContent = `${liveItems.length} Images`;

      const renderCard = (s) => {
        const isOrig = s.provenance === 'original_repo_snapshot';
        const kb = Math.max(1, Math.round((s.bytes || 0) / 1024));
        return `
          <button type="button" onclick='openLightbox(${JSON.stringify(s).replace(/'/g, "&#39;")})'
                  class="group text-left bg-[#070B14] border border-slate-800 hover:border-cyan-400/60 rounded-xl overflow-hidden transition-all">
            <div class="relative h-36 overflow-hidden bg-slate-950">
              <img src="${escapeHtml(s.url)}" alt="${escapeHtml(s.caption)}" loading="lazy" class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300">
              <span class="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[9px] font-mono font-bold border ${isOrig ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40' : 'bg-amber-950/90 text-amber-300 border-amber-500/40'}">
                ${escapeHtml(s.provenance_label)}
              </span>
            </div>
            <div class="p-3 space-y-1">
              <div class="text-xs font-bold text-white line-clamp-1">${escapeHtml(s.caption)}</div>
              <div class="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>${escapeHtml(s.commit)}</span>
                <span>${kb} KB</span>
              </div>
              <div class="text-[10px] text-slate-500 font-mono truncate">${escapeHtml(s.captured_at)}</div>
            </div>
          </button>`;
      };

      document.getElementById('repoGalleryGrid').innerHTML = repoItems.map(renderCard).join('') || '<p class="text-xs text-slate-500">No archived repo screenshots found.</p>';
      document.getElementById('liveGalleryGrid').innerHTML = liveItems.map(renderCard).join('') || '<p class="text-xs text-slate-500">No live screenshots found.</p>';
    }

    function renderAccessLog(events) {
      const tbody = document.getElementById('accessLogBody');
      if (!events || !events.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-10 text-slate-500">No live server access events logged yet. Once deployed on PHP, every login, audit view, and CSV/JSON export will appear here with real IP addresses.</td></tr>`;
        return;
      }
      tbody.innerHTML = events.map(e => {
        const stCls = e.status === 'OK' ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                    : e.status === 'DENIED' ? 'bg-rose-950/70 text-rose-300 border-rose-500/40'
                    : 'bg-amber-950/70 text-amber-300 border-amber-500/40';
        return `
          <tr class="hover:bg-white/[0.02]">
            <td class="py-3 px-4 font-mono text-[10px] whitespace-nowrap">
              <div class="text-slate-200">${escapeHtml(e.timestamp_ist || '')}</div>
              <div class="text-slate-500">${escapeHtml(e.timestamp_utc || '')}</div>
            </td>
            <td class="py-3 px-4 font-mono font-semibold text-cyan-300">${escapeHtml(e.event || '')}</td>
            <td class="py-3 px-4"><span class="px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${stCls}">${escapeHtml(e.status || '')}</span></td>
            <td class="py-3 px-4 font-mono text-white font-semibold">${escapeHtml(e.client_ip || 'unknown')}</td>
            <td class="py-3 px-4 font-mono text-[10px] text-slate-400">${escapeHtml(e.x_forwarded_for || '—')}</td>
            <td class="py-3 px-4 font-mono text-[10px] text-slate-400">${escapeHtml(e.session_ref || 'none')}</td>
            <td class="py-3 px-4 text-[11px] max-w-xs">
              <div class="text-slate-300 truncate">${escapeHtml(e.detail || '')}</div>
              <div class="text-slate-500 text-[10px] truncate" title="${escapeHtml(e.user_agent || '')}">${escapeHtml(e.user_agent || '')}</div>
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
        showToast('Live access log refreshed');
      } catch (e) {}
    }

    function switchTab(name) {
      activeTab = name;
      ['timeline', 'gallery', 'accesslog'].forEach(t => {
        document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== name);
      });
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === name);
      });
      if (name === 'timeline' && dailyChart) {
        setTimeout(() => dailyChart.reflow(), 50);
      }
    }

    function openLightbox(shot) {
      const isOrig = shot.provenance === 'original_repo_snapshot';
      const badge = document.getElementById('lbProvenanceBadge');
      badge.textContent = shot.provenance_label || (isOrig ? 'Original Repo Snapshot' : 'Live Snapshot');
      badge.className = `px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase border ${isOrig ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40' : 'bg-amber-950/90 text-amber-300 border-amber-500/40'}`;
      document.getElementById('lbMeta').textContent = shot.commit ? `Ref: ${shot.commit}` : '';
      document.getElementById('lbCaption').textContent = shot.caption || shot.name || '';
      document.getElementById('lbImage').src = shot.url;
      document.getElementById('lbImage').alt = shot.caption || '';
      document.getElementById('lbSourcePath').textContent = shot.source_path || '';
      document.getElementById('lbCapturedAt').textContent = shot.captured_at || '';
      const m = document.getElementById('lightboxModal');
      m.classList.remove('hidden');
      m.classList.add('flex');
      lucide.createIcons();
    }

    function closeLightbox() {
      const m = document.getElementById('lightboxModal');
      m.classList.remove('flex');
      m.classList.add('hidden');
      document.getElementById('lbImage').src = '';
    }

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

    function formatWeekday(dateStr) {
      const d = new Date(dateStr + 'T00:00:00');
      if (isNaN(d)) return '';
      return d.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' });
    }

    function copyIntegrityHash() {
      if (integritySha256) copyText(integritySha256, 'Copied SHA-256 dataset checksum');
    }

    function copyText(txt, msg) {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(txt).then(() => showToast(msg)).catch(() => {});
      }
    }

    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.remove('hidden');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => t.classList.add('hidden'), 2200);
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
