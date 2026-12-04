# Feature Placement & Information Architecture

Defines visual priority, ordering, disclosure boundaries, and public naming across `/` (`index.html`), `/dde/`, `/nox/`, and the authenticated portal.

---

## 1. Visual & Functional Ordering Hierarchy

1. **Tier 1 Always Leads (Commercial Core — Paid DDE):**
   - On `/dde/` (and directly accessible from `/` above `#about-section`), all **four primary Paid DDE services** occupy **one equal-height 4-column desktop row** (`2×2` on tablet/compact mobile; no horizontal carousel hiding cards 3 and 4):
     1. **E-Stamp** — *"Review stamp duty and initiate digital stamping."* -> `Start E-Stamp`
     2. **E-Sign** — *"Prepare a PDF and request electronic signatures."* -> `Start E-Sign`
     3. **E-Stamp + E-Sign** — *"Stamp and then sign through one guided order."* -> `Stamp & sign`
     4. **Contract management** (supporting copy names **Contract Lifecycle Management / CLM**) — *"Organise contract records and initiate execution."* -> `Open contracts`
   - Honest Availability Rule (§7C, §31A): Unavailable services must display `Upcoming` with disabled/walkthrough request behavior — **never simulate live checkout or fabricate prices**.
2. **Mandatory Privacy Boundary Strip:**
   - Immediately separates Tier 1 (Paid Execution) from Tier 2 (NOX LegalDesk Free Tools):
   - Copy: *"Free NOX tools process files on your device. Paid execution transfers the selected document only after you authorize it."*
3. **Tier 2 Immediately Below (NOX LegalDesk — Zero-Friction Acquisition):**
   - Section title: **`NOX LegalDesk — Free PDF & Legal Tools`** paired beside a single section-level descriptor badge **`Free · On-device · No sign-in required`** (never duplicated redundantly inside all 8 cards).
   - Client-only instant filter bar matching tool names and legal synonyms (`merge`, `combine`, `split`, `extract`, `index`, `toc`, `annex`, `bookmark`, `page numbers`), with a clean Clear Filter reset and empty state. **Zero keystrokes or filenames transmitted.**
   - Grouped naturally under 3 subtle categories: **Organise documents** (`Merge PDF`, `Split PDF`, `Rearrange Pages`), **Legal document preparation** (`Pagination`, `Annexures`), **Index & navigation** (`Legal Index`, `Bookmarks`, contextual `Regenerate Index` inside workbench).

---

## 2. Strictly Excluded / Concealed Items (Public Surfaces)

| Rule / Constraint | Placed Here (Internal / Doc Only) | Strictly Excluded / Hidden Here (Public UI) |
|---|---|---|
| **Gated P1 & P2 Tools (§18)** | `docs/SCOPE-TRACEABILITY.md` & internal feature flags (`LD-09..LD-14`) | Never show `Watermark`, `Image to PDF`, `Basic Compression`, `Text Compare`, standalone `SHA-256`, `OCR`, or `Court Profiles` in `/nox` tool grid or search results until formally approved |
| **Internal Milestones & Tiers** | `docs/FRONTEND-IMPLEMENTATION-PLAN.md` & `docs/SCOPE-TRACEABILITY.md` (`M1..M5`, `P0..P2`, `Gated`) | Never display `"Milestone"`, `"M1"`–`"M5"`, `"P1"`/`"P2"`, or `"Gated"` anywhere on `/`, `/dde`, `/nox`, or `/e-stamp/drafts/`. Use **`Live`** / **`Live Staging`** and **`Upcoming`** only |
| **AI Marketing / Advice Claims** | Explicitly prohibited in PDF Slide 19 & Master Prompt §6/§18 | Never use `"AI"`, `"AI Engine"`, `"AI Drafting"`, or `"Legal Advice"` anywhere in UI/labels (`CONF-02` cleanup mandatory in Phase 1) |
| **Unapproved Third-Party Login** | Evaluated in Decision Log (`CONF-03`) | Do not surface Google Sign-In, Aadhaar login, or OTP login unless product owner confirms explicit approval |
| **Floating Overlays Blocking UI** | Desktop bottom-right offset when idle & hidden inside active workbench/forms | On mobile `<768px`, hide or tuck floating WhatsApp & assistant pills cleanly inside Support Drawer / Footer so they **never overlap** CTA buttons, inputs, or PDF controls (`home_390.png` fix) |

---

## 3. Navigation Consolidation Plan

| Viewport | Bar Height | Left Slot | Centre Slot | Right Slot |
|---|---|---|---|---|
| **Product / DDE Public Header (`>= 1024px`)** | `72px` (`var(--bg-surface)` + hairline border OR `--bg-navy` on DDE/NOX portal with white `.logo-pill` wrapping `/1000081988-removebg-preview.png`) | Brand mark + `Thrunox DDE` identity + discreet link back to parent site | `Digital Execution ▾`, `NOX LegalDesk`, `Track Order`, `Help & Support` | `Sign In` (text link -> Create Account lives cleanly inside Sign In screen) + **`Start Execution`** (primary `#eac47b` CTA) |
| **Product / DDE Mobile Header (`< 1024px`)** | `64px` | Brand mark (compact pill) | — | Primary `Start` button or compact Menu Drawer trigger (`44×44px`) |
| **Corporate Marketing Landing (`/`)** | `72–80px` sticky white glass `#mainHeader` | Corporate wordmark + `"Notions in Motion · Results in Reality"` | Corporate tabs (`About`, `Services`, `Industries`, `Innovation`) + quick link to `NOX / DDE` | `Inquiry`, `Contact Us`, `WhatsApp` |
