# Scope & Requirement Traceability Matrix

Maps `Thrunox_DDE_NOX_LegalDesk_Technical_Implementation_Plan.pdf` (Slides 1–20) + `THRUNOX_UI_UX_MASTER_PROMPT_V2.md` -> Screen / Route -> Component -> Test Case -> Internal Milestone.  
*(Note: Milestone tags `M1`–`M5` and `P0`/`P1`/`P2` exist **strictly for internal tracking**; customer UI surfaces show only **Live / Active** vs **Upcoming** and conceal unapproved `P1`/`P2` items.)*

---

## 1. Workstream 1 — Paid Digital Document Execution (DDE)

| Plan Ref | Feature ID / Service | Public Label | Target Screen(s) | UI Component(s) | Acceptance Gate | Internal Milestone |
|---|---|---|---|---|---|---|
| PDF Slide 4, 5 | **E-Stamp Execution Workflow** | Live Staging / Available | `/dde` card -> `/e-stamp/` -> `/e-stamp/drafts/` | `ServiceCard`, `WorkflowShell`, `WorkflowStepper`, `DocumentPreview`, `EstimateSummary`, `ConsentDialog` | `AT-05/06/07`, Sandbox Adapter check | **M1** (Preview & Drafts Live; PG & Provider API pending) |
| PDF Slide 4, 6 | **E-Sign Workflow** (Upload / Signers / Mode / Tracking) | Upcoming | `/dde` card -> `/e-sign/` | `ServiceCard`, `DocumentDropzone`, `SignerList`, `SignaturePlacementCanvas`, `ExecutionTimeline` | `AT-07` + Signer callback tests | **M2** (UI Phase 3) |
| PDF Slide 4, 7 | **Combined E-Stamp + E-Sign** (`Stage A -> Bind -> Stage B`) | Upcoming | `/dde` card -> `/combined/` | `WorkflowShell`, `ExecutionTimeline` (split Stage A/B recovery guard) | `AT-07` partial failure (never double-stamp) | **M3** (UI Phase 4) |
| PDF Slide 4, 8 | **CLM Phase 1** (Register, Metadata, Dates, Execute Trigger) | Upcoming | `/dde` card -> `/contracts/`, `/contracts/:id` | `ContractTable`, `WorkflowShell`, detail tabs | `AT-07` RLS + status sync | **M4** (UI Phase 5) |
| PDF Slide 9 | **Pricing Sandbox Integration** | Pending Client Sandbox | `/e-stamp/`, `/e-sign/`, `/combined/` | `EstimateSummary` (`Calculate estimate` -> itemized duty + fees -> expiry lock) | Quote invalidation on edit, no hardcoded rules | **M1** (Adapter built; creds pending) |
| PDF Slide 10, 11 | **Verified Payments & Order Tracking** | Live Order Model (PG pending) | `/orders/`, `/orders/:id`, `/payments/` | `PaymentStatus` (Section 20A states), `OrderTable`, `DownloadPanel` (`7-day temp copy notice`) | Pending lock, webhook signature verify | **M1–M4** |

---

## 2. Workstream 2 — NOX LegalDesk (Browser-Local Free PDF Suite)

### 2A. Committed Core (`P0` — Show Publicly on `/nox`)

| Plan Ref | Feature ID | Tool Name | Target Route | Shared Component(s) | Acceptance Criteria | Internal Milestone |
|---|---|---|---|---|---|---|
| PDF Slide 12 | **LD-01** | Merge PDF | `/nox/merge` | `DocumentDropzone`, `PDFWorkbench` (focused order list) | `AT-01` (0 bytes sent), `AT-02` limits, Blob download | **M2** (UI Phase 3) |
| PDF Slide 12 | **LD-02** | Split PDF | `/nox/split` | `DocumentDropzone`, `PDFWorkbench`, range validator | `AT-01`, `AT-02`, invalid range error | **M2** (UI Phase 3) |
| PDF Slide 12 | **LD-03** | Rearrange Pages (Rotate / Delete / Undo / Lazy Thumbs) | `/nox/rearrange` | `PDFWorkbench` (3-panel), `PageOrganizer`, `PageThumbnail` | `AT-01`, `AT-03`, keyboard reorder + Undo | **M2** (UI Phase 3) |
| PDF Slide 12 | **LD-04** | Pagination | `/nox/pagination` | `PDFWorkbench`, `ToolSettingsPanel` | `AT-03` numbering post-order, stale-output guard | **M3** (UI Phase 4) |
| PDF Slide 12 | **LD-05** | Legal Index | `/nox/legal-index` | `PDFWorkbench`, editable index table | `AT-03` dynamic page ranges | **M3** (UI Phase 4) |
| PDF Slide 12 | **LD-06** | Annexures | `/nox/annexures` | `PDFWorkbench`, duplicate label warning | `AT-03` A/B/C & divider page generation | **M3** (UI Phase 4) |
| PDF Slide 12 | **LD-07** | Bookmarks *(Subject to PoC validation)* | `/nox/bookmarks` | `PDFWorkbench`, outline editor | `AT-03` clickable bookmarks verified in Chrome/PDF.js | **M4** (UI Phase 5) |
| PDF Slide 12 | **LD-08** | Regenerate Index | Contextual inside `PDFWorkbench` | Toolbar action + stale state banner | `AT-03` recomputes numbering & blocks stale export | **M4** (UI Phase 5) |
| PDF Slide 16 | **BRIDGE** | Explicit Consent Paid Handoff | Modal / Bridge -> Paid Workflow | `ConsentDialog` (unchecked box, recipient/retention disclosure) | `AT-05/06`: Free download requires no login; denied consent = 0 bytes | **M5** (UI Phase 6) |

### 2B. Gated Modules (`P1` / `P2` — **HIDDEN** from Public Grid Until PO Approval & Feasibility Pass)

| Plan Ref | Feature ID | Gated Scope | Gate Condition | Public Visibility Rule |
|---|---|---|---|---|
| PDF Slide 12 | **LD-09** Watermark *(P1)* | Text/position/opacity without forced branding | Written PO effort approval | **Hidden** from `/nox` & search results |
| PDF Slide 12 | **LD-10** Image to PDF *(P1)* | Local JPEG/PNG conversion | Written PO effort approval | **Hidden** |
| PDF Slide 12 | **LD-11** Basic Compression *(P1)* | Local size delta only (no guarantees) | Written PO effort approval | **Hidden** |
| PDF Slide 12 | **LD-12** Text PDF Compare *(P1)* | `jsdiff` 20 MB cap + scanned-page warning | Written PO effort approval | **Hidden** |
| PDF Slide 12 | **LD-14** SHA-256 Hash *(P1)* | Web Crypto checksum copy (already used inside E-Stamp preflight) | Written PO effort approval as standalone NOX tool | **Hidden** from free NOX utility grid |
| PDF Slide 12 | **LD-13** Local OCR / Searchable Export / Court Profiles *(P2)* | Client `Tesseract.js` `15 MB / 20p` cap | Accuracy, memory & advocate rule sign-off | **Hidden**; lazy-loaded WASM only if ever approved |

### 2C. Explicitly Out of Scope (Never Build or Mention Publicly)

- AI legal advice, LLM clause drafting, or `"AI Engine"` badges (`CONF-02` fix)
- Free cloud document vault or cloud history for NOX tools (`AT-01`, `SEC-01`)
- Paid external OCR APIs, BSP chatbot subscriptions, litigation case management, court e-filing integration, multi-user real-time doc editing, native mobile apps, or `"100% guarantee / court acceptance"` claims.

---

## 3. Workstream 3 — Meta WhatsApp Cloud API & Security Boundaries

| Plan Ref | Scope | Target Screens | Component(s) | Acceptance Criteria | Internal Milestone |
|---|---|---|---|---|---|
| PDF Slide 14, §22 | Two-Message Normal Flow (Welcome + Consolidated/Receipt) + **5 Critical Exceptions** | `/e-stamp/drafts/` & `/settings` / `/notifications` | `NotificationPreferences` (`customer_profiles.whatsapp_opt_in`), expiring authenticated `/orders/:id` deep links | `WA Gate 08`, opt-out immediately respected, zero Aadhaar/OTP/PDFs in chat, email/portal fallback on cap (`₹500/mo`) or outage | **M1** UI opt-in built; **M3–M5** Cloud API dispatch |
| PDF Slide 15, §23 | **SEC-01 to SEC-10** Compliance Controls | All routes | CSP, self-hosted PDF/WASM/fonts on NOX, encrypted/malformed PDF rejection, signed-PDF overwrite warning, 7-day temp paid retention notice | `AT-01` zero network capture, `AT-02` limit caps, `AT-04` multi-browser memory cleanup | **M1–M5** Continuous |
