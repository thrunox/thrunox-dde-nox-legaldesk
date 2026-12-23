<?php
/**
 * Thrunox Systems — Master Admin Dashboard & Analytics Portal
 * 
 * Features:
 * - Secure PIN Authentication
 * - Live Inquiries Management & CSV Export
 * - Visitor & Section Exposure 3D Pie Chart (Highcharts 3D)
 * - Inquiries Breakdown 3D Donut Chart (Highcharts 3D)
 * - 10-Minute Automated Live Health & Security Monitoring Console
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
  <title>Thrunox Systems — Executive Admin & Analytics Portal</title>
  <link rel="icon" href="../logo.png">
  
  <!-- Fonts & Icons -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
  
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['Manrope', 'sans-serif'],
            display: ['Space Grotesk', 'sans-serif']
          },
          colors: {
            thrunox: {
              gold: '#D4AF37',
              navy: '#0A0F1D',
              dark: '#070B14',
              card: '#0D1424',
              border: 'rgba(0, 210, 255, 0.15)'
            }
          }
        }
      }
    }
  </script>

  <!-- Lucide Icons -->
  <script src="https://unpkg.com/lucide@latest"></script>

  <!-- Highcharts & Highcharts 3D (Local High Performance Assets) -->
  <script src="js/highcharts.js"></script>
  <script src="js/highcharts-3d.js"></script>

  <style>
    body {
      font-family: 'Manrope', sans-serif;
    }
    .custom-scrollbar::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: #070B14;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: #1E293B;
      border-radius: 4px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
      background: #0EA5E9;
    }
    .chart-container {
      height: 360px;
    }
  </style>
</head>
<body class="h-full text-slate-100 flex flex-col bg-[#070B14] custom-scrollbar selection:bg-cyan-500/30 selection:text-cyan-200">

  <!-- ============================================================== -->
  <!-- 1. LOGIN SCREEN (Visible when unauthenticated)                 -->
  <!-- ============================================================== -->
  <div id="loginOverlay" class="<?= $is_authenticated ? 'hidden' : 'flex' ?> fixed inset-0 z-50 bg-[#070B14]/95 backdrop-blur-md items-center justify-center p-4">
    <div class="w-full max-w-md bg-[#0D1424] border border-cyan-500/30 rounded-2xl p-8 shadow-2xl shadow-cyan-950/80 text-center relative overflow-hidden">
      <!-- Accent Top Bar -->
      <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-cyan-400 to-amber-500"></div>

      <div class="flex items-center justify-center gap-3 mb-6">
        <img src="../logo.png" alt="Thrunox Systems" class="h-10 w-auto object-contain">
        <div class="text-left">
          <h2 class="text-base font-extrabold text-white leading-tight">Thrunox Systems</h2>
          <span class="text-[10px] font-mono text-cyan-400 tracking-wider uppercase font-semibold">Admin Console</span>
        </div>
      </div>

      <h3 class="text-lg font-bold text-white mb-2">Portal Authentication</h3>
      <p class="text-xs text-slate-400 mb-6">Enter your administrator access PIN to proceed.</p>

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
          <i data-lucide="lock" class="w-4 h-4"></i> Authenticate &amp; Access
        </button>
      </form>

      <div class="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
        <span>Protected Area • Hostinger Edge</span>
        <span>TLS 1.3 Active</span>
      </div>
    </div>
  </div>


  <!-- ============================================================== -->
  <!-- 2. AUTHENTICATED DASHBOARD PORTAL                              -->
  <!-- ============================================================== -->
  <div id="dashboardApp" class="<?= $is_authenticated ? 'flex' : 'hidden' ?> flex-col min-h-screen">

    <!-- Top Header Bar -->
    <header class="bg-[#0A0F1D] border-b border-cyan-500/20 sticky top-0 z-40 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xl">
      <div class="flex items-center gap-4">
        <a href="../" target="_blank" title="Open Live Website" class="flex items-center gap-2 group">
          <img src="../logo.png" alt="Thrunox Systems" class="h-8 w-auto object-contain">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-sm font-extrabold text-white tracking-wide">THRUNOX SYSTEMS</span>
              <span class="px-2 py-0.5 text-[10px] font-bold rounded-md bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">ADMIN</span>
            </div>
            <span class="text-[10px] text-slate-400 hidden sm:block">Executive Management &amp; Diagnostics</span>
          </div>
        </a>
      </div>

      <div class="flex items-center gap-2 sm:gap-3">
        <!-- Audit Trail Page Link -->
        <a href="audit.php" title="Open Repository Audit Trail & Security Change Log" class="px-3 py-1.5 rounded-xl bg-cyan-950/70 hover:bg-cyan-900/90 border border-cyan-500/40 text-cyan-200 hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm">
          <i data-lucide="shield-check" class="w-3.5 h-3.5 text-cyan-400"></i>
          <span class="hidden sm:inline">Audit Trail</span>
        </a>

        <!-- 10-Minute Health Status Indicator -->
        <div id="healthBadge" class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span id="healthStatusText">SYSTEM HEALTHY</span>
        </div>

        <!-- 10-Minute Timer Badge -->
        <div class="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-xs font-mono">
          <i data-lucide="clock" class="w-3.5 h-3.5 text-cyan-400"></i>
          <span>Auto-Scan in: <span id="countdownTimer" class="font-bold text-cyan-300">10:00</span></span>
        </div>

        <!-- Manual Diagnostic Button -->
        <button onclick="runDiagnosticCheck(true)" title="Run instant health scan" class="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-cyan-400/50 text-xs font-bold transition-all flex items-center gap-1.5">
          <i data-lucide="refresh-cw" id="diagIcon" class="w-3.5 h-3.5 text-cyan-400"></i>
          <span class="hidden sm:inline">Diagnostic</span>
        </button>

        <!-- Logout Button -->
        <button onclick="handleLogout()" class="px-3 py-1.5 rounded-xl bg-red-950/70 hover:bg-red-900 border border-red-700/50 text-red-200 hover:text-white text-xs font-bold transition-all flex items-center gap-1.5">
          <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
          <span>Logout</span>
        </button>
      </div>
    </header>


    <!-- Main Dashboard Body -->
    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">

      <!-- ============================================================== -->
      <!-- SECTION 1: KEY METRIC KPI CARDS                                -->
      <!-- ============================================================== -->
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <!-- Total Inquiries -->
        <div class="bg-[#0D1424] p-5 rounded-2xl border border-cyan-500/20 shadow-lg relative overflow-hidden group hover:border-cyan-400/40 transition-all">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-mono uppercase text-slate-400 tracking-wider">Total Enquiries</span>
            <div class="p-2 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-cyan-400">
              <i data-lucide="inbox" class="w-4 h-4"></i>
            </div>
          </div>
          <div class="text-3xl font-extrabold text-white tracking-tight" id="kpiTotalInquiries">0</div>
          <p class="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
            <span class="text-emerald-400 font-bold flex items-center"><i data-lucide="arrow-up-right" class="w-3 h-3"></i> Live</span>
            <span>Recorded in canonical storage</span>
          </p>
        </div>

        <!-- Unique Visitors -->
        <div class="bg-[#0D1424] p-5 rounded-2xl border border-cyan-500/20 shadow-lg relative overflow-hidden group hover:border-cyan-400/40 transition-all">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-mono uppercase text-slate-400 tracking-wider">Unique Visitors</span>
            <div class="p-2 rounded-xl bg-purple-950/60 border border-purple-500/30 text-purple-400">
              <i data-lucide="users" class="w-4 h-4"></i>
            </div>
          </div>
          <div class="text-3xl font-extrabold text-white tracking-tight" id="kpiUniqueVisitors">1</div>
          <p class="text-[11px] text-slate-400 mt-2">Deduplicated daily telemetry sessions</p>
        </div>

        <!-- Top Visited Section -->
        <div class="bg-[#0D1424] p-5 rounded-2xl border border-cyan-500/20 shadow-lg relative overflow-hidden group hover:border-cyan-400/40 transition-all">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-mono uppercase text-slate-400 tracking-wider">Top Section</span>
            <div class="p-2 rounded-xl bg-amber-950/60 border border-amber-500/30 text-amber-400">
              <i data-lucide="eye" class="w-4 h-4"></i>
            </div>
          </div>
          <div class="text-xl font-bold text-white tracking-tight truncate" id="kpiTopSection">Services</div>
          <p class="text-[11px] text-slate-400 mt-2">Highest client dwell time</p>
        </div>

        <!-- Server Latency & Health Score -->
        <div class="bg-[#0D1424] p-5 rounded-2xl border border-cyan-500/20 shadow-lg relative overflow-hidden group hover:border-cyan-400/40 transition-all">
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-mono uppercase text-slate-400 tracking-wider">Health Score</span>
            <div class="p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-400">
              <i data-lucide="shield-check" class="w-4 h-4"></i>
            </div>
          </div>
          <div class="text-3xl font-extrabold text-emerald-400 tracking-tight" id="kpiHealthScore">100%</div>
          <p class="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
            <span>Server Response:</span>
            <span class="text-cyan-300 font-mono font-bold" id="kpiLatency">24 ms</span>
          </p>
        </div>

      </section>


      <!-- ============================================================== -->
      <!-- SECTION 2: 3D PIE CHART ANALYTICS (Highcharts 3D)              -->
      <!-- ============================================================== -->
      <section class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <!-- 3D Pie Chart: Section Exposure (Which sections seen by clients) -->
        <div class="bg-[#0D1424] p-5 sm:p-6 rounded-2xl border border-cyan-500/20 shadow-xl flex flex-col">
          <div class="flex items-start justify-between mb-4">
            <div>
              <span class="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400 block mb-1">Visual Telemetry</span>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2">
                <i data-lucide="pie-chart" class="w-4 h-4 text-cyan-400"></i> Client Section Exposure (3D Pie)
              </h3>
              <p class="text-xs text-slate-400 mt-0.5">Time spent by visitors across website sections</p>
            </div>
            <span class="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 font-mono">3D Interactive</span>
          </div>

          <div id="chartSectionExposure" style="min-height: 360px; height: 360px;" class="w-full"></div>

          <div class="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Click or drag to rotate 3D view</span>
            <span class="text-cyan-400 font-mono">Dwell time weighted</span>
          </div>
        </div>

        <!-- 3D Donut/Pie Chart: Inquiries by Practice Area -->
        <div class="bg-[#0D1424] p-5 sm:p-6 rounded-2xl border border-cyan-500/20 shadow-xl flex flex-col">
          <div class="flex items-start justify-between mb-4">
            <div>
              <span class="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400 block mb-1">Demand Breakdown</span>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2">
                <i data-lucide="layers" class="w-4 h-4 text-amber-400"></i> Enquiries by Service Vertical (3D)
              </h3>
              <p class="text-xs text-slate-400 mt-0.5">Distribution of client requirements submitted</p>
            </div>
            <span class="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-amber-950/80 border border-amber-500/30 text-amber-300 font-mono">Lead Share</span>
          </div>

          <div id="chartInquiryBreakdown" style="min-height: 360px; height: 360px;" class="w-full"></div>

          <div class="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Hover to inspect slice volumes</span>
            <span class="text-amber-400 font-mono">Real-time sync</span>
          </div>
        </div>

      </section>


      <!-- ============================================================== -->
      <!-- SECTION 3: LIVE ENQUIRY MANAGEMENT TABLE                       -->
      <!-- ============================================================== -->
      <section class="bg-[#0D1424] rounded-2xl border border-cyan-500/20 shadow-xl overflow-hidden">
        
        <!-- Table Control Header -->
        <div class="p-5 sm:p-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-base font-extrabold text-white">Live Client Enquiries</h3>
              <span id="tableCountBadge" class="px-2 py-0.5 text-xs font-bold rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300">0 Leads</span>
            </div>
            <p class="text-xs text-slate-400 mt-1">Submissions from Quick Inquiry modal, Contact form, and WhatsApp fast flows</p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <!-- Search Box -->
            <div class="relative">
              <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
              <input type="text" id="inqSearchInput" oninput="filterInquiries()" placeholder="Search client, email, keyword..." 
                     class="pl-9 pr-3 py-2 bg-[#070B14] border border-slate-700 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-52 sm:w-64">
            </div>

            <!-- Category Filter Dropdown -->
            <select id="inqCategoryFilter" onchange="filterInquiries()" class="px-3 py-2 bg-[#070B14] border border-slate-700 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-cyan-400">
              <option value="ALL">All Categories</option>
              <option value="Project Management">Project Management &amp; Ops</option>
              <option value="Compliance">Compliance &amp; Cyber Security</option>
              <option value="ESG">ESG Advisory</option>
              <option value="Healthcare">Healthcare RCM</option>
              <option value="General">General Inquiries</option>
            </select>

            <!-- Export to CSV Button -->
            <a href="../api/admin_api.php?action=export_csv" target="_blank" 
               class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-white transition-all inline-flex items-center gap-1.5 shadow-md">
              <i data-lucide="download" class="w-3.5 h-3.5 text-cyan-400"></i> Export CSV
            </a>
          </div>
        </div>

        <!-- Inquiries Table -->
        <div class="overflow-x-auto custom-scrollbar">
          <table class="w-full text-left text-xs">
            <thead class="bg-[#070B14] text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th class="py-3.5 px-4">Date &amp; Time</th>
                <th class="py-3.5 px-4">Client / Organisation</th>
                <th class="py-3.5 px-4">Area of Interest</th>
                <th class="py-3.5 px-4">Contact Info</th>
                <th class="py-3.5 px-4">Channel / Pref</th>
                <th class="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody id="inquiriesTableBody" class="divide-y divide-slate-800/60 text-slate-300">
              <!-- Dynamically populated via JavaScript -->
              <tr>
                <td colspan="6" class="text-center py-10 text-slate-500">
                  <i data-lucide="loader" class="w-6 h-6 animate-spin mx-auto mb-2 text-cyan-400"></i>
                  Loading enquiries...
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="p-4 bg-[#0A0F1D] border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span id="filteredShowingText">Showing 0 of 0 submissions</span>
          <span class="flex items-center gap-1.5">
            <i data-lucide="lock" class="w-3 h-3 text-emerald-400"></i> Encrypted with server-side access controls
          </span>
        </div>
      </section>


      <!-- ============================================================== -->
      <!-- SECTION 4: 10-MINUTE LIVE HEALTH & SECURITY MONITOR           -->
      <!-- ============================================================== -->
      <section class="bg-[#0D1424] p-5 sm:p-6 rounded-2xl border border-cyan-500/20 shadow-xl">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-mono font-bold uppercase tracking-widest text-emerald-400">Security &amp; Uptime Center</span>
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            <h3 class="text-base font-extrabold text-white mt-0.5">10-Minute Live Health &amp; Crash Audit</h3>
            <p class="text-xs text-slate-400">Continuous background checks verifying site uptime, write integrity, and crash immunity</p>
          </div>

          <div class="flex items-center gap-3">
            <div class="text-right">
              <span class="text-[10px] text-slate-400 block font-mono">Next Automatic Scan</span>
              <span id="countdownProgressText" class="text-xs font-mono font-bold text-cyan-300">in 09m 45s</span>
            </div>
            <button onclick="runDiagnosticCheck(true)" class="px-3.5 py-2 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-xs font-bold transition-all flex items-center gap-2">
              <i data-lucide="play" class="w-3.5 h-3.5 text-cyan-400"></i> Check Now
            </button>
          </div>
        </div>

        <!-- 6 Security & Diagnostic Checks Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="healthChecksGrid">
          
          <!-- 1. Web Server HTTP/2 -->
          <div class="p-4 rounded-xl bg-[#070B14] border border-slate-800 flex items-start gap-3">
            <div class="p-2 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 shrink-0">
              <i data-lucide="globe" class="w-4 h-4"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-bold text-white">Web Server (HTTP/2)</h4>
                <span class="text-[10px] font-bold text-emerald-400 font-mono">PASS</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-1" id="diagServerDetail">200 OK — LiteSpeed Edge CDN</p>
            </div>
          </div>

          <!-- 2. SSL/TLS Encryption -->
          <div class="p-4 rounded-xl bg-[#070B14] border border-slate-800 flex items-start gap-3">
            <div class="p-2 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 shrink-0">
              <i data-lucide="shield-check" class="w-4 h-4"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-bold text-white">SSL / TLS 1.3 Encryption</h4>
                <span class="text-[10px] font-bold text-emerald-400 font-mono">PASS</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-1" id="diagSslDetail">Active &amp; Verified</p>
            </div>
          </div>

          <!-- 3. Lead & Telemetry Storage -->
          <div class="p-4 rounded-xl bg-[#070B14] border border-slate-800 flex items-start gap-3">
            <div class="p-2 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 shrink-0">
              <i data-lucide="hard-drive" class="w-4 h-4"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-bold text-white">File Storage Integrity</h4>
                <span class="text-[10px] font-bold text-emerald-400 font-mono">PASS</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-1" id="diagStorageDetail">Write permissions verified on /api</p>
            </div>
          </div>

          <!-- 4. PHP Runtime Health -->
          <div class="p-4 rounded-xl bg-[#070B14] border border-slate-800 flex items-start gap-3">
            <div class="p-2 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 shrink-0">
              <i data-lucide="cpu" class="w-4 h-4"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-bold text-white">PHP Engine Health</h4>
                <span class="text-[10px] font-bold text-emerald-400 font-mono">PASS</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-1" id="diagPhpDetail">PHP 8.3 — Memory within limits</p>
            </div>
          </div>

          <!-- 5. Access Control & Headers -->
          <div class="p-4 rounded-xl bg-[#070B14] border border-slate-800 flex items-start gap-3">
            <div class="p-2 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 shrink-0">
              <i data-lucide="lock" class="w-4 h-4"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-bold text-white">Access Control &amp; Headers</h4>
                <span class="text-[10px] font-bold text-emerald-400 font-mono">PASS</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-1" id="diagHeadersDetail">CSV access blocked (403)</p>
            </div>
          </div>

          <!-- 6. Crash & Fatal Error Audit -->
          <div class="p-4 rounded-xl bg-[#070B14] border border-slate-800 flex items-start gap-3">
            <div class="p-2 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 shrink-0">
              <i data-lucide="alert-triangle" class="w-4 h-4"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-bold text-white">Crash &amp; Fatal Error Log</h4>
                <span class="text-[10px] font-bold text-emerald-400 font-mono">PASS</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-1" id="diagCrashDetail">0 uncaught errors in last 24h</p>
            </div>
          </div>

        </div>
      </section>

      <!-- ============================================================== -->
      <!-- SECTION 5: REPOSITORY AUDIT TRAIL & CYBERSECURITY REPORTS      -->
      <!-- ============================================================== -->
      <section class="bg-[#0D1424] p-5 sm:p-6 rounded-2xl border border-cyan-500/30 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex items-start gap-4">
          <div class="p-3 rounded-xl bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 shrink-0">
            <i data-lucide="file-check-2" class="w-6 h-6"></i>
          </div>
          <div>
            <span class="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400">Compliance &amp; Client Reporting</span>
            <h3 class="text-base font-extrabold text-white mt-0.5">Repository Audit Trail &amp; Security Change Log</h3>
            <p class="text-xs text-slate-400 mt-1 max-w-2xl">
              Inspect every repository commit from project start (date-wise across all branches), plain-English explanations, changed files, screenshot evidence (original repo + live captures), honest IP tracking disclosures, and live IP-tracked admin access logs.
            </p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <a href="../api/admin_api.php?action=export_audit_csv" target="_blank" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan-400/50 text-xs font-bold text-slate-100 inline-flex items-center gap-1.5 transition-all">
            <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5 text-emerald-400"></i> Export CSV
          </a>
          <a href="../api/admin_api.php?action=export_audit_json" target="_blank" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan-400/50 text-xs font-bold text-slate-100 inline-flex items-center gap-1.5 transition-all">
            <i data-lucide="braces" class="w-3.5 h-3.5 text-cyan-400"></i> Export JSON
          </a>
          <a href="audit.php" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-lg shadow-cyan-900/40 transition-all">
            <i data-lucide="shield-check" class="w-4 h-4"></i> Open Audit Trail
          </a>
        </div>
      </section>

    </main>

    <!-- Footer -->
    <footer class="bg-[#0A0F1D] border-t border-slate-800 py-4 px-6 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
      <div>Thrunox Systems LLP — Internal Management Console</div>
      <div class="flex items-center gap-4 text-[11px]">
        <span>Hostinger Edge CDN</span>
        <span>•</span>
        <span>LiteSpeed / PHP 8.3</span>
      </div>
    </footer>

  </div>


  <!-- ============================================================== -->
  <!-- MODAL: INQUIRY DETAIL VIEW                                     -->
  <!-- ============================================================== -->
  <div id="inquiryDetailModal" class="hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-xs items-center justify-center p-4">
    <div class="bg-[#0D1424] border border-cyan-500/30 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative text-left">
      <div class="flex items-start justify-between pb-4 border-b border-slate-800">
        <div>
          <span class="text-[10px] font-mono text-cyan-400 font-bold uppercase" id="modalChannel">Website Inquiry</span>
          <h3 class="text-base font-bold text-white mt-0.5" id="modalClientName">Client Name</h3>
          <p class="text-xs text-slate-400" id="modalOrg">Organisation</p>
        </div>
        <button onclick="closeDetailModal()" class="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="py-4 space-y-3 text-xs">
        <div>
          <span class="text-slate-500 block text-[10px] font-mono uppercase">Area of Interest</span>
          <span class="font-bold text-amber-300" id="modalInterest">-</span>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <span class="text-slate-500 block text-[10px] font-mono uppercase">Email</span>
            <span class="text-slate-200" id="modalEmail">-</span>
          </div>
          <div>
            <span class="text-slate-500 block text-[10px] font-mono uppercase">Phone / WhatsApp</span>
            <span class="text-slate-200" id="modalPhone">-</span>
          </div>
        </div>
        <div>
          <span class="text-slate-500 block text-[10px] font-mono uppercase">Requirement Details</span>
          <div class="mt-1 p-3 rounded-xl bg-[#070B14] border border-slate-800 text-slate-300 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto" id="modalMessage">
            -
          </div>
        </div>
        <div class="text-[11px] text-slate-500 pt-2 border-t border-slate-800 flex items-center justify-between">
          <span>Submitted: <span id="modalTimestamp" class="text-slate-400 font-mono">-</span></span>
          <span>Pref: <span id="modalPref" class="text-cyan-400 font-bold">-</span></span>
        </div>
      </div>

      <div class="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
        <a id="modalEmailBtn" href="#" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5">
          <i data-lucide="mail" class="w-3.5 h-3.5 text-cyan-400"></i> Reply Email
        </a>
        <a id="modalWaBtn" href="#" target="_blank" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5">
          <i data-lucide="message-circle" class="w-3.5 h-3.5"></i> WhatsApp
        </a>
      </div>
    </div>
  </div>


  <!-- ============================================================== -->
  <!-- JAVASCRIPT APPLICATION LOGIC                                   -->
  <!-- ============================================================== -->
  <script>
    lucide.createIcons();

    let allInquiries = [];
    let sectionExposureChart = null;
    let inquiryBreakdownChart = null;
    let countdownSeconds = 600; // 10 minutes (600s)
    let countdownInterval = null;

    // -------------------------------------------------------------
    // Authentication Handling
    // -------------------------------------------------------------
    async function handleLogin(e) {
      e.preventDefault();
      const pin = document.getElementById('adminPin').value.trim();
      const btn = document.getElementById('loginBtn');
      const errBox = document.getElementById('loginError');
      const errText = document.getElementById('loginErrorText');

      btn.disabled = true;
      btn.innerHTML = 'Verifying PIN...';
      errBox.classList.add('hidden');

      try {
        const res = await fetch('../api/admin_api.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'login', pin: pin })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          document.getElementById('loginOverlay').classList.remove('flex');
          document.getElementById('loginOverlay').classList.add('hidden');
          document.getElementById('dashboardApp').classList.remove('hidden');
          document.getElementById('dashboardApp').classList.add('flex');
          initDashboard();
        } else {
          errText.textContent = data.error || 'Invalid PIN. Access denied.';
          errBox.classList.remove('hidden');
        }
      } catch (err) {
        errText.textContent = 'Connection error. Please try again.';
        errBox.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i data-lucide="lock" class="w-4 h-4"></i> Authenticate &amp; Access';
        lucide.createIcons();
      }
    }

    async function handleLogout() {
      try {
        await fetch('../api/admin_api.php?action=logout');
      } catch (e) {}
      window.location.reload();
    }

    // -------------------------------------------------------------
    // Dashboard Initialization & Data Load
    // -------------------------------------------------------------
    async function initDashboard() {
      await loadDashboardData();
      await runDiagnosticCheck(false);
      start10MinTimer();
    }

    async function loadDashboardData() {
      try {
        const res = await fetch('../api/admin_api.php?action=get_dashboard_data');
        if (!res.ok) {
          if (res.status === 401) {
            window.location.reload();
            return;
          }
          throw new Error('Failed to load data');
        }
        const data = await res.json();

        // Update KPIs
        document.getElementById('kpiTotalInquiries').textContent = data.summary.total_inquiries;
        document.getElementById('kpiUniqueVisitors').textContent = data.summary.unique_visitors;
        document.getElementById('kpiTopSection').textContent = data.summary.top_section;
        document.getElementById('kpiHealthScore').textContent = data.summary.health_score + '%';

        // Update Inquiries Table
        allInquiries = data.inquiries || [];
        renderInquiriesTable(allInquiries);

        // Render 3D Pie Charts
        render3DSectionChart(data.charts.sections_3d);
        render3DInquiryChart(data.charts.inquiries_3d);

      } catch (err) {
        console.error('Data load error:', err);
      }
    }

    // -------------------------------------------------------------
    // Highcharts 3D Pie Charts
    // -------------------------------------------------------------
    function render3DSectionChart(chartData) {
      sectionExposureChart = Highcharts.chart('chartSectionExposure', {
        chart: {
          type: 'pie',
          backgroundColor: 'transparent',
          height: 360,
          options3d: {
            enabled: true,
            alpha: 45,
            beta: 0
          }
        },
        title: { text: null },
        accessibility: { enabled: false },
        tooltip: {
          pointFormat: '<b>{point.name}</b>: <b>{point.y:.1f}%</b> of total attention ({point.seconds}s)'
        },
        plotOptions: {
          pie: {
            animation: false,
            allowPointSelect: true,
            cursor: 'pointer',
            depth: 35,
            size: '75%',
            dataLabels: {
              enabled: true,
              format: '{point.name}: {point.y:.1f}%',
              style: {
                color: '#E2E8F0',
                fontSize: '11px',
                fontFamily: 'Manrope, sans-serif',
                textOutline: 'none'
              }
            },
            colors: ['#06B6D4', '#3B82F6', '#8B5CF6', '#F59E0B', '#10B981']
          }
        },
        credits: { enabled: false },
        series: [{
          type: 'pie',
          name: 'Section Attention',
          data: chartData
        }]
      });
    }

    function render3DInquiryChart(chartData) {
      inquiryBreakdownChart = Highcharts.chart('chartInquiryBreakdown', {
        chart: {
          type: 'pie',
          backgroundColor: 'transparent',
          height: 360,
          options3d: {
            enabled: true,
            alpha: 45,
            beta: 0
          }
        },
        title: { text: null },
        accessibility: { enabled: false },
        tooltip: {
          pointFormat: '<b>{point.name}</b>: <b>{point.y:.1f}%</b> ({point.count} inquiries)'
        },
        plotOptions: {
          pie: {
            animation: false,
            innerSize: 100, // 3D Donut style
            depth: 40,
            size: '75%',
            allowPointSelect: true,
            cursor: 'pointer',
            dataLabels: {
              enabled: true,
              format: '{point.name}: {point.y:.1f}%',
              style: {
                color: '#E2E8F0',
                fontSize: '10px',
                fontFamily: 'Manrope, sans-serif',
                textOutline: 'none'
              }
            },
            colors: ['#F59E0B', '#06B6D4', '#10B981', '#EC4899', '#6366F1']
          }
        },
        credits: { enabled: false },
        series: [{
          name: 'Inquiries',
          data: chartData
        }]
      });
    }

    // -------------------------------------------------------------
    // Live Inquiries Table & Filtering
    // -------------------------------------------------------------
    function renderInquiriesTable(list) {
      const tbody = document.getElementById('inquiriesTableBody');
      const badge = document.getElementById('tableCountBadge');
      const showing = document.getElementById('filteredShowingText');

      badge.textContent = `${list.length} Leads`;
      showing.textContent = `Showing ${list.length} of ${allInquiries.length} submissions`;

      if (list.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" class="text-center py-12 text-slate-500">
              <i data-lucide="inbox" class="w-8 h-8 mx-auto mb-2 opacity-50"></i>
              No client enquiries found matching your search.
            </td>
          </tr>
        `;
        lucide.createIcons();
        return;
      }

      tbody.innerHTML = list.map((item, idx) => `
        <tr class="hover:bg-white/[0.02] transition-colors">
          <td class="py-3 px-4 text-slate-400 font-mono text-[11px] whitespace-nowrap">${escapeHtml(item.timestamp || 'Recent')}</td>
          <td class="py-3 px-4">
            <span class="font-bold text-white block">${escapeHtml(item.name || 'Anonymous')}</span>
            <span class="text-slate-400 text-[11px]">${escapeHtml(item.organization || 'Individual')}</span>
          </td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded-md bg-amber-950/60 border border-amber-500/30 text-amber-300 text-[10px] font-semibold">
              ${escapeHtml(item.interest || 'General')}
            </span>
          </td>
          <td class="py-3 px-4">
            <span class="text-slate-300 block text-[11px]">${escapeHtml(item.email || '-')}</span>
            <span class="text-slate-400 text-[10px] font-mono">${escapeHtml(item.phone || '-')}</span>
          </td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-mono">
              ${escapeHtml(item.preferred_method || 'Email')}
            </span>
          </td>
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <button onclick="viewInquiryDetail(${idx})" class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-cyan-300 transition-colors" title="View Message Details">
              <i data-lucide="eye" class="w-3.5 h-3.5"></i>
            </button>
            <a href="mailto:${encodeURIComponent(item.email || '')}" class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-amber-300 inline-block transition-colors ml-1" title="Reply Email">
              <i data-lucide="mail" class="w-3.5 h-3.5"></i>
            </a>
          </td>
        </tr>
      `).join('');

      lucide.createIcons();
    }

    function filterInquiries() {
      const query = document.getElementById('inqSearchInput').value.toLowerCase();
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
      const item = allInquiries[idx];
      if (!item) return;

      document.getElementById('modalChannel').textContent = item.channel || 'Website Inquiry';
      document.getElementById('modalClientName').textContent = item.name || 'Anonymous Client';
      document.getElementById('modalOrg').textContent = item.organization || 'Individual / Unspecified';
      document.getElementById('modalInterest').textContent = item.interest || 'General Corporate Inquiry';
      document.getElementById('modalEmail').textContent = item.email || 'Not provided';
      document.getElementById('modalPhone').textContent = item.phone || 'Not provided';
      document.getElementById('modalMessage').textContent = item.message || 'No description provided.';
      document.getElementById('modalTimestamp').textContent = item.timestamp || '-';
      document.getElementById('modalPref').textContent = item.preferred_method || 'Email';

      document.getElementById('modalEmailBtn').href = `mailto:${encodeURIComponent(item.email || '')}?subject=Re:%20Thrunox%20Systems%20Inquiry%20-%20${encodeURIComponent(item.interest || '')}`;
      
      const cleanPhone = (item.phone || '').replace(/[^0-9]/g, '');
      document.getElementById('modalWaBtn').href = cleanPhone ? `https://wa.me/${cleanPhone}` : `https://wa.me/919980182009`;

      document.getElementById('inquiryDetailModal').classList.remove('hidden');
      document.getElementById('inquiryDetailModal').classList.add('flex');
    }

    function closeDetailModal() {
      document.getElementById('inquiryDetailModal').classList.remove('flex');
      document.getElementById('inquiryDetailModal').classList.add('hidden');
    }

    // -------------------------------------------------------------
    // 10-Minute Health, Crash & Security Diagnostic
    // -------------------------------------------------------------
    async function runDiagnosticCheck(isManual) {
      const diagIcon = document.getElementById('diagIcon');
      if (diagIcon) diagIcon.classList.add('animate-spin');

      try {
        const res = await fetch('../api/health.php');
        const data = await res.json();

        // Update health status pill
        const statusPill = document.getElementById('healthBadge');
        const statusText = document.getElementById('healthStatusText');
        const latencyText = document.getElementById('kpiLatency');

        if (data.status === 'HEALTHY') {
          statusPill.className = 'flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-semibold';
          statusText.textContent = 'SYSTEM HEALTHY';
        } else if (data.status === 'WARNING') {
          statusPill.className = 'flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs font-semibold';
          statusText.textContent = 'CHECK WARNINGS';
        } else {
          statusPill.className = 'flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-semibold';
          statusText.textContent = 'INCIDENT FLAGGED';
        }

        latencyText.textContent = `${data.latency_ms} ms`;
        document.getElementById('diagServerDetail').textContent = `200 OK — ${data.server_software}`;
        document.getElementById('diagSslDetail').textContent = data.checks.ssl_security.detail;
        document.getElementById('diagStorageDetail').textContent = data.checks.storage_integrity.detail;
        document.getElementById('diagPhpDetail').textContent = data.checks.php_runtime.detail;
        document.getElementById('diagHeadersDetail').textContent = data.checks.security_headers.detail;
        document.getElementById('diagCrashDetail').textContent = data.checks.crash_error_audit.detail;

        if (isManual) {
          // Reset 10-minute timer on manual trigger
          countdownSeconds = 600;
        }

      } catch (err) {
        console.warn('Diagnostic check issue:', err);
      } finally {
        if (diagIcon) diagIcon.classList.remove('animate-spin');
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
      const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      const elem1 = document.getElementById('countdownTimer');
      const elem2 = document.getElementById('countdownProgressText');
      if (elem1) elem1.textContent = formatted;
      if (elem2) elem2.textContent = `in ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
    }

    function escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    // Auto-init on load if session active
    <?php if ($is_authenticated): ?>
      document.addEventListener('DOMContentLoaded', () => {
        initDashboard();
      });
    <?php endif; ?>
  </script>
</body>
</html>
