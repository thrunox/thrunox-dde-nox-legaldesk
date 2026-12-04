# Screen Inventory & Route Ownership

Adapts Master Prompt v2.0 (§29) cleanly onto `render-staging`'s PHP 8.3 / Apache stack while protecting working staging URLs (`/`, `/e-stamp/`, `/e-stamp/drafts/`, `/nox/`). Notice internal milestone codes stay strictly inside documentation.

---

## 1. Public & Guest-Local Routes (Zero Authentication Required)

| Route | Status | Owner | Purpose & Primary Content | Release Target |
|---|---|---|---|---|
| `/` | **Live (Corporate)** | Thrunox Systems LLP | Corporate landing (`public/index.html`) + `#nox-legaldesk-showcase` entry card linking cleanly to `/dde/`, `/nox/`, `/e-stamp/` | Existing (Aligned badges) |
| **`/dde/`** | **Implemented (Full Landing)** | Thrunox DDE Marketing & Entry | Announcement Bar, Sticky Header, Animated Split Hero (`From paperwork to progress.`), 4 Paid Service Cards above desktop fold, Privacy Strip, 5-Journey `InteractiveProductTour`, Promotions A–D, 8 NOX Utilities + Filter, Before/After Comparison, Audience Switcher, Privacy Architecture, Sample WhatsApp Alert, DIPP291502 Trust, FAQ & Conversion CTA | **Complete UI Landing** |
| **`/nox/`** | **Implemented (Connected Workspace)** | NOX LegalDesk Free Workspace | Free browser-local PDF utilities directory (`LD-01`–`LD-08`) + self-hosted `pdfjs-6.5.438` On-Device Preflight Workbench (`0 bytes uploaded`) + Privacy Guarantees | Live Connected Workspace |
| **`/support/`** | **Implemented** | Enterprise Support Desk | Dedicated consultation & inquiry form (`POST /api/inquiry.php`), prefilled topic support, WhatsApp Partner Desk & email links, local caps summary | Dedicated UI Route |
| **`/roadmap/`** | **Implemented** | Platform Release Status | Separate stakeholder release status overview across Active Staging, Local PDF Write Builders & Upcoming Production Integrations | Dedicated UI Route |
| `/nox/merge` | **Upcoming (Phase 3)** | `PDFWorkbench` (Focused Mode) | Merge multiple PDFs locally (`40/100 MB, 20 files, 300p` desktop; `15/30 MB, 10 files, 100p` mobile) | UI Phase 3 (`P0`) |
| `/nox/split` | **Upcoming (Phase 3)** | `PDFWorkbench` (Focused Mode) | Split by explicit page range or thumbnail selection locally | UI Phase 3 (`P0`) |
| `/nox/rearrange` | **Upcoming (Phase 3)** | `PDFWorkbench` (3-Panel) | Drag-and-drop & keyboard page reorder, rotate, delete, Undo | UI Phase 3 (`P0`) |
| `/nox/pagination` | **Upcoming (Phase 4)** | `PDFWorkbench` | Page numbering rules, start offset, placement & index skip | UI Phase 4 (`P0`) |
| `/nox/legal-index` | **Upcoming (Phase 4)** | `PDFWorkbench` | Editable section titles, dynamic ranges, tabular index generation | UI Phase 4 (`P0`) |
| `/nox/annexures` | **Upcoming (Phase 4)** | `PDFWorkbench` | Alphabetical/numeric annexure labels, divider sheets, duplicate checks | UI Phase 4 (`P0`) |
| `/nox/bookmarks` | **Upcoming (Phase 5)** | `PDFWorkbench` | Clickable outline bookmark editor & tree preview (subject to PoC) | UI Phase 5 (`P0`) |

*(Contextual action **Regenerate Index** [`LD-08`] lives inside the `PDFWorkbench` top/right toolbar cleanly, per §29 line 1160 — not a standalone URL.)*

---

## 2. Authentication & Session Routes

| Route | Status | Purpose & Auth Scope | Target |
|---|---|---|---|
| `/login` (and `/e-stamp/drafts/` unauthenticated gate) | **Refactored Split Auth (Phase 2)** | Split-screen desktop auth shell (Left: Thrunox brand mark, privacy reassurance, compact workflow illustration; Right: Sign In / Create Account tabs with password show/hide). Preserves `?next=` intended destination | UI Phase 2 |
| `/signup` | **Active via Tab -> Phase 2 Route** | Email registration + full name + optional E.164 WhatsApp opt-in consent (separate from service terms) | Live in `drafts/`, Phase 2 polish |
| `/forgot-password` | **Active via Modal/View -> Phase 2** | Supabase `resetPasswordForEmail()` with clean inline confirmation & spam-safe rate note | Live in `drafts/`, Phase 2 polish |
| `/reset-password` | **Active via Supabase Callback -> Phase 2** | Password update handler when user clicks email recovery token (`recovery` event) | Live in `drafts/`, Phase 2 polish |

---

## 3. Authenticated Workspace & Paid Execution Routes (RLS Protected)

| Route | Status | Key Capabilities | Target |
|---|---|---|---|
| `/dashboard` | **Planned (Phase 2)** | `AppSidebar` (`240px`) + `WorkspaceHeader` (`64px`) + "Needs your attention" real action items, 4 compact real summary counters (omitting unavailable metrics), Quick Launch row (`E-Stamp`, `E-Sign`, `Combined`, `New Contract`), Recent Orders table (`THX-*`), Pending Actions / Expiries / Receipts / Downloads | **UI Phase 2 Anchor Screen** |
| `/e-stamp/` & `/e-stamp/drafts/` | **Live Staging Preview** | Local Page-1 PDF preview + SHA-256 + Draft Save (`dde-documents` private RLS) + Sandbox Duty Estimate + Unchecked Consent Gate. Phase 2 wraps into reusable 4–5 step `WorkflowShell` | Live M1 base -> UI Phase 2 polish |
| `/e-sign/` | **Upcoming (Phase 3)** | `WorkflowShell` + SignerList (`sequential/parallel`, mode, `SignerPlacementCanvas`), quote, checkout & signer status (`Invited/Viewed/Signed/Expired/Declined`) | UI Phase 3 |
| `/combined/` | **Upcoming (Phase 4)** | Single guided form -> Unified itemized estimate -> Single checkout -> Stage-locked `ExecutionTimeline` (`Payment Verify -> E-Stamp -> Bind -> E-Sign -> Complete`) preventing duplicate stamping | UI Phase 4 |
| `/contracts/` & `/contracts/:id` | **Upcoming (Phase 5)** | CLM Phase 1 searchable contract register (`Draft`, `In Review`, `Pending Execution`, `Executed`, `Expired`), contract tabs (`Overview`, `Parties & Details`, `Documents`, `Execution`, `Activity`), direct execution triggers | UI Phase 5 |
| `/orders/` & `/orders/:id` | **Upcoming (Phase 2/3)** | Filterable `OrderTable` (`THX-*`), itemized fee/duty ledger, Section 20A verified state timeline, expiring signed download URLs (`7-day temp copy notice`), retry-safe pending locks | UI Phase 2/3 |
| `/payments/` | **Upcoming (Phase 3)** | Verified payment history, GST invoice downloads & refund status tracking (`Refund Initiated` / `Refund Completed`) | UI Phase 3 |
| `/notifications/` & `/settings/` | **Upcoming (Phase 2/5)** | Account details, explicit WhatsApp Opt-In / Opt-Out controls, E.164 phone validation, notification event log & fallback notice | UI Phase 2/5 |

---

## 4. Recipient External Signing Flow (Provider / Non-Account Access)

- **Signer Invite Landing (`/sign/session/:token` or external provider link):** Displays sender details, document SHA-256 fingerprint, signer status, and provider-authorized signing redirect cleanly without exposing other customer orders or account settings.
