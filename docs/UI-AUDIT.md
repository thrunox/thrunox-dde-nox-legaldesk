# UI Audit — Baseline State & Conflict Analysis

**Audit Date:** 2026-12-04  
**Target Environment:** `https://thrunox-website-staging.onrender.com` (Docker `php:8.3-apache`, served cleanly from `/var/www/html/` via `render-staging/public/`)  
**Scope Authority:** `Thrunox_DDE_NOX_LegalDesk_Technical_Implementation_Plan.pdf` (20 pages) & `THRUNOX_UI_UX_MASTER_PROMPT_V2.md`

---

## 1. Repository & Stack Baseline

| Layer | Measured Implementation in `render-staging/` | Notes |
|---|---|---|
| **Runtime & Web Server** | PHP 8.3 + Apache (`Dockerfile`, `staging.conf`), zero Composer/npm build pipeline | `AllowOverride None`, `.csv/.log/.json/.bak/.sql` denied via `<FilesMatch>` |
| **Corporate Landing (`/`)** | `public/index.html` (multi-tab SPA shell `#page-about`, `#page-services`, `#page-industries`, `#page-solutions`, `#page-privacy`, `#page-terms`) | Loads Tailwind CDN, Lucide CDN (`lucide@latest`), Google Fonts (`Manrope`, `JetBrains Mono`), GA4 placeholder `G-XXXXXXXXXX` |
| **NOX LegalDesk Hub (`/nox/`)** | `public/nox/index.php`, `public/nox/nox.css`, `public/nox/nox.js` | Built as Talk-to-Team & Capability Overview page (Live E-Stamp + Upcoming M2–M5 modules). No PDF workbench UI yet |
| **E-Stamp Public Preview (`/e-stamp/`)** | `public/e-stamp/index.php`, `header.php`, `feature.css`, `document-preview.{php,css,js}`, `public-estimate.js` | Client-side Page-1 stamp placement + SHA-256 preview (`0 bytes uploaded`) with `pdfjs-6.5.438` self-hosted in `public/e-stamp/vendor/` |
| **Customer Drafts & Auth (`/e-stamp/drafts/`)** | `public/e-stamp/drafts/index.php`, `drafts.js` | Supabase Auth SDK (`@supabase/supabase-js` CDN) + `customer_profiles` WhatsApp opt-in + `estamp_drafts` + `dde-documents` private bucket |
| **API Endpoints (`public/api/`)** | `health.php`, `inquiry.php`, `pricing_sandbox.php`, `telemetry.php`, `admin_api.php` | `pricing_sandbox.php` returns mock ₹125 estimate pending external client sandbox handover |
| **Supabase Schema** | 5 SQL migrations in `supabase/migrations/` | Core tables `customer_profiles`, `estamp_drafts`, `pricing_calculations`, `orders_transactions`, `payment_events`, `execution_jobs`, `audit_and_wa_queue`, private bucket `dde-documents` |

---

## 2. Empirical Viewport & Rendering Audit (Live Staging)

Headless Chromium checks across `1440×900`, `1280×720`, `768×1024`, `390×844`, and `360×800` measured **zero horizontal overflow** (`scrollWidth <= innerWidth`) across all four active routes (`/`, `/nox/`, `/e-stamp/`, `/e-stamp/drafts/`). Noticeable UX and structural findings:

1. **First-Viewport Crowding on Corporate Home (`/`):**
   - Computed header height: `81px` (`#mainHeader`), hero container height: `820px` (`.hero-molbio-container`, `82vh` max `880px`).
   - At `1440×900` and `1280×720`, `#nox-legaldesk-showcase` sits cleanly below the video hero, pushing DDE / E-Stamp discoverability entirely below the initial viewport.
2. **Floating Widget Overlap on Mobile (`390×844` on `/`):**
   - Fixed bottom-left WhatsApp icon (`z-50`) and bottom-right circular `NOX · Thrunox Systems` assistant pill overlap top content inside `#nox-legaldesk-showcase` when scrolling on narrow viewports (violates Master Prompt v2.0 Section 5B).
3. **Cold-Start 502 / Render Sleep Risk on Free Tier Staging:**
   - Initial baseline capture observed a brief Render free-tier wake-up splash (`502` -> ~10s boot), which must be accounted for in QA runbooks.
4. **H1 Sizing & Multi-Tab Header Polarity Divergence:**
   - `/` uses a light frosted header (`rgba(255,255,255,0.94)`); `/nox/` uses a sticky dark navy header (`#14212b`) with white logo pill + top announcement bar; `/e-stamp/` uses a light solid white header (`77px`).
   - `/e-stamp/` `h1` computes to `56px` at `1440px` (`clamp(2.1rem, 4.5vw, 3.5rem)`), slightly larger than the Master Prompt target ceiling (`40–48px` hero).
5. **External CDN Dependencies in Privacy-Critical Flows:**
   - `/` loads `cdn.tailwindcss.com`, `unpkg.com/lucide`, Google Fonts, and GA4 placeholder; `/e-stamp/drafts/` loads `@supabase/supabase-js` from CDN. Free NOX tools (`LD-01`–`LD-08`) have **not yet been built** and must ship strictly **self-hosted** with zero external CDN/telemetry/analytics scripts (`SEC-01`, `SEC-02`, Master Prompt Section 23).

---

## 3. Scope & Specification Conflicts (Staging vs Technical Plan vs Master Prompt v2.0)

| ID | Topic | Current Staging State | PDF Plan / Master Prompt v2.0 Requirement | Resolution Recommendation (Needs PO Confirm) |
|---|---|---|---|---|
| **CONF-01** | **Role of `/nox/`** | `/nox/` is a Sales/Consultation & Capability Overview hub (`Schedule Consultation` + `Live/Upcoming` cards) | Master Prompt §7E, §16, §17 & PDF Slide 3/12 define **NOX LegalDesk (`/nox`)** as the **Free Browser-Local PDF Utility Workspace** (`LD-01`–`LD-08`), while Paid DDE services sit separately/first on `/dde` | Preserve consultation capability or route cleanly, transform `/nox` into the **Free PDF Utility Suite + Shared `PDFWorkbench`**, and launch dedicated `/dde` product landing |
| **CONF-02** | **"AI" Mention on `/nox/`** | Staging previously had "AI" wording (scrubbed in `d048fee` except tile `"NOX Engine & AI"` still on `/nox/` & `/`) | Master Prompt §6 line 193 & §18 line 806 & PDF Slide 19 **explicitly forbid AI drafting, AI legal advice, or AI marketing claims** | **Must remove** `"AI"` / `"NOX Engine & AI"` text immediately in UI Phase 1 (`"Offline NOX Engine"` -> scoped P0 tool labels only) |
| **CONF-03** | **Google Sign-In Button** | `/e-stamp/drafts/` renders `"Continue with Google"` (`#google`) prominently above email auth (`Sign in` / `Create account` / `Forgot password`) | Master Prompt §8 line 415: *"Do not introduce Google login, Aadhaar login or mobile OTP authentication unless explicitly supported and approved."* (Note: an OAuth secret JSON exists in workspace parent dir) | **PO Decision Required:** Confirm whether Google OAuth is explicitly approved for staging/prod or remove `#google` button per Master Prompt §8 |
| **CONF-04** | **Internal "Milestone" & P1/P2 Terms** | User instructed (`2026-12-04`) to remove all `"Milestone"`, `"M1"`–`"M5"`, `"P1"`/`"P2"`, and `"Gated"` labels from public UI (`only include upcoming`); `/` and `/nox/` now follow this | Master Prompt §18 / PDF Slide 3 & 12 keep gated P1/P2 tools (`Watermark`, `Compress`, `Image to PDF`, `Compare`, `SHA-256`, `OCR`) hidden until approved; internal docs retain M1–M5 traceability | **Dual Rule:** Keep `Milestone`/`M1`–`M5`/`P1`/`P2`/`Gated` strictly inside `docs/` & admin trackers; public UI shows **Live** / **Available Now** and **Upcoming** cleanly, and hides unapproved P1/P2 tools from free utility grids |
| **CONF-05** | **Tagline & Legal Name Spelling** | `index.html`: **`Thrunox Systems LLP`** + **`"Notions in Motion. Results in Reality."`**; `/nox/` footer says `"Thrunox Systems Pvt. Ltd."`; PDF Slides 1/20 & `Nox Legal Desk UI.png` say `"Results in Realty."` | Master Prompt §6 line 195 requires fixing spelling discrepancies to the approved corporate spelling | Standardize **`Thrunox Systems LLP`** and **`"Notions in Motion. Results in Reality."`** across every route (fix `/nox/` footer) |
| **CONF-06** | **E-Stamp Modes Dropdown (`drafts/`)** | `/e-stamp/drafts/` `<select name="execution_mode">` includes `combined_preview` (`"E-Stamp + E-Sign (Upcoming Preview)"`) inside the E-Stamp draft editor | Master Prompt §7C & §20 forbid simulating unreleased execution paths or mixing Combined mode into E-Stamp before Stage A + Stage B orchestration exists | Label/disable unreleased Combined option cleanly in Drafts or move Combined to its own dedicated `/combined` Upcoming preview / Phase 3 route |
| **CONF-07** | **Hero vs Paid Services Visibility** | `/` leads with full-width `820px` industrial MSME video slider | Master Prompt §7B & §7I state DDE landing (`/dde`) must feature a **compact navy hero (`220–260px`)** + **4 equal Paid Service cards** + **Privacy Boundary** + **NOX tool grid** in initial viewport | Keep existing `/` corporate website hero for Thrunox corporate visitors OR create dedicated compact action-first **`/dde/`** landing page linked prominently from `/` (`Explore NOX LegalDesk / Digital Execution →`) |

---

## 4. Accessibility & Privacy Baseline Summary

- **Color Contrast:** `#14212b` on `#ffffff` / `#eef0f2` exceeds `14:1` (AAA); `#0d7a72` teal on `#ffffff` is `5.3:1` (AA); `#896022` `--thx-gold-deep` on `#ffffff` is `5.0:1` (AA). Care required never to render `#d4ac50` / `#eac47b` gold text directly on white backgrounds (`< 2.1:1`).
- **Focus & Keyboard:** `feature.css` applies `:focus-visible { outline: 3px solid #3c86c6; outline-offset: 3px }`; `/nox/` needs matching high-contrast visible focus rings across all interactive buttons and carousel controls.
- **Drafts Auth & Privacy:** Private storage bucket `dde-documents` exists with RLS policies (`20261204111000`); `/e-stamp/` and `/e-stamp/drafts/` compute SHA-256 locally in browser memory without transmitting PDF bytes before explicit user save/consent.
