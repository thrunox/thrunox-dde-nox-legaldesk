'use strict';
const el = id => document.getElementById(id);
const {url, key} = el('workspace').dataset;
let token = '';
let currentUser = null;
let draftId;
let reviewedDocument = null;
let saved = [];
let extendedColumnsSupported = true;
let recoveryToken = '';

const EXTENDED_SELECT = 'id,title,revision,estimate,state_code,document_category,first_party,second_party,duty_paid_by,consideration_minor,execution_mode';
const CORE_SELECT = 'id,title,revision,estimate';

function showAuthMode(mode) {
  const isSignIn = mode === 'signin';
  const isSignUp = mode === 'signup';
  const isRecover = mode === 'recover';
  const isReset = mode === 'reset';
  el('login').hidden = !isSignIn;
  if (el('signup')) el('signup').hidden = !isSignUp;
  if (el('recover')) el('recover').hidden = !isRecover;
  if (el('reset-password')) el('reset-password').hidden = !isReset;
  if (el('tab-signin')) {
    el('tab-signin').classList.toggle('auth-tab--active', isSignIn);
    el('tab-signin').setAttribute('aria-selected', String(isSignIn));
  }
  if (el('tab-signup')) {
    el('tab-signup').classList.toggle('auth-tab--active', isSignUp);
    el('tab-signup').setAttribute('aria-selected', String(isSignUp));
  }
}

function resetSession() {
  reviewedDocument = null;
  window.clearDocumentPreview?.();
  token = '';
  currentUser = null;
  saved = [];
  el('save').reset();
  if (el('profile-form')) el('profile-form').reset();
  el('drafts').replaceChildren();
  el('editor').hidden = true;
  if (el('auth-gate')) el('auth-gate').hidden = false;
  showAuthMode('signin');
  if (el('execution-consent')) el('execution-consent').checked = false;
  if (el('handoff-status')) el('handoff-status').textContent = '';
}

async function request(path, method = 'GET', data, extraHeaders = {}) {
  const headers = {apikey: key, 'Content-Type': 'application/json', ...extraHeaders};
  if (token && !headers.Authorization) headers.Authorization = 'Bearer ' + token;
  const response = await fetch(url + path, {method, headers, body: data !== undefined ? JSON.stringify(data) : undefined});
  if (response.status === 401 && token) {
    resetSession();
    throw new Error('Session expired. Sign in again.');
  }
  return response;
}

function normalizePhone(raw) {
  const cleaned = String(raw || '').trim().replace(/[\s()-]/g, '');
  if (!cleaned) return null;
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) return cleaned;
  if (/^[6-9]\d{9}$/.test(cleaned)) return '+91' + cleaned;
  throw new Error('Enter a valid WhatsApp mobile number (e.g. +9198XXXXXXXX).');
}

function updateProfileBadge(optIn) {
  const badge = el('wa-status-badge');
  if (!badge) return;
  badge.textContent = optIn ? 'WhatsApp Opted In' : 'WhatsApp Opt-Out';
  badge.classList.toggle('profile-card__badge--off', !optIn);
}

async function loadCustomerProfile() {
  if (!el('profile-form')) return;
  const userRes = await request('/auth/v1/user');
  if (!userRes.ok) return;
  currentUser = await userRes.json();
  if (el('profile-email')) el('profile-email').textContent = currentUser.email || 'Signed-in customer';

  const profRes = await request('/rest/v1/customer_profiles?user_id=eq.' + encodeURIComponent(currentUser.id) + '&select=user_id,full_name,phone_e164,whatsapp_opt_in');
  if (!profRes.ok) return;
  const rows = await profRes.json();
  const profile = rows[0];
  const meta = currentUser.user_metadata || {};
  const form = el('profile-form').elements;
  if (profile) {
    form.full_name.value = profile.full_name || meta.full_name || '';
    form.phone_e164.value = profile.phone_e164 || '';
    form.whatsapp_opt_in.checked = !!profile.whatsapp_opt_in;
    updateProfileBadge(!!profile.whatsapp_opt_in);
  } else {
    form.full_name.value = meta.full_name || meta.name || '';
    form.phone_e164.value = meta.phone_e164 || '';
    form.whatsapp_opt_in.checked = !!meta.whatsapp_opt_in;
    updateProfileBadge(!!meta.whatsapp_opt_in);
    if (form.full_name.value || form.phone_e164.value || form.whatsapp_opt_in.checked) {
      await saveCustomerProfile({
        full_name: form.full_name.value.trim(),
        phone_e164: form.phone_e164.value.trim() || null,
        whatsapp_opt_in: form.whatsapp_opt_in.checked,
      });
    }
  }
}

async function saveCustomerProfile(values) {
  if (!currentUser?.id) return;
  const now = new Date().toISOString();
  const body = {
    user_id: currentUser.id,
    full_name: values.full_name,
    phone_e164: values.phone_e164,
    whatsapp_opt_in: !!values.whatsapp_opt_in,
    updated_at: now,
  };
  if (values.whatsapp_opt_in) body.whatsapp_opt_in_at = now;
  else body.whatsapp_opt_out_at = now;

  const res = await request('/rest/v1/customer_profiles?on_conflict=user_id', 'POST', body, {
    Prefer: 'resolution=merge-duplicates,return=representation',
  });
  if (!res.ok) throw new Error('Could not save profile preferences. Please retry.');
  updateProfileBadge(!!values.whatsapp_opt_in);
}

function getFormSnapshot() {
  const form = el('save').elements;
  const inrRaw = Number(form.consideration_inr?.value || 0);
  return {
    title: form.title.value.trim(),
    execution_mode: form.execution_mode?.value || 'e_stamp',
    state_code: form.state_code?.value || 'KA',
    document_category: form.document_category?.value || 'agreement',
    first_party: form.first_party?.value.trim() || '',
    second_party: form.second_party?.value.trim() || '',
    duty_paid_by: form.duty_paid_by?.value || 'first_party',
    consideration_minor: Number.isFinite(inrRaw) && inrRaw > 0 ? Math.round(inrRaw * 100) : 0,
  };
}

function isDraftClean(draft) {
  if (!draft) return false;
  const snap = getFormSnapshot();
  if (snap.title !== draft.title) return false;
  if (!extendedColumnsSupported) return true;
  return (
    (draft.state_code || 'KA') === snap.state_code &&
    (draft.document_category || 'agreement') === snap.document_category &&
    (draft.first_party || '') === snap.first_party &&
    (draft.second_party || '') === snap.second_party &&
    (draft.duty_paid_by || 'first_party') === snap.duty_paid_by &&
    Number(draft.consideration_minor || 0) === snap.consideration_minor &&
    (draft.execution_mode || 'e_stamp') === snap.execution_mode
  );
}

function populateForm(draft) {
  const form = el('save').elements;
  form.title.value = draft?.title || '';
  if (form.execution_mode) form.execution_mode.value = draft?.execution_mode || 'e_stamp';
  if (form.state_code) form.state_code.value = draft?.state_code || 'KA';
  if (form.document_category) form.document_category.value = draft?.document_category || 'agreement';
  if (form.first_party) form.first_party.value = draft?.first_party || '';
  if (form.second_party) form.second_party.value = draft?.second_party || '';
  if (form.duty_paid_by) form.duty_paid_by.value = draft?.duty_paid_by || 'first_party';
  if (form.consideration_inr) {
    const minor = Number(draft?.consideration_minor || 0);
    form.consideration_inr.value = minor > 0 ? String(Math.round(minor / 100)) : '';
  }
}

function chooseDraft() {
  const nextId = el('drafts').value || crypto.randomUUID();
  if (draftId !== nextId) {
    reviewedDocument = null;
    window.clearDocumentPreview?.();
  }
  draftId = nextId;
  populateForm(saved.find(d => d.id === draftId));
  renderPricing();
}

function renderBreakdown(estimate) {
  const box = el('estimate-breakdown');
  const list = el('breakdown-list');
  const badge = el('sandbox-status-badge');
  if (!box || !list) return;
  if (!estimate) {
    box.hidden = true;
    list.replaceChildren();
    return;
  }
  const fmt = minor => new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: estimate.currency || 'INR', maximumFractionDigits: 0
  }).format((minor || 0) / 100);

  const dutyMinor = estimate.estimated_duty_minor ?? Math.max(0, (estimate.amount_minor || 12500) - 2500);
  const feeMinor = estimate.service_fee_minor ?? Math.min(2500, estimate.amount_minor || 0);
  const rows = [
    ['Estimated stamp duty (placeholder)', fmt(dutyMinor)],
    ['Execution & platform fee', fmt(feeMinor)],
    ['Testing total', fmt(estimate.amount_minor)],
  ];
  list.replaceChildren();
  rows.forEach(([label, val], idx) => {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = val;
    if (idx === rows.length - 1) {
      dt.className = 'total-row';
      dd.className = 'total-row';
    }
    list.append(dt, dd);
  });
  if (badge) {
    badge.textContent = estimate.sandbox_configured
      ? 'External Pricing Sandbox Estimate'
      : 'Testing Placeholder · Sandbox Pending';
  }
  box.hidden = false;
}

function renderConsent(estimate) {
  const box = el('consent-box');
  const meta = el('consent-meta');
  const checkbox = el('execution-consent');
  const proceed = el('proceed-execution');
  if (!box || !meta || !checkbox || !proceed) return;
  if (!estimate || !reviewedDocument) {
    box.hidden = true;
    checkbox.checked = false;
    proceed.disabled = true;
    if (el('handoff-status')) el('handoff-status').textContent = '';
    return;
  }
  const snap = getFormSnapshot();
  const lines = [
    'Service: ' + (snap.execution_mode === 'combined_preview' ? 'Combined E-Stamp + E-Sign (Upcoming Preview)' : 'E-Stamp'),
    'Document: ' + reviewedDocument.filename + ' (' + reviewedDocument.pages + ' pages)',
    'SHA-256: ' + reviewedDocument.fingerprint.slice(0, 16) + '…',
    'Recipient: Thrunox Systems LLP / Authorised Execution Provider',
    'Transfer & Retention: Final PDF only on checkout; temporary copies target 7-day deletion.',
  ];
  meta.replaceChildren(...lines.map(text => {
    const li = document.createElement('li');
    li.textContent = text;
    return li;
  }));
  box.hidden = false;
  proceed.disabled = !checkbox.checked;
}

function renderPricing() {
  const draft = saved.find(d => d.id === draftId);
  const clean = isDraftClean(draft);
  el('pricing').hidden = !clean || !reviewedDocument;
  el('draft-review-help').textContent = reviewedDocument
    ? (clean ? 'Calculating saves the document fingerprint with this draft. The PDF stays on your device.' : 'Save the draft details to calculate the test price.')
    : 'Select a PDF on this device to review your document.';

  const docMeta = el('draft-doc-meta');
  if (docMeta) {
    if (reviewedDocument) {
      docMeta.hidden = false;
      docMeta.textContent = `Local file: ${reviewedDocument.filename} · ${reviewedDocument.pages}p · SHA-256 ${reviewedDocument.fingerprint.slice(0, 16)}…`;
    } else {
      docMeta.hidden = true;
      docMeta.textContent = '';
    }
  }

  const estimate = clean && reviewedDocument && draft.estimate?.document_fingerprint === reviewedDocument.fingerprint && draft.estimate;
  el('quote').hidden = !!estimate;
  el('price').textContent = estimate
    ? 'Test price: ' + new Intl.NumberFormat('en-IN', {style: 'currency', currency: estimate.currency, maximumFractionDigits: 0}).format(estimate.amount_minor / 100) + '. This price is for testing only.'
    : '';
  renderBreakdown(estimate || null);
  renderConsent(estimate || null);
}

async function refresh(selected = '') {
  let result = extendedColumnsSupported
    ? await request('/rest/v1/estamp_drafts?select=' + EXTENDED_SELECT + '&order=created_at.desc')
    : await request('/rest/v1/estamp_drafts?select=' + CORE_SELECT + '&order=created_at.desc');
  if (!result.ok && extendedColumnsSupported) {
    extendedColumnsSupported = false;
    result = await request('/rest/v1/estamp_drafts?select=' + CORE_SELECT + '&order=created_at.desc');
  }
  if (!result.ok) throw new Error('Could not load drafts. Sign in again to retry.');
  saved = await result.json();
  el('drafts').replaceChildren(new Option('New draft', ''), ...saved.map(d => new Option(d.title, d.id)));
  el('drafts').value = selected;
  chooseDraft();
}

function handle(form, event, action) {
  const target = el(form);
  if (!target) return;
  target.addEventListener(event, async e => {
    e.preventDefault();
    const controls = [...document.querySelectorAll('button:enabled, select:enabled, input:enabled')].filter(control => !control.closest('#document-review'));
    controls.forEach(c => c.disabled = true);
    try { await action(); }
    catch (error) { el('notice').textContent = error.message; }
    finally {
      controls.forEach(c => c.disabled = false);
      const consentBox = el('execution-consent');
      if (el('proceed-execution') && consentBox) el('proceed-execution').disabled = !consentBox.checked;
    }
  });
}

if (el('tab-signin')) el('tab-signin').addEventListener('click', () => { el('notice').textContent = ''; showAuthMode('signin'); });
if (el('tab-signup')) el('tab-signup').addEventListener('click', () => { el('notice').textContent = ''; showAuthMode('signup'); });
if (el('show-recover')) el('show-recover').addEventListener('click', () => { el('notice').textContent = ''; showAuthMode('recover'); });
if (el('back-signin')) el('back-signin').addEventListener('click', () => { el('notice').textContent = ''; showAuthMode('signin'); });

handle('login', 'submit', async () => {
  const {email, password} = el('login').elements;
  const result = await request('/auth/v1/token?grant_type=password', 'POST', {email: email.value.trim(), password: password.value});
  if (!result.ok) throw new Error('Sign-in failed. Check your staging account details.');
  password.value = '';
  await openWorkspace((await result.json()).access_token);
});

handle('signup', 'submit', async () => {
  const form = el('signup').elements;
  const fullName = form.full_name.value.trim();
  const email = form.email.value.trim();
  const password = form.password.value;
  const phone = normalizePhone(form.phone_e164.value);
  const waOptIn = !!form.whatsapp_opt_in.checked;
  if (!fullName) throw new Error('Enter your full name.');
  if (password.length < 8) throw new Error('Password must be at least 8 characters.');

  const redirectTo = encodeURIComponent(location.origin + location.pathname);
  const result = await request('/auth/v1/signup?redirect_to=' + redirectTo, 'POST', {
    email,
    password,
    data: {full_name: fullName, phone_e164: phone, whatsapp_opt_in: waOptIn},
  });
  const body = await result.json().catch(() => ({}));
  if (!result.ok) {
    throw new Error(body.msg || body.error_description || 'Could not create account. Check your details and retry.');
  }
  form.password.value = '';
  if (body.access_token) {
    await openWorkspace(body.access_token);
    el('notice').textContent = 'Account created and signed in.';
  } else {
    showAuthMode('signin');
    el('login').elements.email.value = email;
    el('notice').textContent = 'Account created. Check your email inbox to confirm your address, then sign in.';
  }
});

handle('recover', 'submit', async () => {
  const email = el('recover').elements.email.value.trim();
  if (!email) throw new Error('Enter your registered email address.');
  const redirectTo = encodeURIComponent(location.origin + location.pathname);
  const result = await request('/auth/v1/recover?redirect_to=' + redirectTo, 'POST', {email});
  if (!result.ok) throw new Error('Could not send reset email right now. Please retry shortly.');
  el('notice').textContent = 'If an account exists for ' + email + ', a password reset link has been sent.';
  showAuthMode('signin');
});

handle('reset-password', 'submit', async () => {
  const newPassword = el('reset-password').elements.password.value;
  if (newPassword.length < 8) throw new Error('Password must be at least 8 characters.');
  const result = await request('/auth/v1/user', 'PUT', {password: newPassword}, {
    Authorization: 'Bearer ' + recoveryToken,
  });
  if (!result.ok) throw new Error('Password reset link expired or invalid. Request a fresh link.');
  const activeToken = recoveryToken;
  recoveryToken = '';
  el('reset-password').reset();
  await openWorkspace(activeToken);
  el('notice').textContent = 'Password updated and signed in.';
});

handle('profile-form', 'submit', async () => {
  const form = el('profile-form').elements;
  const fullName = form.full_name.value.trim();
  const phone = normalizePhone(form.phone_e164.value);
  const waOptIn = !!form.whatsapp_opt_in.checked;
  if (waOptIn && !phone) throw new Error('Enter a WhatsApp mobile number to enable WhatsApp updates.');
  await saveCustomerProfile({full_name: fullName, phone_e164: phone, whatsapp_opt_in: waOptIn});
  el('notice').textContent = 'Account and WhatsApp preferences saved.';
});

async function openWorkspace(accessToken) {
  if (!accessToken) throw new Error('Sign-in could not be completed.');
  token = accessToken;
  try {
    await refresh();
    await loadCustomerProfile();
  } catch (error) {
    resetSession();
    throw error;
  }
  if (el('auth-gate')) el('auth-gate').hidden = true;
  el('login').hidden = true;
  el('editor').hidden = false;
  el('notice').textContent = 'Signed in.';
}

document.querySelectorAll('[data-toggle-pw]').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = btn.previousElementSibling;
    if (!input) return;
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.textContent = isHidden ? 'Hide' : 'Show';
    btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
  });
});

const verifierKey = 'thrunox.estamp.google.verifier';
function base64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

handle('google', 'click', async () => {
  const settings = await request('/auth/v1/settings');
  if (!settings.ok) throw new Error('Google sign-in could not be checked. Try again or sign in with email.');
  if (!(await settings.json()).external?.google) {
    throw new Error('Google sign-in is awaiting activation. Please use your staging email and password.');
  }
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  sessionStorage.setItem(verifierKey, verifier);
  const destination = new URL(url + '/auth/v1/authorize');
  destination.search = new URLSearchParams({
    provider: 'google',
    redirect_to: location.origin + location.pathname,
    code_challenge: base64url(new Uint8Array(digest)),
    code_challenge_method: 's256'
  });
  location.assign(destination.href);
});

async function finishAuthCallback() {
  const params = new URLSearchParams(location.search);
  const fragment = new URLSearchParams(location.hash.slice(1));

  if (fragment.has('access_token')) {
    const accessToken = fragment.get('access_token');
    const authType = fragment.get('type');
    history.replaceState(null, '', location.pathname);
    if (authType === 'recovery') {
      recoveryToken = accessToken;
      showAuthMode('reset');
      el('notice').textContent = 'Enter a new password to complete recovery.';
      return;
    }
    await openWorkspace(accessToken);
    if (authType === 'signup') el('notice').textContent = 'Email confirmed and signed in.';
    return;
  }

  if (!params.has('code') && !params.has('error') && !fragment.has('error')) return;
  history.replaceState(null, '', location.pathname);
  if (params.get('error') || fragment.get('error')) {
    throw new Error(params.get('error_description') || fragment.get('error_description') || 'Authentication was cancelled.');
  }
  const verifier = sessionStorage.getItem(verifierKey);
  sessionStorage.removeItem(verifierKey);
  if (!verifier || !params.get('code')) throw new Error('Google sign-in was interrupted. Please try again.');
  const result = await request('/auth/v1/token?grant_type=pkce', 'POST', {
    auth_code: params.get('code'),
    code_verifier: verifier
  });
  if (!result.ok) throw new Error('Google sign-in expired. Please try again.');
  await openWorkspace((await result.json()).access_token);
}
finishAuthCallback().catch(error => { el('notice').textContent = error.message; });

el('drafts').addEventListener('change', chooseDraft);
el('document-review').addEventListener('documentchange', event => {
  reviewedDocument = event.detail;
  el('notice').textContent = '';
  renderPricing();
});
['input', 'change'].forEach(evt => el('save').addEventListener(evt, renderPricing));

if (el('execution-consent')) {
  el('execution-consent').addEventListener('change', () => {
    el('proceed-execution').disabled = !el('execution-consent').checked;
    if (!el('execution-consent').checked && el('handoff-status')) {
      el('handoff-status').textContent = '';
    }
  });
}
if (el('proceed-execution')) {
  el('proceed-execution').addEventListener('click', () => {
    if (!el('execution-consent')?.checked) return;
    el('handoff-status').textContent =
      'Consent recorded locally for ' + reviewedDocument.filename +
      ' (SHA-256 ' + reviewedDocument.fingerprint.slice(0, 12) + '…). Payment gateway & provider checkout activate once sandbox and PG credentials are connected.';
  });
}

handle('quote', 'click', async () => {
  const draft = saved.find(d => d.id === draftId);
  if (!draft || !isDraftClean(draft)) throw new Error('Save your changes first.');
  if (!reviewedDocument) throw new Error('Select a PDF and wait for its preview.');
  const fingerprint = reviewedDocument.fingerprint;
  const snap = getFormSnapshot();

  let sandboxMeta = null;
  try {
    const sbRes = await fetch('/api/pricing_sandbox.php', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        state_code: snap.state_code,
        document_category: snap.document_category,
        consideration_minor: snap.consideration_minor,
        execution_mode: snap.execution_mode,
        document_fingerprint: fingerprint,
        pages: reviewedDocument.pages,
      }),
    });
    if (sbRes.ok) sandboxMeta = await sbRes.json();
  } catch { /* non-blocking during staging placeholder mode */ }

  const result = await request('/rest/v1/estamp_drafts?id=eq.' + draft.id + '&revision=eq.' + draft.revision, 'PATCH', {
    document_fingerprint: fingerprint, request_estimate: true
  });
  if (!result.ok) throw new Error('Could not generate a test estimate. Please retry.');
  await refresh(draft.id);
  const updated = saved.find(d => d.id === draft.id && isDraftClean(d) && d.estimate?.document_fingerprint === fingerprint);
  if (!updated) {
    throw new Error('Draft changed. Review it before requesting a new test estimate.');
  }
  if (sandboxMeta?.breakdown && updated.estimate) {
    updated.estimate.estimated_duty_minor = sandboxMeta.breakdown.estimated_duty_minor;
    updated.estimate.service_fee_minor = sandboxMeta.breakdown.service_fee_minor;
    updated.estimate.sandbox_configured = sandboxMeta.sandbox_configured;
    renderPricing();
  }
  if (reviewedDocument?.fingerprint === fingerprint) el('notice').textContent = 'Test estimate saved.';
});

handle('save', 'submit', async () => {
  const snap = getFormSnapshot();
  if (!snap.title) throw new Error('Enter a draft title.');
  const existing = saved.some(d => d.id === draftId);
  const path = '/rest/v1/estamp_drafts';
  const payload = extendedColumnsSupported ? snap : {title: snap.title};
  const reqBody = existing ? payload : {id: draftId, ...payload};
  let result = existing
    ? await request(path + '?id=eq.' + draftId + '&revision=eq.' + saved.find(d => d.id === draftId).revision, 'PATCH', reqBody)
    : await request(path, 'POST', reqBody);

  if (!result.ok && extendedColumnsSupported && result.status === 400) {
    extendedColumnsSupported = false;
    const fallbackBody = existing ? {title: snap.title} : {id: draftId, title: snap.title};
    result = existing
      ? await request(path + '?id=eq.' + draftId + '&revision=eq.' + saved.find(d => d.id === draftId).revision, 'PATCH', fallbackBody)
      : await request(path, 'POST', fallbackBody);
  }
  if (!result.ok && !(result.status === 409 && !existing)) throw new Error('Save failed. Please retry.');
  await refresh(draftId);
  if (!saved.some(d => d.id === draftId && d.title === snap.title)) throw new Error('Save could not be confirmed. Review the selected draft.');
  el('notice').textContent = 'Saved. Reference ' + draftId;
});

handle('logout', 'click', async () => {
  try { await request('/auth/v1/logout?scope=local', 'POST'); }
  finally { resetSession(); el('notice').textContent = 'Signed out on this device.'; }
});
