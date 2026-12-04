# Thrunox DDE (`/dde/`) — Full Product Marketing & Motion Design Architecture

**Primary Landing Target:** `/dde/`  
**Connected Local Workspace:** `/nox/`  
**Corporate Brand Reference:** `/` (`THRUNOX SYSTEMS LLP` — *"Notions in Motion. Results in Reality."*, `DIPP291502`)

---

## 1. Complete 14-Section Page Architecture (Full Target Spec)

| Order | Section / Reusable Component | Visual Pilot (`Phase A — Build Now`) | Full Expansion (`Phase B — After Pilot Review`) |
|---|---|---|---|
| **1** | `ProductAnnouncementBar` | Included (approved factual announcement, zero trackers/fake offers) | Same |
| **2** | `PublicHeader` (`72px` desktop / `64px` mobile) | Included (Logo, `Thrunox DDE`, 4 nav links + `← Corporate`, `Sign In`, `Start Execution`) | Same |
| **3** | `AnimatedProductHero` + `DocumentJourneyAnimation` | Included (**Left:** `THE SMARTER DOCUMENT JOURNEY` / `From paperwork to progress.` / CTAs; **Right:** 8-stage ~10s animated sample journey + Play/Pause/Replay + offscreen pause + static reduced-motion final frame) | Same |
| **4** | `PaidServicesGrid` (`ServiceCard` × 4) | Included above initial desktop fold (`E-Stamp · Staging Preview`, `E-Sign · Upcoming`, `E-Stamp + E-Sign · Upcoming`, `Contract management · Upcoming`) | Same |
| **5** | `PrivacyBoundaryStrip` + `NOXP0Utilities` | Included (Privacy boundary copy + 8 approved P0 NOX tools with local filter & limit modal -> `/nox/`) | Add full Section 9 `PrivacyBoundaryVisual` 2-zone diagram |
| **6** | `InteractiveProductTour` | Included **1 Complete Interactive Demonstration** (`E-Stamp` 5-step guided UI tour with Prev/Next/Play/Pause/Replay & fictional `SAMPLE-001` data) + clear pilot placeholders for the other 4 journeys | Activate full multi-step UI demos for `E-Sign`, `Combined Execution`, `NOX LegalDesk`, and `Contract Management` |
| **7** | `ProductFeatureShowcase` (**Promotions A–D**) | Documented in architecture plan | Alternating editorial showcases: Connected Execution, NOX Local Ownership, Contract Control (`ContractLifecyclePreview`), Transaction Tracking (`WorkflowTimeline`) |
| **8** | `BeforeAfterComparison` | Documented in architecture plan | Visual manual-vs-Thrunox workflow comparison across organization, pagination, index, execution & CLM (zero fabricated % or money claims) |
| **9** | `AudienceUseCases` | Documented in architecture plan | Selectable audience cards: Advocates & Law Firms, Corporate Legal Teams, Startups & Businesses, Individuals |
| **10** | `PrivacyBoundaryVisual` | Documented in architecture plan | Dual-zone interactive visual (`Zone A Customer Device` vs `Zone B Authorized Paid Execution` bridged by unchecked consent) |
| **11** | `WhatsAppNotificationPreview` | Documented in architecture plan | Phone UI sample demo (`SAMPLE-001`: *"Your document execution is complete... View document and invoice securely"* + opt-in/fallback note) |
| **12** | `TrustSection` (`DIPP291502`) & `FAQSection` | `DIPP291502` Trust bar included in pilot | Add full non-intrusive `FAQSection` & expanded compliance reassurance |
| **13** | `ConversionCTA` & `PublicFooter` | Corporate footer included in pilot | Add closing `Make your next document digital.` CTA banner above footer |

---

## 2. Three-Level Motion System Specification

- **Level 1 (`150–220ms`, `--ease-standard: cubic-bezier(0.2, 0, 0, 1)`):** Button hover/press, dropdown menus, filter buttons, keyboard focus rings.
- **Level 2 (`300–600ms`):** Hero stage transitions (`transform` + `opacity`), `ProductTour` UI preview step transitions, status pill highlights.
- **Level 3 (Guided Demonstration):** Auto-stepping `~1.25s` per hero stage (`~10s` loop) and `~3.2s` per tour step when playing. **Strictly user-controllable** (`Play/Pause`, `Replay`, `Previous`, `Next`), pauses automatically via `IntersectionObserver` when scrolled offscreen (`<= 15%` visibility), never triggers layout shift (`min-height` stabilized), and renders the **final completed stage statically** under `@media (prefers-reduced-motion: reduce)`.

---

## 3. Sample Data & Strict Non-Misrepresentation Guardrails

1. Every visual demonstration uses **`SAMPLE-001`**, fictional sample parties (`Sample Lessor LLP` / `Demo Tenant Co.`), and **`SAMPLE ONLY — TESTING PREVIEW`** watermarks.
2. E-Stamp paid service card displays **`Staging Preview`** (not `"Live Issuance"`), reflecting `public-estimate.js` (`"This price is for testing only. No payment is collected or stamp issued."`).
3. Zero external analytics (`GA4`), ads, third-party CDN animation libraries, or demo network calls (`0` document bytes emitted).
