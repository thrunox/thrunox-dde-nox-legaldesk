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
<p><a class="cta secondary" href="/nox/demo/?mode=upload">Continue without signing in</a></p>
<p>Attach a sample PDF and try simulated E-Stamping in the demo.</p>
<?php if (!$ready): ?><p>Draft sign-in is awaiting staging configuration.</p>
<?php else: ?>
<div id="workspace" data-url="<?= htmlspecialchars(rtrim($url, '/'), ENT_QUOTES) ?>" data-key="<?= htmlspecialchars($key, ENT_QUOTES) ?>">
<div id="auth-gate" class="auth-split">
  <aside class="auth-split__left" aria-label="Security and privacy summary">
    <span class="privacy-pill" style="width:fit-content;margin-bottom:0;">Customer RLS Portal</span>
    <h2>Consent-first E-Stamp workspace</h2>
    <p>Sign in with your verified email or create an account to save stamp metadata, calculate server sandbox estimates, and track execution.</p>
    <ul class="auth-split__bullets">
      <li><span class="auth-split__check" aria-hidden="true">&#10003;</span><span>Free PDF inspection stays local on-device until you authorize paid submission.</span></li>
      <li><span class="auth-split__check" aria-hidden="true">&#10003;</span><span>Drafts and final artefacts stay isolated in encrypted private storage under your account.</span></li>
      <li><span class="auth-split__check" aria-hidden="true">&#10003;</span><span>Need free local PDF tools instead? Use NOX LegalDesk without creating an account.</span></li>
    </ul>
    <a class="cta secondary" href="/nox/" style="width:fit-content;font-size:.86rem;min-height:40px;padding:.55rem .95rem;">Open Free NOX Tools &rarr;</a>
  </aside>

  <div class="auth-split__right">
    <p id="auth-intro">Sign in or create an account to save your draft, complete stamping &amp; party details, and track execution.</p>
    <button type="button" class="secondary" id="google" style="width:100%">
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/>
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/>
        <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/>
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/>
      </svg>
      <span>Continue with Google</span>
    </button>
    <div class="divider">or use email</div>
    <div class="auth-tabs" role="tablist" aria-label="Email authentication mode">
      <button type="button" role="tab" id="tab-signin" class="auth-tab auth-tab--active" aria-selected="true">Sign in</button>
      <button type="button" role="tab" id="tab-signup" class="auth-tab" aria-selected="false">Create account</button>
    </div>
    <form id="login">
      <label>Email <span style="color:#b42318">(Required)</span><input name="email" type="email" autocomplete="username" required></label>
      <label>Password <span style="color:#b42318">(Required)</span>
        <div class="pw-field"><input name="password" type="password" autocomplete="current-password" required><button type="button" class="pw-toggle" data-toggle-pw aria-label="Show password">Show</button></div>
      </label>
      <div class="auth-aux"><button type="button" class="link-btn" id="show-recover">Forgot password?</button></div>
      <button type="submit">Sign in</button>
    </form>
    <form id="signup" hidden>
      <label>Full name <span style="color:#b42318">(Required)</span><input name="full_name" maxlength="120" autocomplete="name" placeholder="Your full name or firm name" required></label>
      <label>Email <span style="color:#b42318">(Required)</span><input name="email" type="email" autocomplete="email" required></label>
      <label>Password (min. 8 characters) <span style="color:#b42318">(Required)</span>
        <div class="pw-field"><input name="password" type="password" minlength="8" autocomplete="new-password" required><button type="button" class="pw-toggle" data-toggle-pw aria-label="Show password">Show</button></div>
      </label>
      <label>WhatsApp / mobile (optional, e.g. +9198XXXXXXXX)<input name="phone_e164" type="tel" maxlength="20" autocomplete="tel" placeholder="+91"></label>
      <label class="consent-check" style="margin-bottom:.85rem">
        <input name="whatsapp_opt_in" type="checkbox">
        <span>Send verified payment &amp; document completion alerts on WhatsApp (no Aadhaar, OTP, or PDFs in chat).</span>
      </label>
      <button type="submit">Create account</button>
    </form>
    <form id="recover" hidden>
      <p>Enter your registered email to receive a password reset link.</p>
      <label>Email <span style="color:#b42318">(Required)</span><input name="email" type="email" autocomplete="email" required></label>
      <button type="submit">Send reset link</button>
      <div class="auth-aux" style="margin-top:.65rem"><button type="button" class="link-btn" id="back-signin">← Back to Sign in</button></div>
    </form>
    <form id="reset-password" hidden>
      <p>Choose a new password for your Thrunox staging account.</p>
      <label>New password (min. 8 characters) <span style="color:#b42318">(Required)</span>
        <div class="pw-field"><input name="password" type="password" minlength="8" autocomplete="new-password" required><button type="button" class="pw-toggle" data-toggle-pw aria-label="Show password">Show</button></div>
      </label>
      <button type="submit">Update password</button>
    </form>
  </div>
</div>
<section id="editor" hidden>
  <div class="drafts-header">
    <div>
      <span class="sandbox-badge">Pricing Sandbox: Pending Client Handover</span>
    </div>
    <button id="logout" type="button" class="secondary">Sign out</button>
  </div>
  <details class="profile-card" id="profile-panel">
    <summary>
      <span>Account &amp; WhatsApp Preferences (<span id="profile-email">Signed-in customer</span>)</span>
      <span class="profile-card__badge profile-card__badge--off" id="wa-status-badge">WhatsApp Opt-Out</span>
    </summary>
    <form id="profile-form" class="profile-card__body">
      <div class="field-row">
        <label>Full name<input name="full_name" maxlength="120" placeholder="Full name or firm"></label>
        <label>WhatsApp mobile (E.164)<input name="phone_e164" type="tel" maxlength="20" placeholder="+9198XXXXXXXX"></label>
      </div>
      <label class="consent-check">
        <input name="whatsapp_opt_in" type="checkbox">
        <span>Opt in to verified transaction notifications on WhatsApp (no Aadhaar, OTP, bank details, or PDFs in chat).</span>
      </label>
      <div class="consent-actions">
        <button type="submit" class="secondary">Save profile preferences</button>
      </div>
    </form>
  </details>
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
