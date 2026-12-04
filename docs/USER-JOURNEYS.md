# End-to-End Customer User Journeys & Recovery Paths

Details critical happy paths, guest-to-paid handoffs, interruption recovery, and WhatsApp communication boundaries.

---

## Journey 1 — Direct Paid Document Stamping (`Guest -> Auth -> Sandbox -> Checkout -> Issue`)

1. **Discovery (`/dde` or `/`):** User views the compact 4-card Paid Services grid and clicks **`Start E-Stamp`** (`1 click`).
2. **Intended Destination Preserved (`/login?next=/e-stamp/drafts/`):** If unauthenticated, split-screen Sign In collects email/password (or opens Create Account tab cleanly without losing `?next=`).
3. **Guided Workflow (`WorkflowShell` Steps 1–4):**
   - **Step 1 (Document & Mode):** Optional local PDF selection (`40 MB / 300p` desktop, `15 MB / 100p` mobile); renders Page-1 illustrative stamp placement (`"SAMPLE ONLY — NOT VALID FOR EXECUTION"`) + SHA-256 fingerprint locally (`0 bytes uploaded`).
   - **Step 2 (Stamp & Party Metadata):** State, Article/Category, Consideration value (`INR`), First/Second party, Duty bearer. Conditional fields adjust dynamically by state/category.
   - **Step 3 (Backend Sandbox Estimate):** Clicks **`Calculate Estimate`** (`EstimateSummary` initially says `"Estimate unavailable — complete fields to calculate"`, never `₹0`). Calls server adapter `pricing_sandbox.php` returning itemized Duty + Provider Fee + Service Fee + Tax + Total + Quote Expiry. Editing any price-affecting input **immediately clears & invalidates** the prior quote.
   - **Step 4 (Explicit Consent & Checkout):** User inspects `ConsentDialog` disclosing **Service (`E-Stamp`)**, **Final File/Fingerprint**, **Transfer Recipient (`Thrunox E-Stamp Execution Service`)**, **Processing Purpose**, **Retention (`7-day temporary copy target`)**, and **Privacy Link**. Unchecked by default; checking enables **`Authorize & Pay`** -> opens PG Checkout (`PAYMENT_INITIATED`).
4. **Verification & Delivery (`/orders/:id`):** Client return shows `"We are verifying your payment. Do not pay again."` (`PAYMENT_PENDING`) while duplicate payment buttons remain locked until signed PG webhook updates PostgreSQL to `PAYMENT_VERIFIED -> ISSUING -> ISSUED`. Customer downloads certificate + GST tax invoice via expiring signed URL.

---

## Journey 2 — Free Browser-Local PDF Utility (`Zero Login / Zero Bytes Uploaded`)

1. **Entry (`/dde` -> `Explore Free PDF Tools` or `/nox/` -> tool card e.g. `Merge PDF`):** Launches `/nox/merge` immediately with **zero login gate** (`AT-01`).
2. **Local Selection:** Dropzone copy `"Choose PDF files or drag them here"` + button **`Select files`** displays exact caps (`Desktop: 40 MB / file, 100 MB total, 20 files, 300 pages` | `Mobile: 15 MB / file, 30 MB total, 10 files, 100 pages`). Encrypted, malformed, or over-limit PDFs reject locally with plain-English instructions.
3. **Client Web Worker Assembly:** User reorders files via drag handle OR keyboard Move Up / Move Down buttons, inspects page counts & total MB, or clicks **`Cancel`** (revokes Blob URLs & terminates Web Worker safely without corrupting originals).
4. **Local Export:** Output renders (`Download Free PDF` immediately works with zero registration, login, analytics event containing filename/hash, or server request). **If document already has digital signatures:** prominent non-blocking warning alerts user that modifying signed PDFs invalidates cryptographic signatures while preserving originals untouched.

---

## Journey 3 — Free NOX Assembly -> Paid Execution Conversion Bridge (`Consent + Session Recovery`)

1. **Assembled Local Document Ready (`PDFWorkbench` Bottom Bar):** After generating a clean compiled brief (`Download Free PDF` primary CTA beside `Proceed to Execution` secondary CTA), user clicks **`Proceed to Execution`** -> picks service (`E-Stamp`, `E-Sign`, `Combined`, or `CLM`).
2. **Authentication Interruption Guard (§8 line 419):**
   - **Preferred Path:** Open inline/same-tab Sign-In modal when possible so the `Blob` / `ArrayBuffer` stays alive in browser memory **without any reload**.
   - **Full Redirect Fallback Warning:** If a full-page auth navigation cannot preserve memory (`e.g. password reset`), warn clearly beforehand with a one-click **`Download Free PDF First`** button. Never promise silent persistence across redirects (`AT-01/SEC-05`). After login returns to the intended service, disclose clearly if memory was lost and prompt user cleanly to re-select their downloaded local PDF.
3. **Consent Gate:** Before any byte leaves the browser, user reviews final SHA-256 + file size + transfer disclosure (`ConsentDialog` unchecked by default) -> checks consent -> uploads exclusively over authenticated HTTPS into private bucket `dde-documents`.

---

## Journey 4 — Combined E-Stamp + E-Sign Partial Failure Recovery (`Stage A OK, Stage B Failed`)

1. Single guided form captures Stamp inputs + Signers + Order (`Sequential/Parallel`) + single combined quote -> one verified payment (`PAYMENT_VERIFIED`).
2. Backend executes **Stage A (E-Stamp)** (`idempotency_key: order_id:stamp`) -> `STAMP_ISSUED` -> binds verified stamped artifact SHA-256 directly server-side -> dispatches **Stage B (E-Sign)** (`order_id:sign`).
3. **Exception Scenario (`STAMP_ISSUED`, `SIGN_FAILED`):**
   - UI `ExecutionTimeline` displays **Stage A: Completed (Stamped artifact preserved)** in green + **Stage B: Needs Attention (Signing failed/expired)** in amber/red.
   - **Re-stamping action is strictly absent/locked** — user sees only safe backend-authorized **`Resume Signing Stage`** (which reuses the locked Stage A stamped artifact without double charging or duplicate stamping).

---

## Journey 5 — Account & WhatsApp Notification Governance (`Opt-In / Exceptions`)

1. **Explicit Opt-In:** Customer opts in separately inside Sign-Up OR `/settings` (`customer_profiles.whatsapp_opt_in = true`, validated E.164 `+91...`). Opt-in checkbox is **always unchecked by default** and never blocks free downloads or paid execution.
2. **Normal Journey:** Welcome template -> Consolidated completion alert `[Order ID, Status, Amount, Secure Portal Link]` (or Receipt first if execution takes longer).
3. **5 Exception Alerts & Outage Fallback:** Payment Unsuccessful / Payment Pending / Execution Unsuccessful / Refund Initiated / Refund Completed link strictly via opaque authenticated HTTPS portal URLs (`zero Aadhaar, OTP, bank details, or PDFs in chat`). If `₹500/mo` cap hits or Meta API errors, portal dashboard + email remain fully operational.
