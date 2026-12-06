# NOX hybrid document demo

The existing PHP/Apache application serves NOX at `/nox/`. The desktop hero and floating-screen explainer, mobile navigation and merge, and authenticated E-Stamp draft routes remain available. The baseline browser regression passed four mobile widths, the tablet breakpoint, and desktop at 1280×720 and 1440×900. PHP pages rendered using a local PHP 8.3 runtime. Docker and Podman are unavailable in this environment.

## Implementation plan

1. Add a NOX entry and a scoped browser-only workspace for templates, local PDF intake and shared review.
2. Use a versioned template, one editable document state, consistent PDF pagination and a deterministic assistant with explicit acceptance.
3. Freeze the selected PDF at review. Bind the simulated quote and order to that revision and stamp details. Exercise payment and issuance outcomes and distinct downloads.
4. Verify both entry paths, responsive layouts, PDF exports and the existing NOX routes. Keep sanitized evidence and record measured limitations.

## Routes and scope

- `/nox/` adds two demo entry actions beside the existing NOX journeys across desktop and mobile.
- `/nox/demo/` offers both starting paths. `?mode=create` opens templates and `?mode=upload` opens the PDF review panel.
- `/e-stamp/` and `/e-stamp/drafts/` keep their existing account and execution behaviour. The drafts sign-in page links to local demo upload. The demo has its own PHP page and does not make authenticated requests.

The Service Agreement is available. NDA, Rental, Employment, Vendor, and Partnership cards offer previews and display Upcoming. The only supported stamping demonstration is an unsigned Karnataka Service Agreement with INR consideration. All demo prices are fixed fictional values.

## Run and exercise

With PHP 8.3 or newer, run `php -S 127.0.0.1:8000 -t public` from the repository and open `http://127.0.0.1:8000/nox/`. The demo needs no credentials. For the automated signed-out regression check on the existing draft page, give the PHP server its regular Supabase public settings or local fixture values such as `SUPABASE_URL=https://fixture.supabase.co` and `SUPABASE_PUBLISHABLE_KEY=sb_publishable_localfixture`.

1. Select **Create a new document → Service Agreement → Create document**. Enter the details or select **Load sample agreement**.
2. In NOX Assistant, ask “Explain payment terms”. Change the amount, ask again, and confirm the new split. Ask “Add maintenance” and apply or dismiss the suggestion.
3. Check the document preview, zoom or open fullscreen, and use **Download draft**.
4. Choose **Review & stamp**, check eligibility, and select the purchaser and payer. Review the fictional quote.
5. Simulate a failed payment, then retry successfully. Simulate a delayed provider response, resume it, and download the agreement and the demo summary separately.
6. Return to document editing and change any field. Review again to see the new revision. Use **Reset demo** to clear the tab.
7. Repeat via **Upload an existing document** with the fictional sample file or a synthetic PDF.

## Architecture and extension points

- `model.js` owns the versioned template schema, validation, signed/unsupported eligibility, fictional quote, file fingerprint and simulated order reducer. A revision stores the exact reviewed PDF bytes, and quotes refer to that immutable object. Edits discard the old quote and order in the tab.
- `assistant.js` accepts the draft context and returns a reply plus typed actions. A future LLM can provide replies through the same interface. Replacement actions compare the proposed prior value before applying.
- `document.js` reuses the existing bundled PDF.js loader for local preview. The generated A4 canvas pages are used directly for PDF export, preserving visually consistent formatting and Unicode glyphs. Generated PDFs contain page images and have no searchable text layer. The editor includes an agreement text view for accessibility.
- `stamp.js` coordinates the mock flow, and `workspace.js` manages screen, editor, and draft state. Future payment and authorized issuance adapters should use authenticated server-side quotes, persistent idempotency, independently verified provider callbacks and explicit production consent.
- The demo has no database or browser storage. It treats imported data as a local PDF rendered to canvas, and displays authored and assistant text as text nodes. The page uses a same-origin Content Security Policy. Reset drops active draft, chat, revision and upload references and revokes download URLs. Refresh ends the demo session.
- The optional receipt PDF is outside this implementation. The demo summary is independent of the original or generated agreement.

## Checks

Run model tests with Node 22 or newer:

```sh
node --test tests/nox-demo-model.test.mjs
```

The browser suite uses Playwright and the local app. Install Playwright in a development environment, install Chromium, and run:

```sh
NOX_TEST_URL=http://127.0.0.1:8000 node tests/nox-demo-browser.cjs
```

Use `NOX_EVIDENCE_DIR` to save screenshots and PDFs. `PLAYWRIGHT_MODULE` and `NOX_CHROMIUM` can use an existing Playwright Core install and Chromium executable. Evidence inspection uses Poppler `pdfinfo`.

The source deployment target is the existing PHP 8.3 Apache Dockerfile. There is no frontend bundler. No deployment, live Auth changes, payment configuration or database migration was performed for this demo.

## Files

- NOX landing integration: `public/nox/index.php`, `public/nox/mobile.php`, `public/shared/landing/header_hero_services.php`, `public/nox/demo-entry.php`, and `public/nox/demo-entry.css`.
- Demo page and application: `public/nox/demo/index.php`, `workspace.css`, `workspace.js`, `dom.js`, `model.js`, `assistant.js`, `document.js`, and `stamp.js` in the demo directory.
- Verification: `tests/nox-demo-model.test.mjs` and `tests/nox-demo-browser.cjs`.

## Verified results

- Four Node model tests passed for required fields, payment calculations, assistant suggestions and stale edits, frozen quote data, and retry-safe issuance.
- Chromium passed full demo scenarios at 360, 390, 768, 1024, and 1440 px with no horizontal overflow. Tests exercised manually entered and sample agreements, fullscreen, assistant apply/dismiss, unsupported eligibility, payment fail/cancel/retry, provider fail/delay/retry, repeated downloads, revision invalidation, separate tabs, and reset.
- PDF intake passed for invalid and oversized files, local sample upload, remove and replace, and drag and drop. The upload and final download bytes were identical.
- The public demo returned the expected CSP. Observed browser traffic consisted of same-origin GET requests. The injection fixture stayed plain text and the existing protected drafts editor stayed hidden when signed out.
- Local PHP 8.3 templates and JavaScript syntax checks passed. The desktop hero image matched the pre-change baseline, and the existing explainer, inspector, mobile merge and 767/768 px transition passed their regression checks.
- Poppler reported a two-page A4 agreement and a one-page A4 demo summary. OCR confirmed the required legal-stamp disclaimer, unpaid government duty statement, and internal reference on the generated summary.
- Docker image build and hosted deployment were not run. Browser verification used local Chromium and a PHP 8.3 preview.
