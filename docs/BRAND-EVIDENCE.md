# Brand & Source Evidence Ledger

This document records verified brand assets, measured CSS/DOM tokens extracted directly from `render-staging`, and governance decisions where staging assets differ from fallback tokens or draft design mockups.

---

## 1. Verified Identity & Legal Details

| Attribute | Primary Verified Source (`public/index.html` + Official PDFs) | Conflicting Source | Canonical Approved Value (Phase 1+ Standard) |
|---|---|---|---|
| **Legal Entity Name** | `THRUNOX SYSTEMS LLP` (`public/index.html:1171`, `public/privacy-policy.pdf`, `public/terms-and-conditions.pdf`, `thrunox-systems-dpiit-certificate.pdf`) | `/nox/index.php:369` (`"Thrunox Systems Pvt. Ltd."`) | **`Thrunox Systems LLP`** (Fix `/nox/` footer in UI Phase 1) |
| **Approved Tagline** | `Notions in Motion. Results in Reality.` (`public/index.html:6,719,2286`, corporate header lockup) | `Thrunox_DDE_NOX_LegalDesk_Technical_Implementation_Plan.pdf` (Slides 1, 20) & `Nox Legal Desk UI.png` spell `"Results in Realty."` | **`Notions in Motion. Results in Reality.`** |
| **DPIIT Recognition** | Certificate ID **`DIPP291502`** (`public/index.html:1182`, `public/thrunox-systems-dpiit-certificate.pdf`, `public/images/dpiit-startup-india@2x.png`) | None | Verified Startup India badge + official portal link + certificate PDF |
| **Contact & Channels** | `contact@thrunoxsystems.in`, WhatsApp `https://wa.me/919980182009` | — | Verified in `public/index.html` & `public/api/inquiry.php` |

---

## 2. Official Brand Logo & Visual Asset Inventory

All logo marks MUST reuse existing approved image files without stretching, recoloring, or inventing an unapproved composite NOX mark.

| Asset Path (`render-staging/public/...`) | Dimensions / Size | Current Usage | Contrast Constraint |
|---|---|---|---|
| `/1000081988-removebg-preview.png` | 83.4 KB PNG (transparent) | Corporate `#mainHeader`, `/e-stamp/header.php`, `/nox/` white `.nox-logo-pill` | Wordmark text **"Thrunox Systems" is dark/black**; MUST sit on `#ffffff` header OR inside a `#ffffff` crisp badge (`padding: 5px 10px`) when placed in a dark navy header/footer |
| `/logo.png` | 50.4 KB PNG | Favicon & standalone compact mark | Maintain aspect ratio (`object-fit: contain`) |
| `/images/dpiit-startup-india@2x.png` | 38.2 KB PNG | About section recognition block (`112×40px` max) | Only display alongside verified `DIPP291502` recognition copy |
| `/images/nox-full-brandmark.png` | 442 KB PNG | Existing assistant launcher assets | **Do not invent new NOX lockups** without PO sign-off (Master Prompt §5A) |
| `/images/nox-standalone-icon-56.png` | 5.9 KB PNG | Small floating widget icon | Ensure floating launchers do not occlude mobile primary controls |

---

## 3. Measured Existing Colour Tokens vs Design System Targets

### 3A. Extracted CSS Variables (`public/e-stamp/feature.css`)

| Variable | Measured Hex | RGB Computed | Role in Existing Staging UI |
|---|---|---|---|
| `--thx-bg` | `#eef0f2` | `rgb(238, 240, 242)` | Main light workspace canvas (`/e-stamp/`, `/e-stamp/drafts/`, `/nox/`, `/`) |
| `--thx-surface` | `#ffffff` | `rgb(255, 255, 255)` | Elevated form/card surfaces |
| `--thx-navy` | `#14212b` | `rgb(20, 33, 43)` | Primary headings, active step/tab highlight, navy bands |
| `--thx-ink` | `#192331` | `rgb(25, 35, 49)` | Primary body copy |
| `--thx-muted` | `#475668` | `rgb(71, 86, 104)` | Helper & secondary metadata copy (`7.1:1` vs white — passes WCAG AA) |
| `--thx-border` | `#d4d9de` | `rgb(212, 217, 222)` | Hairline borders on cards and inputs |
| `--thx-gold` | `#c89641` | `rgb(200, 150, 65)` | Brand top borders (`4px solid #bd934e` / `#c89641`) & subtle highlights |
| `--thx-gold-btn` | `#eac47b` | `rgb(234, 196, 123)` | Primary action buttons with dark ink `#221d16` (`11.6:1` contrast) |
| `--thx-gold-deep` | `#896022` | `rgb(137, 96, 34)` | Text links, eyebrows & accent labels on light backgrounds (`5.0:1` contrast vs `#fff`) |
| `--thx-gold-soft` | `#fcf5e8` | `rgb(252, 245, 232)` | Estimate card & completed stepper backgrounds |
| `--thx-teal` | `#0d7a72` | `rgb(13, 122, 114)` | Privacy-first indicators, browser-local badges & checkmarks (`5.3:1` vs `#fff`) |
| `--thx-teal-soft` | `#e8f5f3` | `rgb(232, 245, 243)` | Privacy pill backgrounds (`border: 1px solid #99d5ce`) |

### 3B. Measured Landing Accents (`public/index.html`)

| Token / Usage | Hex | Notes |
|---|---|---|
| Secondary navy surface | `#182331` | Used cleanly in corporate cards and `/nox/` header |
| Interactive focus outline (`feature.css`) | `#3c86c6` | `outline: 3px solid #3c86c6; outline-offset: 3px` |
| Inquiry CTA gradient (`.btn-inquiry`) | `#0d9488 -> #0284c7` | Corporate inquiry button; keep DDE/NOX CTAs focused on cohesive `#eac47b` Gold / `#14212b` Navy / `#0d7a72` Teal tokens |

### 3C. Provisional Fallback Decisions (Master Prompt §5)

Where `feature.css` lacks explicit semantic error, warning, and success surface tokens:
- **Success:** `#16794C` text / `#ECFDF5` bg / `#A7F3D0` border (**Fallback token — approved standard WCAG AA**)
- **Warning:** `#946200` text / `#FFFBEB` bg / `#FDE68A` border (**Fallback token**)
- **Error:** `#B42318` text / `#FEF2F2` bg / `#FECACA` border (aligns with existing `#991b1b` / `#fecaca` in `document-preview.css:8`)

---

## 4. Typography & Iconography Evidence

| Element | Verified Source | Measured Desktop Size | Notes |
|---|---|---|---|
| **Display & Headings** | Google Fonts `Manrope` (`400..800`) | `/` H1: `48px`; `/nox/` H1: `45.6px`; `/e-stamp/` H1: `56px` | Recommend capping `/e-stamp/` H1 at `40–48px` (`clamp(1.9rem, 3.4vw, 2.75rem)`) for §5 alignment |
| **Functional UI & Body** | `Manrope` (`400..700`, fallback `Inter, system-ui, sans-serif`) | `16px` (`line-height: 1.55`) | Use `font-variant-numeric: tabular-nums` for INR amounts, dates & page numbers |
| **Technical & Monospace** | Google Fonts `JetBrains Mono` (`500..800`) | `11.5–13px` (`0.72–0.8rem`) | Eyebrows, step indices, SHA-256 hashes, file size caps |
| **Font Self-Hosting Flag** | Currently loaded from `fonts.googleapis.com` | — | Under Master Prompt §23 & §27, **free NOX tool routes MUST self-host `.woff2` font files (or use system stack without external font requests)** to guarantee zero external network leakage during privacy audits (`AT-01`) |
| **PDF Engine Asset** | Self-hosted `public/e-stamp/vendor/pdfjs-6.5.438/` | Version `6.5.438` | Already local; add pinned local `pdf-lib` & `SortableJS` workers under `/nox/vendor/` in UI Phase 3 |
