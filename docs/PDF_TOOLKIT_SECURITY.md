# NOX LegalDesk PDF security

The static browser toolkit uses the existing PDF.js 6.5.438 renderer and page extractor and pdf-lib 1.17.1 page editor. The local preview uses canvases and no PDF scripting runtime or interactive annotation layer. The NOX agreement and simulated E-Stamp workflows are separate routes. Compress PDF remains upcoming.

The encrypted path loads qpdf 12.4.2 from the same origin using the pinned `@melandlabs/qpdf-wasm@0.1.0` package. The package archive was verified against the registry SHA-512 digest `fetJoo31Pw8k/HIy4NdGF2MaBMz+ux13Y6/ClwuzbAK0E50UCGh8Gfd5ogc9A5ImXVlqTeocvzD3gzYx5idObw==`. The browser glue adds an ES-module export and is 39,762 bytes. The WASM binary is 1,564,185 bytes. Licenses and notices are served alongside the files. The package and qpdf use Apache-2.0. Bundled zlib 1.2.12 and libjpeg-turbo carry their own licenses, as does the upstream ISC build wrapper. Plain PDFs skip WASM. Each encrypted credential attempt gets a disposable worker and virtual filesystem. Large documents can require several times their source size in browser memory during parsing and decryption. Existing size, page and time ceilings apply.

The third-party WASM supply chain and native parser remain security dependencies. Keep the pinned runtime and its bundled libraries under review. qpdf authenticates standard security-handler passwords and reports credential roles and permission bits. Public-key encryption and unsupported handlers are blocked. No cryptographic signature validity or statutory e-stamp authenticity is claimed. PDF signatures and certification indicators are inspected structurally. Toolkit commands that rewrite pages cannot preserve certification as an allowed incremental change. The read-only Inspect PDF path can view certified files. Supported encrypted writes require consent to create an unencrypted copy. For restricted files only authenticated owner credentials can authorize that result.

## Document handling

| Document | Toolkit behavior |
| --- | --- |
| Normal | Existing operations run without a confirmation dialog. |
| Digitally signed | Supported page operations require acknowledgement. The working copy removes signature fields and dictionaries. The original remains intact. Signature trust is outside the toolkit. |
| Certified or field-restricted | Inspect PDF supports read-only review. The toolkit blocks page rewrites when DocMDP or FieldMDP applies or when permission history is indeterminate. The existing tools have no certification-preserving form, annotation, or incremental-save operation. |
| Password-protected or encrypted | Standard-user and owner passwords are verified locally. Supported writes require express consent to download an unencrypted copy. |
| Editing-restricted | The engine evaluates the requested operation and all available restrictions. Creating an unencrypted copy of a restricted file requires owner credentials, even when the open password permits the page operation. |
| Scanned | Basic page operations preserve image resources. They require no OCR. Scan identification is advisory. |
| Potential e-stamp | The engine checks structural indicators and samples text from the first two and final pages. Users can declare a stamp manually. Both paths trigger the integrity warning before a write. |
| Invalid, damaged, or unsupported | An actionable error offers another-file recovery. Public-key encryption, uncertain revision chains, unsafe actions, and unsupported interactive content are blocked as applicable. |

A signature’s visual appearance may be removed with its widget. Inspect the original if that appearance matters. Typed stamps, raster stamps, and mixed scanned and searchable documents can be missed by advisory detection. The browser keeps verified working material in memory while an active source is selected so thumbnails, previews, and retries remain available. Password inputs are cleared after each attempt and the password worker is disposed. The read-only inspector disposes its viewers when closed. The split and organizer workspaces drop source references and revoke their generated URLs on clear or navigation.

## Files

- `public/nox/pdf-security/` contains the inspector, structure and permission policy, worker client, encrypted-file adapter, dialogs and status styles, privacy copy, pinned WASM runtime, and third-party notices.
- `public/nox/index.php`, `nox.js`, `workspace.php`, and `workspace.js` integrate Inspect PDF and Merge PDF.
- `public/nox/split-pdf/` and `public/nox/organize/` integrate the shared engine with the existing edit, preview, save, and cleanup paths. The structure inspection formerly in `split-pdf/safety.js` moved into the shared engine.
- `tests/pdf-security-browser.cjs` adds generated security fixtures, browser scenarios, output checks, and network evidence. `tests/split-pdf-browser.cjs` and `tests/organize-browser.cjs` were updated for the changed behaviors and error messages.

## Verification

The Chromium acceptance suite exercises the normal, signed, certified, field-restricted, password-protected, encrypted, editing-restricted, scanned, e-stamped, overlapping, unsupported encryption, and corrupted PDF cases. It exercises Inspect, Split, Merge, Rotate and Extract with protected fixtures. The existing organizer suite covers Rearrange and Delete, among other workflows. The original approval-signature fixture in the split suite is signed and independently verified with OpenSSL CMS. Generated outputs are checked with native qpdf and Poppler, including page counts, extracted text, rotation, and preserved scan dimensions.

Run the security suite against a PHP server using `NOX_TEST_URL`, `NOX_QPDF`, and `PLAYWRIGHT_MODULE` as needed. The acceptance suite uses Poppler's `pdfinfo`, `pdftotext`, and `pdfimages` for independent checks. Set `NOX_CHROMIUM` to use an installed Chromium-compatible browser. `NOX_BEFORE_URL` points at the original checkout for the before screenshots. `NOX_SECURITY_EVIDENCE` enables image and request-log capture.

The Dockerfile is the production build entry point. Local verification used PHP 8.5.13 and Chromium 156. The production Docker build requires a Docker runtime. Staging rollout remains pending.

Verified on 10 December 2026. All seven Chromium suites and three Node test suites passed. The final security, split, and organizer reruns passed. PHP lint passed for 32 files. The changed JavaScript files passed `node --check`, and `git diff --check` passed. The repository has no standalone type-check command. The acceptance capture contains 735 same-origin GET requests with no request bodies. The test checks the request URLs, request bodies, console, browser storage, and original fixture bytes for the synthetic markers.

Screenshots and the request capture are in the sibling `NOX PDF Security QA` folder. The production build command returned `docker: command not found`. Live Render staging returned HTTP 200 for `/nox/` and HTTP 404 for the new security stylesheet. The implementation is present in the local staging checkout.
