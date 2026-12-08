# NOX LegalDesk Split PDF

The guest workspace is available in the application at `/nox/split-pdf/`. It uses the existing Thrunox header, navy and gold tokens, Manrope typography, and NOX toolkit navigation.

## Phase 1 status

| Deliverable | Status | Verification |
| --- | --- | --- |
| Repository audit and integration | DONE | PHP route, toolkit and DDE links, legacy hash redirect, shared PDF.js engine, and Merge regression |
| Canonical plan and all six modes | DONE | Unit tests and browser downloads checked against printed source-page identifiers |
| Real thumbnails and previews | DONE | Source, planned-subset, and generated-PDF previews verified in Chromium |
| PDF and ZIP downloads | DONE | Individual files and ZIP contents checked byte-for-byte. Python ZIP validation checked archive integrity. |
| Document safeguards and privacy | DONE | Encryption, permission, signature, certification, form, annotation, link, attachment, document action, malformed file, and resource-limit tests |
| Desktop and mobile layouts | DONE | Chromium and Playwright WebKit passed at 320, 375, 390, 768, 1024, and 1440 px, including touch interactions |
| Physical iPhone Safari | BLOCKED | No physical iOS device was available in this environment. See browser verification below. |
| Hosted release | NOT DONE | This handoff contains the local implementation and test evidence. Hosted deployment requires access to the designated service. |
| Advanced deterministic splitting and Smart Legal Split | NOT DONE | Phase 2 and Phase 3 designs are documented below. |

## Existing architecture

NOX uses PHP pages and native JavaScript modules. Its mobile and desktop toolkit entries formerly opened an inspection preview for Split PDF. Merge PDF already calls `PDFDocumentProxy.extractPages` in the self-hosted PDF.js 6.5.438 module worker, then reopens the result to verify page count. The splitter uses that extraction API and the common renderer setup. The Merge workflow and its limits retain their existing behavior.

NOX local PDF tools are accessible without signing in. E-Stamp portal actions have a separate account and consent boundary. The dedicated Split page serves static application assets through PHP and does not load the corporate telemetry script, account scripts, or analytics. PDF generation remains in the browser.

The interaction study informed the single-file entry and visible plan. Smallpdf shows a direct pick-and-split flow, Adobe uses visual divider lines, Sejda emphasizes reversible cut points, iLovePDF offers editable custom and fixed ranges, and PDF24 exposes fixed-count and parity options. The workspace uses original NOX styling and controls. [Smallpdf](https://smallpdf.com/split-pdf) · [Adobe](https://www.adobe.com/in/acrobat/online/split-pdf.html) · [Sejda](https://www.sejda.com/en/split-pdf) · [iLovePDF](https://www.ilovepdf.com/split_pdf) · [PDF24](https://tools.pdf24.org/en/split-pdf)

## Implementation

- **Intake and review.** Select or drop one PDF. The workspace checks file size, PDF header and end marker, parsed document structures, and page geometry. It asks before replacing a document with edited settings and keeps the previous document when the replacement fails validation.
- **Canonical plan.** Visual boundaries, custom ranges, fixed count, selected-page extraction, every page, and odd/even choices produce one list of output filenames and zero-based page indices. The same plan drives the summary, planned-file preview, and PDF.js worker requests. Fixed groups keep their remainder. Overlap consent is explicit, and unique included source pages are counted separately from generated pages.
- **Page workspace.** Each card shows the physical page number and planned output group. Visual cuts support undo, redo, and reset. Extraction supports individual selection, all, none, invert, range, and odd/even shortcuts. Lightweight cards stay in the document for keyboard navigation. Canvas thumbnails are mounted near the viewport with a small buffer, a two-render queue, and cancellation or release when cards leave that buffer. Desktop uses a two-column workspace. Mobile has expandable settings, a two-column default page grid, full-screen preview, and a safe-area-aware sticky Split button.
- **Output.** PDF.js copies source pages in its module worker without converting them to images. Each file is reopened and checked for page count and page geometry before the results screen is shown. Integration tests check content and order independently with Poppler. Unicode filenames, safe paths, deterministic suffixes, sequential names, source-page names, and individual overrides are supported. Multiple verified outputs can be packaged in a separately cancellable ZIP worker. Preparation and download are two explicit actions so the download starts from a user gesture.
- **Lifecycle.** The workspace tracks empty, validating, ready, processing, success, error, and cancelled states. Cancellation terminates the job worker and retains the source and plan. The primary settings and file actions lock during processing. The source renderer is released during generation and reopened when returning to the workspace. Downloads use Blob URLs that are revoked when the results are discarded or the workspace is left.

### Files

| Path | Responsibility |
| --- | --- |
| `public/nox/split-pdf/index.php`, `split.css` | Public route, search metadata, UI, and page-scoped security policy |
| `public/nox/split-pdf/split.js`, `view.js` | Workspace state and DOM, modal previews, and viewport-bound thumbnail rendering |
| `public/nox/split-pdf/plan.js`, `limits.js` | Deterministic plan, names, summaries, validation, device caps, and public errors |
| `public/nox/split-pdf/processing.js` | Worker sessions, PDF intake, extraction, and per-output verification |
| `public/nox/split-pdf/worker.js`, `safety.js`, `archive.js` | Local worker dispatcher, structured legal-safety checks, and verified ZIP packaging |
| `public/nox/split-pdf/vendor/` | Pinned inspection and ZIP libraries with upstream licenses |
| `public/nox/pdf-local.js` | Shared PDF.js loading and explicit worker creation |
| `public/nox/workspace.php`, `workspace.js`, `desktop-home.php` | Toolkit entry points and compatibility with old Split links |
| `public/dde/index.php`, `public/shared/landing/bottom_sections.php`, `public/sitemap.xml` | Discovery links and canonical sitemap entry |
| `tests/split-plan.test.mjs`, `tests/split-pdf-browser.cjs` | Pure-plan, PDF-content, browser, resource, privacy, and Merge regression tests |

## Security, integrity, and dependencies

PDF.js and its worker, fonts, CMaps, decoders, and color profiles are served from the repository. Processing starts only after PDF selection. The original remains in a read-only browser File object. The page has no document upload, third-party scripts, analytics, AI client, persistent application storage, or session replay. Its Content Security Policy allows same-origin application scripts, workers, and asset requests, and blocks framing, form submission, plugins, and remote resource origins. PDF.js evaluation and XFA are disabled. Preview renders to canvas without an interactive annotation layer.

The structural parser checks dictionaries including compressed objects. PDF.js independently checks permissions, encryption, signatures, and scripts. The workspace blocks detected signed or certified PDFs, unsigned signature fields, encrypted or restricted PDFs, AcroForms, XFA, annotations, links, associated or embedded files, active document actions, and several structures that page extraction cannot reliably preserve. Errors are mapped to generic messages. The browser test records requests and checks for upload methods, bodies, filenames, and fixture contents. Parser checks do not provide cryptographic signature validation or a legal opinion on a generated copy.

Bookmark, tag, page-label, metadata, and similar document-level structures can change. Their detection presents a review acknowledgement before splitting. Copied page resources can include content beyond the visible crop or printed area. Redaction requires a separately verified sanitization process.

| Browser asset | Review |
| --- | --- |
| Existing PDF.js 6.5.438 | Apache-2.0. Reuses the repository’s matching distribution and licenses. [Mozilla release](https://github.com/mozilla/pdf.js/releases/tag/v6.5.438) |
| pdf-lib 1.17.1 | MIT. Uses the upstream browser bundle only in the inspection worker. SHA-256 `72c052d97b4d5d9fa6cdbdcb7ad709f03d4ddb1122390cb3afeba4d88651d969`. [Upstream project](https://github.com/Hopding/pdf-lib) |
| fflate 0.8.3 | MIT. Uses the upstream browser ESM bundle only in the ZIP worker. Includes the fix for the ZIP64 issue in earlier versions. SHA-256 `b7ca4450b19559a1d50eb381adcee94b82449674be4cd17789d9beba7e6122a1`. [Upstream project](https://github.com/101arrowz/fflate) · [Version advisory](https://github.com/advisories/GHSA-px8p-9vwx-vf98) |

A clean temporary manifest pinned to the two additions returned zero advisories in `npm audit --omit=dev` on 2026-12-08. That check covers the resolved npm package tree and known registry advisories. It does not establish that the bundled PDF parsing code is free of vulnerabilities.

### Initial limits

| Limit | Desktop | Mobile or primary coarse pointer |
| --- | ---: | ---: |
| Source files per workspace | 1 | 1 |
| Source bytes | 50 MB | 25 MB |
| Source pages and output file count | 300 each | 300 each |
| Total generated page placements | 600 | 600 |
| Total output bytes | 99 MB | 44 MB |
| ZIP bytes | 100 MB | 45 MB |

Limits are decimal and selected when opening the file. A page boundary exceeding 14,400 points after unit scaling or an embedded image over 32 megapixels is blocked. Inspection has a 25-second deadline, and split and archive jobs have a 180-second deadline. These are engineering limits, not guaranteed capacity for every device. ZIP uses STORE and verifies the central-directory entry names and sizes without inflating files again. Copied resources may multiply output bytes when many files share source content.

## Verification

Use Node 22+, Poppler `pdftotext`, OpenSSL, Python 3 with ReportLab, and Playwright. The Chromium Unicode test also requires a Devanagari font such as Noto Sans Devanagari. The browser suite generates its own fictional documents and temporary self-signed CMS fixtures. No customer documents are required.

```sh
node --test tests/split-plan.test.mjs tests/nox-demo-model.test.mjs

# Run the browser suite against a PHP 8.3 test server or the local container.
NOX_TEST_URL=http://127.0.0.1:8080 \
  NOX_SPLIT_EVIDENCE_DIR=/tmp/nox-split-evidence \
  node tests/split-pdf-browser.cjs

NOX_TEST_URL=http://127.0.0.1:8080 NOX_SPLIT_BROWSER=webkit \
  node tests/split-pdf-browser.cjs
```

Set `PLAYWRIGHT_MODULE` to the installed Playwright module path if it is outside the repository. `NOX_CHROMIUM` overrides the browser executable when required by a local test environment. Tests ran against a local PHP 8.3 runtime. The fixture tests check requested source identifiers and order, overlapping outputs after consent, a one-page document, rotated and mixed-size pages, page boxes, actual image resources, Unicode downloads, encryption and document-integrity safeguards, cancellation, retry, cleanup, safe ZIP entries, and the existing Merge path.

### Desktop and mobile screenshots

All documents shown are synthetic.

- [Desktop landing](split-pdf-screenshots/01-landing.webp)
- [Desktop workspace](split-pdf-screenshots/02-desktop-workspace.webp)
- [Desktop results](split-pdf-screenshots/03-desktop-results.webp)
- [Mobile settings](split-pdf-screenshots/04-mobile-settings.webp)
- [Mobile page grid](split-pdf-screenshots/05-mobile-workspace.webp)
- [Mobile results](split-pdf-screenshots/06-mobile-results.webp)

### Browser compatibility

Chromium 156 and Playwright WebKit 27.2 on Linux completed the browser suite, including downloads and touch interactions at the requested widths. The WebKit run used mobile emulation on narrow viewports. WebKit sometimes replaced spaces with underscores in the saved filename. Unicode names and ZIP entry names passed the checks. Physical iOS Safari download handling remains unverified.

The existing NOX browser regression passed in Chromium Headless Shell 159. Axe Core 4.11.1 reported zero violations on the tested desktop and mobile landing and ready workspace screens. Automated accessibility checks supplement the keyboard, modal, and touch interaction tests.

The workspace requires a secure context, native module workers, Promise.withResolvers, AbortSignal.any, IntersectionObserver, ResizeObserver, canvas, and the dialog element. The landing page presents a browser compatibility message when those capabilities are unavailable.

### Observed performance

Tests used local PHP 8.3 and headless Chromium 156, Intel Core i7-1165G7, 8 logical CPUs, and about 16.5 GB system RAM. These are individual local measurements. Download-and-verification timings also include test automation and any Poppler or ZIP checks listed.

| Scenario | Observed |
| --- | --- |
| Cold landing, including local fonts | 221 ms, 325,463 encoded bytes. No PDF libraries requested. |
| 12-page, 5,811-byte text fixture to first real thumbnail | 258 ms |
| 12-page visual split to three ready PDFs | 193 ms |
| Three-file ZIP creation, download, and test verification | 166 ms |
| 8.65 MB, 8-page image-heavy fixture to first thumbnail | 1,144 ms |
| 8-page image-heavy split to eight ready PDFs totaling 69.15 MB | 836 ms |
| Image-heavy ZIP generation and in-app verification, 69.15 MB | 313 ms |
| 300-page, 70,784-byte fixture to first thumbnail | 509 ms |
| Jump to page 280 and render its thumbnail | 933 ms |
| 300-page split into three PDFs, downloads, and text checks | 551 ms |

The image-heavy fixture reused one synthetic 1,600 × 1,800 RGB image on all eight pages. The Chromium DevTools main-isolate heap was about 11.4 MB before intake, 110.3 MB at the ready screen, 20.4 MB after split, and 21.3 MB after ZIP preparation. These readings exclude PDF worker memory, graphics allocations, and total browser memory. The same fixture hit the 44 MB output ceiling in the 390 px touch profile and published no partial results.

## Known limitations and future work

- The current tool rejects document features whose integrity is uncertain. It creates new PDF copies for supported sources. It performs no signature validation, accessibility recertification, redaction, guaranteed secure deletion from memory, or assessment of evidentiary status.
- Complex PDF internals may expand during parsing. Worker deadlines and size limits bound the tested cases. Peak device memory also depends on browser and document complexity.
- Browsers control where downloads go and can adapt suggested filenames. The ZIP holds the verified output names and requires a second click after preparation.
- Thumbnails virtualize the expensive canvas resources while keeping up to 300 lightweight page cards in the DOM for focus, page jumps, and discovery.
- Phase 2 can translate resolved bookmark destinations, headings, reviewed blank or separator pages, text matches, or batch selections into canonical plans. Target-size splitting must measure generated PDF bytes and report a single page that exceeds the requested size.
- Phase 3 should keep AI or OCR in a separate, consent-based workspace. Suggested title, page span, category, evidence, and uncertainty should be reviewable. Approved suggestions become canonical plans. The suggestion module should never write PDF files. There is no Smart Split interface in Phase 1.

## Deployment instructions

Build the existing Docker image from the repository root or use the established PHP 8.3 Apache deployment. No database migration, runtime package install, environment secret, or external PDF service is needed. Serve the JavaScript modules, PDF.js worker, and local font and decoder assets with their normal MIME types.

```sh
docker build -t thrunox-split-preview .
docker run --rm -p 8080:80 thrunox-split-preview
```

Once a staging release is authorized, deploy the reviewed revision to the designated staging service. Check `/nox/split-pdf/`, the old `/nox/#tool-split` link, `/nox/#tool-merge`, the response CSP, and a fictional PDF and ZIP download over HTTPS. The sitemap and canonical metadata target the company’s intended public origin, `https://thrunoxsystems.in`. Verify that the final public host serves this route before submitting the sitemap.
