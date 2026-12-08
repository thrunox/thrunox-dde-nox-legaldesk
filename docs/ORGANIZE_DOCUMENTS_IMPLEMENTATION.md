# NOX Organize Documents

The shared Page Organizer lives at `/nox/organize/`. The only route parameter is `mode`, with values `rearrange`, `extract`, `delete`, and `rotate`. Switching modes in the workspace does not navigate or reload the source.

## Status

| Organize Documents tool | Status | Evidence |
| --- | --- | --- |
| Merge PDF | DONE | Existing workspace generated downloadable PDFs in the regression suite. |
| Split PDF | DONE | Existing browser suite verified all six methods and real PDF output. |
| Rearrange | DONE | Single and group drag, keyboard-accessible movement controls, stable order, and actual ordered output. |
| Extract Pages | DONE | Combined output, separate outputs, ZIP, and preserved edited page order and rotation. |
| Delete Pages | DONE | Individual and bulk removal, restoration, and retained-page output. |
| Rotate Pages | DONE | Relative rotation for originally rotated pages and verified rotation in downloaded PDFs. |
| Physical Android Chrome and iPhone Safari | BLOCKED | Browser emulation was available. Physical devices were unavailable. |
| Hosted release | NOT DONE | Local implementation and evidence are ready for the existing staging release process. |

## Repository audit

NOX uses PHP route templates and native browser modules. Merge PDF already generated local PDFs, and Split PDF already provided worker-backed PDF.js rendering, safety inspection, verified output, and ZIP downloads. The existing Rearrange entry was a preview linked to the inspection workspace. Extract, Delete, and Rotate were marked upcoming in the mobile toolkit. Desktop listed Extract and Rotate as upcoming and lacked a Delete card. The desktop Organise category and the mobile Organize group now expose the original Merge and Split entries plus the four organizer routes.

Baseline unit tests, the Split browser suite, and the existing NOX demo and Merge regression passed before the organizer changes. The implementation uses the original Thrunox header, typography, palette, controls, and NOX workspace layout.

Reference patterns include Adobe's direct page moves, deletion and rotation, iLovePDF's thumbnail-based organization, and PDF24's document organization category with individual tool entry points. [Adobe Acrobat](https://www.adobe.com/in/acrobat/features/organize-pdf.html) · [iLovePDF](https://www.ilovepdf.com/organize-pdf) · [PDF24](https://tools.pdf24.org/en/all-tools)

## Architecture

- `public/nox/organize/model.js` holds stable page identity, original rotation, adjustments, deletion markers, selection helpers, 50-snapshot history, and canonical output plans. Snapshots share immutable page objects. They do not duplicate PDF buffers.
- `organizer.js` owns session state and tool switching, the live plan summary, shared previews, verification, and downloadable results. It revokes generated object URLs when editing resumes, on reset, or on page exit.
- `grid.js` renders organizer cards using the shared PDF thumbnail queue. Native pointer gestures are restricted to dedicated drag handles. Keyboard users can use arrow keys on those handles, individual movement buttons, or group movement controls.
- `worker.js` uses the existing vendored pdf-lib to apply the ordered page instructions. When all pages are retained in original order, it updates rotations on the original document structure in memory and saves a new file. Reordering and subsets use page copying. A second parse checks page counts, all five page boxes, and rotation. The UI also verifies page count, viewport geometry, and rotation with a separate PDF.js worker before publishing results.
- `public/nox/split-pdf/processing.js` and `view.js` expose the existing cancellable worker transport, source intake, PDF.js sessions, thumbnail queue, and preview dialog. The organizer uses the existing verified ZIP worker. The existing Split extraction algorithm remains separate because its canonical ranges preserve source order, whereas the organizer can output nonmonotonic sequences with explicit rotations.
- `index.php` and `organizer.css` provide the four entry screens and responsive layout. Toolkit changes are in `public/nox/workspace.php`, `workspace.js`, `desktop-home.php`, `nox.js`, and `public/dde/index.php`. The former Rearrange hash redirects to the organizer.
- No dependencies were added. The app reuses the bundled pdf-lib, PDF.js, and ZIP library. The browser tests live in `tests/organize-browser.cjs`, and pure model tests in `tests/organize-model.test.mjs`.

### Tool behavior

| Tool | Behavior |
| --- | --- |
| Rearrange | Drop one page or a selected group. Group pages retain their relative order. Move earlier, later, to first, to last, or to a specified final position. Reverse retained pages or restore their original relative order. |
| Extract Pages | Select by physical position or directly by thumbnail. Export the selected retained sequence as one PDF or individual PDFs and create a verified ZIP on demand. Extraction leaves the editing session intact. |
| Delete Pages | Delete one page, a range, or selected pages. The recovery area can restore individual pages or all deleted pages. A bulk removal of ten or more pages requires confirmation. The final retained page cannot be deleted. |
| Rotate Pages | Set quarter turns relative to the current orientation for selected, all retained, odd-position, or even-position pages. Restore selected target or all retained page rotations. The thumbnail and full-page preview use the same final rotation as the PDF worker. |

Deleted pages retain a place in the session's ordered list and preserve their rotation adjustments. Rearranging retained pages fills the retained positions without reviving deleted pages. Restoring a page brings it back at its saved position among those slots. New edits clear redo history. Output filenames, extraction options, and temporary selections are separate from document edit history.

## Security and resource behavior

The workspace uses the Split intake policy and a page-level Content Security Policy. Basic editing runs locally without login, remote AI, document upload, session replay, analytics, or persistent browser document storage. Browser tests monitor requests and check for GET-only asset traffic and accidental confidential filename or script output. Source files are read as immutable File objects. No write operation targets the source.

Protected or encrypted files, signatures or certification, signature fields, forms, annotations, attachments, and active content are subject to the shared safety checks. Detected signatures are not cryptographically verified. Source structures that may change, including bookmarks, labels, metadata, or accessibility structure, require acknowledgement before saving. The organizer does not intentionally edit the contents of a page. Removing pages is not a verified redaction method.

The source caps are 50 MB for desktop, 25 MB for mobile or coarse-pointer devices, and 300 pages. Output caps are 99 MB and 44 MB respectively. ZIP caps are 100 MB and 45 MB. Page thumbnails use a buffered observer and a two-task rendering queue. Offscreen canvases are released. Page cards remain available for keyboard navigation. Saving and ZIP creation can be cancelled, and partially verified outputs are never published.

## Verification and compatibility

Run `node --test tests/*.test.mjs` for unit tests. For browser checks, start the PHP application over local HTTP or staging HTTPS. Point `NOX_TEST_URL` at the origin and run the commands below. Browser tests use Playwright, Poppler `pdftotext`, synthetic identifiable PDF pages, and the vendored PDF parser. The existing Split and demo suites also use OpenSSL and Python ReportLab.

```sh
node tests/organize-browser.cjs
NOX_ORGANIZE_BROWSER=webkit node tests/organize-browser.cjs
node tests/split-pdf-browser.cjs
node tests/nox-demo-browser.cjs
```

Set `PLAYWRIGHT_MODULE` to a local Playwright or playwright-core install when needed. Set `NOX_CHROMIUM` to a browser executable to override Playwright's default. An optional `NOX_ORGANIZE_EVIDENCE` directory enables screenshots.

The regression fixture moves original page 10 first, deletes pages 2 and 4, rotates original pages 5 and 8, verifies the eight-page result by extracting actual text and reading page rotations and dimensions, then extracts pages 10, 5, and 8 with their edited rotations. Page 5 starts at 90 degrees and saves at 180 degrees. The tests also exercise recovery, cancellation and worker errors, ZIP entries, no upload, and the old Rearrange URL.

### Browser and visual evidence

The local PHP 8.3 test runs used Chromium Headless 159 and Playwright WebKit 27.2 on Linux. The subset and combined outputs were verified with Poppler and pdf-lib. Touch interactions and downloads ran in browser emulation at 320, 390 and 768 px. Chromium also dispatched a touch drag through the dedicated handle and verified the combined mobile output. Chromium also rearranged a two-page fixture containing an image-only scan and searchable Hindi text. Shared Split safety tests exercised real encrypted and cryptographically signed and certified fixtures in addition to the organizer's signature marker, form, and script fixtures.

- [Desktop organizer with reordered and rotated pages](organize-screenshots/desktop-organize.webp)
- [Mobile organizer with a rotated page and sticky action](organize-screenshots/mobile-organize.webp)

### Performance

These are individual local runs with synthetic, mostly text PDFs. Times include browser automation and do not predict performance on large scans or physical phones. Save timing ends after the verified result appears.

| Scenario | Source | Landing | First thumbnail | Save and verify |
| --- | ---: | ---: | ---: | ---: |
| Chromium, desktop 1440 × 990, combined edit | 4,437 bytes / 10 pages | 107 ms | 347 ms | 420 ms |
| WebKit, desktop 1440 × 990, combined edit | 4,437 bytes / 10 pages | 203 ms | 340 ms | 433 ms |
| Chromium, desktop 1440 × 900, rotate all | 117,375 bytes / 300 pages | — | 848 ms | 940 ms |

The 300-page run scrolled to page 280, verified offscreen canvas release, and checked every saved page's text and rotation. Peak device or worker memory was not measured. The test verifies bounded thumbnail rendering and cancelled-job cleanup.

## Deployment and future work

Deploy through the existing PHP/Apache Docker workflow. No database migration or dependency installation is required. Deploy the reviewed revision to staging and smoke-test the four links from Organize Documents, opening local PDFs as a guest, combined save, individual extraction and ZIP downloads, plus Merge and Split.

Future suggestions for orientation, blanks, duplicate pages, page interleaving, content selection, and annexures can generate proposed operations against stable page IDs. A future UI should require user review before adding suggestions to history. No AI or automated page deletion is included.

Physical Android Chrome and iPhone Safari devices were unavailable. Device memory can vary with PDF resource complexity and browser implementation even within configured limits.
