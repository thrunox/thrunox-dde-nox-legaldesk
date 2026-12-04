# Frontend Implementation Plan, Component Architecture & Wireframes

Covers the UI Phase 0 -> UI Phase 6 implementation sequence, shared component inventory, self-hosted privacy asset plan, and annotated wireframes for the **3 Visual Anchor Screens**.

---

## 1. Anchor Screen 1 — Public DDE & NOX Landing (`/dde/`, Linked from `/`)

### Desktop Layout (`1440×900` — Action-First First Viewport)

```
+---------------------------------------------------------------------------------------------------+
| [Logo: Thrunox Systems LLP] Thrunox DDE   Digital Execution v | NOX LegalDesk | Track Order | Help |
|                                                                        Sign In | [Start Execution] |  <- 72px Sticky Header
+---------------------------------------------------------------------------------------------------+
|  (Compact Navy Hero Band ~230px — Zero video / Zero fullscreen bloat)                              |
|  PREPARE. STAMP. SIGN. MANAGE.                              +-----------------------------------+ |
|  Your unified workspace for digital document execution      | [Doc] -> [E-Stamp] -> [E-Sign] -> | |
|  and privacy-first legal PDF preparation.                   | [Verified Complete PDF] (Light SVG)| |
|  [ Start Execution ]  [ Explore Free PDF Tools ]            +-----------------------------------+ |
+---------------------------------------------------------------------------------------------------+
|  DIGITAL DOCUMENT EXECUTION SERVICES (4 Equal Columns above or cleanly entering fold at 1440px)    |
|  +------------------+  +------------------+  +-------------------+  +---------------------------+ |
|  | [Icon] E-Stamp   |  | [Icon] E-Sign    |  | [Icon] Stamp+Sign |  | [Icon] Contract Mgmt      | |
|  | Live Staging     |  | Upcoming         |  | Upcoming          |  | Upcoming                  | |
|  | Review stamp duty|  | Prepare a PDF &  |  | Stamp & then sign |  | Organise contract records | |
|  | [ Start E-Stamp ]|  | [View Upcoming ->]| | [View Upcoming ->]|  | [Open Contracts / Upcoming| |
|  +------------------+  +------------------+  +-------------------+  +---------------------------+ |
+---------------------------------------------------------------------------------------------------+
|  [Shield] Free NOX tools process files on your device. Paid execution transfers only on consent.  | <- 56px Privacy Strip
+---------------------------------------------------------------------------------------------------+
|  NOX LegalDesk — Free PDF & Legal Tools      Badge: Free · On-device · No sign-in required        |
|  [ Search PDF tools (e.g., merge, index, annexure)... ]   [ Help & File Limits ]                  |
|  +-------------------+ +-------------------+ +-------------------+ +-------------------+          |
|  | Merge PDF         | | Split PDF         | | Rearrange Pages   | | Pagination        |          |
|  | -> Select files   | | -> Select files   | | -> Select files   | | -> Select files   |          |
|  +-------------------+ +-------------------+ +-------------------+ +-------------------+          |
|  +-------------------+ +-------------------+ +-------------------+ +-------------------+          |
|  | Legal Index       | | Annexures         | | Bookmarks         | | (Note: Regenerate |          |
|  | -> Select files   | | -> Select files   | | -> Select files   | |  Index in editor) |          |
|  +-------------------+ +-------------------+ +-------------------+ +-------------------+          |
+---------------------------------------------------------------------------------------------------+
|  How It Works (1. Prepare -> 2. Review & Authorize -> 3. Track & Download) | DPIIT DIPP291502     |
+---------------------------------------------------------------------------------------------------+
|  Corporate Footer: [Logo] Thrunox Systems LLP · Privacy · Terms · Brochure · contact@thrunox...   |
+---------------------------------------------------------------------------------------------------+
```

### Mobile Layout (`390×844` — Compact Stack, Zero Overlapping FABs)
- `64px` Top Bar: Compact Thrunox pill logo + `Start` button + `[Menu Drawer ≡]`.
- Short Hero (`~200px`): `"Prepare. Stamp. Sign. Manage."` + stacked primary CTA (`Start Execution`) & secondary CTA (`Free PDF Tools`).
- **Paid Services First:** `2×2` or clean single-column stack (`E-Stamp` Live, `E-Sign`, `Combined`, `Contract Management`) **immediately reachable** before free NOX tools.
- Privacy Boundary pill strip -> `"NOX LegalDesk — Free PDF & Legal Tools"` + Search bar -> Single-column/2-column compact P0 tool cards -> How it works -> Footer (**no fixed widgets overlapping buttons**).

---

## 2. Anchor Screen 2 — Authenticated Workspace Dashboard (`/dashboard` / `/e-stamp/drafts/` Evolution)

### Desktop Layout (`1440×900` — Left `240px` Navy Sidebar + `64px` Header)

```
+------------------------+--------------------------------------------------------------------------+
| [Logo] Thrunox Portal  | Overview  /  Workspace                                 [User] [Sign Out]| <- 64px Topbar
|                        +--------------------------------------------------------------------------+
| WORKSPACE              | Customer Overview                                      [+ New Execution] |
|  > Overview            |                                                                          |
|  - New Execution       | ! NEEDS YOUR ATTENTION (Rendered ONLY when real pending items exist)     |
|  - My Orders           | [ Order THX-00124 awaiting payment status confirmation -> Check Status ] |
|  - My Contracts (Soon) |                                                                          |
|  - Payments & Invoices | +---------------+  +---------------+  +---------------+  +-------------+ |
|                        | | Total Orders  |  | In Progress   |  | Completed     |  | Needs Action| |
| TOOLS                  | +---------------+  +---------------+  +---------------+  +-------------+ |
|  - NOX LegalDesk       |                                                                          |
|                        | QUICK LAUNCH: [ E-Stamp ] [ E-Sign ] [ Combined ] [ New Contract ]       |
| ACCOUNT                |                                                                          |
|  - Notifications       | RECENT TRANSACTIONS                                                      |
|  - Account Settings    | Order ID  | Service | Date       | Status         | Amount   | Action      |
|  - Help & Support      | ----------|---------|------------|----------------|----------|-------------|
|                        | THX-00125 | E-Stamp | 04 Dec 26  | Draft Saved    | Pending  | View Details|
+------------------------+--------------------------------------------------------------------------+
```
*(Empty account state shows informative onboarding CTA cards rather than synthetic zero metrics or fake chart widgets.)*

---

## 3. Anchor Screen 3 — NOX LegalDesk Shared `PDFWorkbench` (`/nox/rearrange`, `/nox/legal-index`, etc.)

### Desktop 3-Panel Shell (`1440×900` / `1280×720`)

```
+---------------------------------------------------------------------------------------------------+
| [Logo] NOX LegalDesk  |  Tool: Rearrange & Index  |  Desktop Cap: 40MB/100MB · 300p  | [Help & Privacy]| <- 56px Bar
+---------------------------------------------------------------------------------------------------+
| [+ Select files]  [<- Undo]  [Rotate R]  [Delete]  [Select Pages]  [Regenerate Index]  [Reset]     | <- 48px Toolbar
+--------------------+----------------------------------------------------------+-------------------+
| SOURCE & PAGES     |                   CENTER PDF CANVAS                      | TOOL SETTINGS     |
| (220px Fixed Col)  |                   (Flexible Aspect-Safe Canvas)          | (300px Right Col) |
|                    |                                                          |                   |
| [=] file_a.pdf 12p |       +------------------------------------------+       | Index Rules       |
| [=] file_b.pdf  8p |       |                                          |       | Start Page: [ 1 ] |
|                    |       |         [Rendered Crisp PDF Page]        |       | Pos: [Bottom Ctr] |
| Thumbnails (Lazy): |       |                                          |       | [ ] Add Divider   |
| [1] [2*] [3] [4]   |       +------------------------------------------+       |                   |
| (Drag or Move U/D) |   [< Prev]   Page 2 of 20   [Next >]   [- 100% + Fit]    | WARNING IF EDITED:|
|                    |                                                          | "Stale index —    |
|                    |                                                          |  Regenerate req." |
+--------------------+----------------------------------------------------------+-------------------+
| 20 Pages · 14.2 MB used of 100 MB  | Status: Ready locally (0 bytes uploaded)  | [Cancel] [Download Free PDF] [Proceed to Execution] | <- 64px Bottom Bar
+---------------------------------------------------------------------------------------------------+
```

### Mobile `PDFWorkbench` (`390×844`)
- Segmented Top Switcher: **`[ Pages ]`** | **`[ Preview ]`** | **`[ Settings ]`** (no cramped sidebars).
- Bottom non-overlapping Sticky Bar: Size/Page pill + **`Download Free PDF`** + subtle **`Proceed to Execution`** menu.
- Drag handles accompanied everywhere by accessible Move Up / Move Down / Remove action buttons (`44×44px`).

---

## 4. Reusable Component Library (`render-staging/public/shared/components/`)

Core UI primitives implementing loading, disabled, empty, error, and success states cleanly in zero-build Vanilla JS/CSS:
`BrandLogo`, `PublicHeader`, `PublicFooter`, `ServiceCard`, `PDFToolCard`, `TrustMessage`, `AppSidebar`, `WorkspaceHeader`, `WorkflowShell`, `WorkflowStepper`, `DocumentDropzone`, `PDFWorkbench`, `PageThumbnail`, `PageOrganizer`, `DocumentPreview`, `ToolSettingsPanel`, `SignerList`, `SignaturePlacementCanvas`, `EstimateSummary`, `PaymentStatus`, `ExecutionTimeline`, `OrderTable`, `ContractTable`, `ConsentDialog`, `NotificationPreferences`, `DownloadPanel`, `EmptyState`, `ErrorState`, `SkeletonLoader`, `ConfirmDialog`, `SupportPanel`.

---

## 5. Phased Implementation Plan (Aligned to Internal Milestones `M1–M5`)

| UI Phase | Linked Milestone | Concrete Scope & Deliverables | Pre-Gate Verification Required |
|---|---|---|---|
| **UI Phase 0** *(Active)* | Kickoff | Inspect repo + PDF plan + baseline staging; deliver `docs/*.md` + annotated wireframes + decision log | Product-owner written approval of Phase 0 direction (`CONF-01..CONF-07`) |
| **UI Phase 1** | **M1 Visual Pilot** | Launch unified `shared/tokens.css`, fix `/nox/` entity typo (`Thrunox Systems LLP`), scrub `"AI"` label (`CONF-02`), build `/dde/` compact action-first landing screen (desktop/mobile) with 4 Paid Service Cards + Privacy Strip + P0 NOX Catalog | Visual screenshot pack (`360/390/768/1280/1440px`), keyboard flow pass, zero P1/P2 leakage |
| **UI Phase 2** | **M1 Auth & E-Stamp** | Build split-screen Auth shell (`/login` / `/e-stamp/drafts/` evolution, show/hide password, resolve Google button gate), `AppSidebar` + `/dashboard`, wrap E-Stamp into 4–5 step `WorkflowShell` with `EstimateSummary` + `ConsentDialog` | E2E Auth + Sandbox quote invalidation + Consent guard + Supabase RLS test |
| **UI Phase 3** | **M2 E-Sign & Core NOX** | Implement E-Sign workflow (`SignerList`, `SignaturePlacementCanvas`, tracking states) + launch self-hosted NOX P0 tools (`LD-01 Merge`, `LD-02 Split`, `LD-03 Rearrange`) via Web Workers + `/orders/` register | `AT-01` **0-byte network capture** on Merge/Split/Rearrange, `AT-02` limit caps, Chrome/Firefox/Safari checks |
| **UI Phase 4** | **M3 Combined + Legal Prep** | Implement Combined E-Stamp + E-Sign single checkout & Stage A lock recovery + NOX P0 tools (`LD-04 Pagination`, `LD-05 Legal Index`, `LD-06 Annexures`) + WhatsApp normal notification prefs | `AT-03` exact pagination/index ranges, Stage A preservation test (no double stamp) |
| **UI Phase 5** | **M4 CLM + Bookmarks** | Implement Phase 1 CLM register & detail tabs (`Overview`, `Parties`, `Documents`, `Execution`, `Activity`), PoC-gated `LD-07 Bookmarks` & `LD-08 Regenerate Index`, plus WhatsApp 5 exception UI states | Clickable bookmark check, stale-output export block check, `WA Gate 08` states |
| **UI Phase 6** | **M5 Full QA & Handover** | Complete free-to-paid NOX -> DDE consent handoff (`Blob` preservation warning/flow), full Lighthouse/CWV audit, WCAG 2.2 AA 200% zoom pass, CSP verification, SBOM/licence register & staging handover pack | Full `AT-01..AT-08 + WA Gate 08` sign-off report separating visual vs integration vs production readiness |
