# Screen-State & Transaction Presentation Matrix

Defines data prerequisites, valid user actions, empty/loading/error handling, and verified Section 20A transaction state mappings across every application screen.

---

## 1. Per-Screen Operational State Matrix

| Route / Screen | User Intent | Required Data | Allowed Actions | Loading State | Empty State | Error / Edge States | Release Gate |
|---|---|---|---|---|---|---|---|
| **`/dde/`** *(Phase 1)* | Discover Paid DDE services & Free NOX tools | Static verified route catalog + tool config (`P0` only) | Navigate to Paid Card (`/e-stamp`, etc.), Filter NOX grid, Open Help modal | Instant static render (no blocking spinner) | Search `"no match"`: *"No tools match '[query]'"* + **`Reset search`** button | JS disabled notice if user opens tool links without script support | UI Phase 1 |
| **`/nox/` & Tool Workbench (`/nox/merge`, etc.)** | Edit/assemble PDF locally (`0 bytes uploaded`) | Local `File` (`<=40/15 MB`, valid `%PDF` magic bytes) | `Select files`, Reorder (drag + Alt/Arrow buttons), Rotate/Delete, Undo, `Cancel`, `Download Free PDF`, `Proceed to Execution` | Determinate progress bar (`Page X / Y`) + active `Cancel` button (zero fake shimmer delays) | `"Choose PDF files or drag them here"` + Desktop/Mobile cap table | Encrypted PDF, malformed file, over size/page limit, worker OOM crash (restores originals cleanly), stale output banner forcing regenerate | UI Phase 3–5 (`AT-01..04`) |
| **`/login`, `/signup`, `/forgot-password`** | Authenticate or recover account safely | Valid email, `>=8` char password; optional E.164 mobile on Sign Up | Sign In, Create Account, Toggle Password Visibility, Send Reset Email, Return to `?next=` | Button disabled + `"Signing in..."` | N/A | Wrong creds (`"Email or password didn't match"`), unconfirmed email guidance, expired reset token retry | UI Phase 2 |
| **`/dashboard`** | Inspect active tasks, orders & launch new execution | Authenticated Supabase session (`auth.uid()`) | Click `New Execution`, Filter Orders, Open `/orders/:id`, Launch tool | Compact 4-card & table **skeleton rows** (`animate-pulse` disabled under reduced motion) | Clean bordered card: *"No orders yet — start an E-Stamp workflow or assemble a document locally"* + CTA buttons | Session expired -> inline reconnect prompt retaining route; API failure -> non-blocking retry banner | UI Phase 2 |
| **`/e-stamp/` & `/e-stamp/drafts/`** | Preview placement, capture duty inputs, save draft & estimate | Session + State/Article/Category/Consideration/Parties + optional PDF | Save Draft, Refresh Sandbox Estimate, Toggle Consent, Authorize & Pay | `"Calculating via sandbox..."` disabling Quote & Checkout buttons | `"Estimate unavailable — complete required stamp fields and click Calculate"` (never `₹0`) | Invalid fields focus first error; sandbox unavailable retry button; expired quote lock; editing inputs invalidates quote & resets consent checkbox | Live Staging M1 -> Phase 2 `WorkflowShell` |
| **`/e-sign/`** *(Phase 3)* | Configure signers, signing order & issue eSign request | Validated PDF (size limits + signed-PDF warning), >=1 signer (name + email/phone) | Add/Remove/Reorder signers, Pick Sequential/Parallel, Place field, Estimate & Pay | PDF render skeleton + sandbox spinner | `"Add at least one signer to calculate signing fee"` | Signed-PDF modification warning, invalid signer contact, signer decline/expiry tracking badge | UI Phase 3 (`M2`) |
| **`/combined/`** *(Phase 4)* | Unified Stamp + Sign execution | Stamp inputs + PDF + Signers + Unified estimate | Stage A -> Bind -> Stage B launch; on Stage B fail -> **Resume Signing Only** | Dual-stage timeline spinner | Unified step prompt | `STAMP_ISSUED` locks re-stamping permanently on retries; clear Stage A Completed / Stage B Needs Attention split banner | UI Phase 4 (`M3`) |
| **`/contracts/` & `/contracts/:id`** | Track CLM records & trigger DDE execution | Owner RLS `clm_records` | Search/Filter lifecycle (`Draft/In Review/Pending Execution/Executed/Expired`), Edit metadata, Trigger E-Stamp/Sign/Combined | Table skeleton rows | `"No contract records created yet"` + `Create Contract` CTA | Duplicate action guard while `Pending Execution` active | UI Phase 5 (`M4`) |
| **`/orders/:id`** | Track PG verification, execution timeline & downloads | Order ref `THX-*`, `orders_transactions`, `payment_events`, `execution_jobs` | Manual rate-limited `Refresh Status`, Download Doc/Invoice, Contact Support | Status timeline skeleton | 404/Unauthorized -> *"Order not found or inaccessible with this account"* | Expired signed URL -> one-click **`Refresh Download Link`** (never promises permanent retention beyond 7-day target) | UI Phase 2–4 |

---

## 2. Authoritative Transaction Presentation Contract (Master Prompt §20A)

Never mark an order paid from a client return URL alone. All status UI renders from backend-verified database state with **Icon + Label + Semantic Color Badge + Last Updated Timestamp**:

| Backend Status | Customer-Facing Status Message | Visual Tone | Primary Authorized Action | Guardrail |
|---|---|---|---|---|
| `ESTIMATED` *(valid)* | `"Review the itemized estimate before paying."` | Gold Soft (`#896022`) | **`Confirm & Pay`** (requires checked Consent) | Quote expiry countdown only if backend supplies `expires_at` |
| `QUOTE_EXPIRED` | `"Your estimate needs to be refreshed before payment."` | Warning (`#946200`) | **`Refresh Estimate`** | Checkout button strictly disabled until re-quoted |
| `PAYMENT_INITIATED` / `PAYMENT_PENDING` | `"We are verifying your payment. Do not pay again until status is confirmed."` | Warning (`#946200`) | **`Check Status`** *(rate-limited)* | **Lock all duplicate pay / retry buttons** |
| `PAYMENT_VERIFIED` | `"Payment confirmed. Preparing your execution request."` | Success (`#16794c`) | **`View Order Timeline`** | Server webhook signature verified |
| `PAYMENT_FAILED` | `"Payment was not confirmed. If funds were debited, check status before retrying."` | Error (`#b42318`) | **`Check Status / Retry`** *(only if backend authorizes)* | Idempotent checkout key refreshed only when allowed |
| `EXECUTING` | `"Your request is being processed."` | Navy (`#14212b`) | **`Track Order`** | Poll cleanly at bounded backoff or explicit Refresh |
| `STAMP_ISSUED` + `SIGN_FAILED` | `"Stamping completed and preserved. Signing requires your attention."` | Warning (`#946200`) | **`Resume Signing`** *(if permitted)* / Support | **Stamp cannot be re-issued or re-charged** |
| `EXECUTION_FAILED` / `UNCERTAIN` | `"We are reconciling your execution status with the provider."` | Warning / Error | **`View Status / Contact Support`** | Prevent blind duplicate provider calls |
| `COMPLETED` | `"Your completed document is ready for download (temp copies retained up to 7 days)."` | Success (`#16794c`) | **`Download Available Files`** | Short-lived signed URL |
| `REFUND_INITIATED` | `"Your refund has been initiated."` | Neutral / Info | **`Track Refund`** | Linked to PG refund reference |
| `REFUND_COMPLETED` | `"Refund confirmed by the payment provider."` | Success (`#16794c`) | **`View Refund Details`** | — |
| `UNAVAILABLE` / Offline | `"We cannot confirm the latest status right now."` | Muted (`#475668`) | **`Refresh Status`** / Support link | **Never** convert uncertain status into `Failed` or `Completed` |
