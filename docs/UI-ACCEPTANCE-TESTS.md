# UI Acceptance Tests & Release Evidence Protocol

Governs sign-off across UI Phases 1–6 combining BRD `AT-01`–`AT-08`, WhatsApp `Gate 08`, WCAG 2.2 AA accessibility, privacy network proofs, and Core Web Vitals targets.

---

## 1. Functional, Privacy & Payment Verification Matrix

| Gate ID | Category | Test Procedure | Pass Condition |
|---|---|---|---|
| **AT-01** | **NOX Zero-Upload Privacy** | Run headless Chromium CDP Network Monitor across tool entry -> file select -> preview -> process (`Merge/Split/Index/etc.`) -> download -> cancel -> denied consent handoff | **Zero requests** containing document bytes, original filenames, extracted text, page counts, or hashes. Self-hosted assets only on NOX free routes (no third-party analytics/fonts telemetry) |
| **AT-02** | **Device Cap Enforcement & Recovery** | Feed `41 MB` / `301p` (desktop), `16 MB` / `101p` (mobile), password-encrypted PDF, zero-byte malformed file, and trigger mid-job `Cancel` | Pre-worker rejection with clear cap error; zero tab crash; cancelled job revokes Object URLs cleanly leaving original selection intact |
| **AT-03** | **PDF & Index Determinism** | Execute multi-file merge, range split, reorder + rotate, pagination offset `1`, index + annexure labels (`A, B`) & clickable bookmark generation on synthetic fixture | Exact page ordering, matching index page numbers, clickable outline tree; **editing page order marks index stale and disables export until `Regenerate Index` runs** |
| **AT-04** | **Cross-Browser Memory Hygiene** | Test Chrome, Edge, Firefox, Safari desktop + mobile viewport reflow across repeated edits and large permissible files | Clean UI layout, peak RAM stays bounded without crash, worker threads terminate on cleanup |
| **AT-05 / AT-06** | **Consent & Free-to-Paid Handoff** | (a) Download assembled NOX PDF unauthenticated. (b) Click `Proceed to Execution` -> verify consent starts unchecked -> deny consent -> confirm `0 bytes` uploaded. (c) Change file/service -> verify prior consent & quote reset. (d) Authorize & confirm SHA-256 bound upload | Free download needs zero login/marketing consent; denied consent sends `0` bytes; authorized transfer sends final file exclusively to `dde-documents` |
| **AT-07** | **Transactions & Partial Failure Safety** | Test stale quote edit lock, `PAYMENT_PENDING` reload double-click prevention, session expiration preserving `?next=`, signed-PDF warning on modification, and `STAMP_ISSUED + SIGN_FAILED` recovery | Pending state locks duplicate payment buttons; Combined retry never re-invokes E-Stamp Stage A; unavailable features never fabricate checkout success |
| **WA Gate 08** | **WhatsApp Governance** | Verify unauthenticated opt-in checkbox default, E.164 format check, opt-out toggle in `/settings`, 5 exception state displays, non-blocking fallback banner if WhatsApp API disabled | Opt-out persists cleanly in PostgreSQL `customer_profiles`; zero sensitive docs/Aadhaar/OTPs/bank numbers displayed for chat; email/portal status remains accessible |

---

## 2. Accessibility, Responsive & Performance Evidence Pack

Every Phase sign-off requires the following verified artifacts:

1. **Responsive Multi-Viewport Screenshot Pack (Real Browser Renders):**
   - `1440×900` (Wide Desktop)
   - `1280×720` (Standard Laptop — confirm Paid Services discoverable cleanly)
   - `768×1024` (Tablet Portrait)
   - `390×844` & `360×800` (Mobile — confirm `scrollWidth <= innerWidth`, >=`44px` touch targets, no fixed FAB overlap)
   - Explicit captures of **Loading**, **Empty**, **Validation Error**, and **Success** states.
2. **WCAG 2.2 AA Verification:**
   - Full keyboard-only completion (Tab / Shift+Tab / Enter / Space / Arrow Move buttons on page organizer).
   - Visible `3px` focus indicator contrast across light (`#ffffff`/`#eef0f2`) and dark (`#14212b`) bands.
   - `200%` browser zoom reflow check with zero truncated controls.
3. **Performance Baseline Targets (§27):**
   - Public `/` & `/dde/` **must never pre-load `pdf.js`, `pdf-lib`, or OCR binaries** before tool launch (`0 KB` heavy PDF code on landing initial payload).
   - Target field metrics (separately labelled from headless lab timings): `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`.

---

## 3. Release Readiness Separation Standard (§31A)

Every phase sign-off report **MUST** separate four distinct statuses honestly:
1. **Visual Completeness** *(Layout, tokens, states rendered cleanly across target breakpoints)*
2. **Functional Completeness** *(Local JS state, form validation, Web Worker mechanics, UI guards)*
3. **Integration Readiness** *(Real Pricing Sandbox URL, PG webhooks, E-Stamp/E-Sign providers, Meta WABA templates plugged in)*
4. **Production Release Readiness** *(Full E2E + Penetration/Security check + Legal PO written acceptance)*

*(A blocked backend integration — such as pending external Pricing Sandbox credentials — MUST be logged explicitly as **Blocked** rather than reported as a pass.)*
