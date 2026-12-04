<?php
$url = getenv('SUPABASE_URL') ?: '';
$key = getenv('SUPABASE_PUBLISHABLE_KEY') ?: '';
$ready = preg_match('~^https://[a-z0-9-]+\.supabase\.co/?$~D', $url) && str_starts_with($key, 'sb_publishable_');
?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>E-Stamp drafts | Thrunox</title>
<meta name="referrer" content="no-referrer"><link rel="stylesheet" href="../feature.css"><link rel="stylesheet" href="../document-preview.css">
</head><body><?php require dirname(__DIR__).'/header.php'; ?><main class="auth auth--wide">
<p><a href="../">← E-Stamp overview</a></p><div class="card"><p class="eyebrow">Digital document execution</p><h1>E-Stamp drafts</h1>
<?php if (!$ready): ?><p>Draft sign-in is awaiting staging configuration.</p>
<?php else: ?>
<div id="workspace" data-url="<?= htmlspecialchars(rtrim($url, '/'), ENT_QUOTES) ?>" data-key="<?= htmlspecialchars($key, ENT_QUOTES) ?>">
<form id="login"><p>Sign in to create a draft, complete stamping &amp; party details, or continue a saved request.</p>
<button type="button" class="secondary" id="google">Continue with Google</button><div class="divider">or use email</div>
<label>Email<input name="email" type="email" autocomplete="username" required></label>
<label>Password<input name="password" type="password" autocomplete="current-password" required></label>
<button>Sign in</button></form>
<section id="editor" hidden>
  <div class="drafts-header">
    <div>
      <span class="sandbox-badge">Pricing Sandbox: Pending Client Handover</span>
    </div>
    <button id="logout" type="button" class="secondary">Sign out</button>
  </div>
  <ol class="workflow-steps" aria-label="Draft execution steps">
    <li class="workflow-step workflow-step--done"><span class="workflow-step__num">Step 01</span><span class="workflow-step__label">Authenticated</span><span class="workflow-step__sub">Customer RLS session</span></li>
    <li class="workflow-step workflow-step--active"><span class="workflow-step__num">Step 02</span><span class="workflow-step__label">Stamp &amp; Party Info</span><span class="workflow-step__sub">Save draft metadata</span></li>
    <li class="workflow-step"><span class="workflow-step__num">Step 03</span><span class="workflow-step__label">Preview &amp; Estimate</span><span class="workflow-step__sub">Local PDF + SHA-256</span></li>
    <li class="workflow-step"><span class="workflow-step__num">Step 04</span><span class="workflow-step__label">Consent &amp; Checkout</span><span class="workflow-step__sub">Explicit authorization</span></li>
  </ol>
  <div class="drafts-grid">
    <div class="drafts-panel">
      <label>Choose a draft<select id="drafts"></select></label>
      <form id="save">
        <div class="form-section">
          <h2 class="form-section__title">1. Document &amp; Jurisdiction</h2>
          <label>Draft title<input name="title" maxlength="120" placeholder="e.g. Commercial Lease Agreement — Bengaluru" required></label>
          <div class="field-row">
            <label>Execution mode
              <select name="execution_mode">
                <option value="e_stamp">E-Stamp Only</option>
                <option value="combined_preview">E-Stamp + E-Sign (M3 Combined Preview)</option>
              </select>
            </label>
            <label>State / Jurisdiction
              <select name="state_code">
                <option value="KA">Karnataka</option>
                <option value="MH">Maharashtra</option>
                <option value="DL">Delhi</option>
                <option value="TN">Tamil Nadu</option>
                <option value="TS">Telangana</option>
                <option value="UP">Uttar Pradesh</option>
                <option value="GJ">Gujarat</option>
                <option value="OTHER">Other Indian State / UT</option>
              </select>
            </label>
          </div>
          <div class="field-row">
            <label>Document category / article
              <select name="document_category">
                <option value="agreement">General Agreement</option>
                <option value="lease">Lease / Rent Agreement</option>
                <option value="affidavit">Affidavit</option>
                <option value="poa">Power of Attorney</option>
                <option value="indemnity">Indemnity Bond</option>
                <option value="nda">NDA / Service Contract</option>
                <option value="other">Other Instrument</option>
              </select>
            </label>
            <label>Consideration value (₹, optional)
              <input name="consideration_inr" type="number" min="0" step="1" placeholder="0">
            </label>
          </div>
        </div>

        <div class="form-section">
          <h2 class="form-section__title">2. Party Details</h2>
          <div class="field-row">
            <label>First party name<input name="first_party" maxlength="120" placeholder="Party A legal name"></label>
            <label>Second party name<input name="second_party" maxlength="120" placeholder="Party B legal name"></label>
          </div>
          <label>Stamp duty paid by
            <select name="duty_paid_by">
              <option value="first_party">First Party</option>
              <option value="second_party">Second Party</option>
              <option value="shared">Shared / Mutually Agreed</option>
            </select>
          </label>
        </div>
        <div class="consent-actions">
          <button type="submit">Save draft</button>
        </div>
      </form>

      <div class="form-section">
        <h2 class="form-section__title">3. Estimate &amp; Explicit Execution Consent</h2>
        <p id="draft-review-help">Select a PDF on this device to review your document.</p>
        <div id="pricing" hidden>
          <button id="quote" type="button">Calculate test price</button>
          <p id="price" aria-live="polite"></p>
          <div id="estimate-breakdown" class="estimate-breakdown" hidden>
            <span class="sandbox-badge" id="sandbox-status-badge">Testing Placeholder · Sandbox Pending</span>
            <dl id="breakdown-list"></dl>
          </div>
          <div id="consent-box" class="consent-box" hidden>
            <ul class="consent-box__meta" id="consent-meta"></ul>
            <label class="consent-check">
              <input id="execution-consent" type="checkbox">
              <span>I authorize transfer of only the final reviewed PDF (when checkout is enabled) to Thrunox / authorised provider for paid execution under the 7-day temporary retention policy.</span>
            </label>
            <div class="consent-actions">
              <button id="proceed-execution" type="button" disabled>Authorize &amp; Continue to Payment</button>
            </div>
            <p id="handoff-status" aria-live="polite"></p>
          </div>
        </div>
      </div>
    </div>

    <aside class="drafts-preview-col" aria-label="Local document preview">
      <?php require dirname(__DIR__).'/document-preview.php'; ?>
      <div id="draft-doc-meta" class="doc-meta-pill" hidden></div>
    </aside>
  </div>
</section>
<p role="status" id="notice"></p></div><script src="drafts.js" defer></script><script type="module" src="../document-preview.js"></script>
<?php endif; ?></div></main></body></html>
