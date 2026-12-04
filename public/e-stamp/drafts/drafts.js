'use strict';
const el = id => document.getElementById(id);
const {url, key} = el('workspace').dataset;
let token = '';
let draftId;
let reviewedDocument = null;
let saved = [];
function resetSession() {
  reviewedDocument = null;
  window.clearDocumentPreview?.();
  token = '';
  saved = [];
  el('save').reset();
  el('drafts').replaceChildren();
  el('editor').hidden = true;
  el('login').hidden = false;
}
async function request(path, method = 'GET', data) {
  const headers = {apikey: key, 'Content-Type': 'application/json'};
  if (token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch(url + path, {method, headers, body: JSON.stringify(data)});
  if (response.status === 401 && token) {
    resetSession();
    throw new Error('Session expired. Sign in again.');
  }
  return response;
}
function chooseDraft() {
  const nextId = el('drafts').value || crypto.randomUUID();
  if (draftId !== nextId) {
    reviewedDocument = null;
    window.clearDocumentPreview?.();
  }
  draftId = nextId;
  el('save').elements.title.value = saved.find(d => d.id === draftId)?.title || '';
  renderPricing();
}
function renderPricing() {
  const draft = saved.find(d => d.id === draftId);
  const clean = draft && el('save').elements.title.value.trim() === draft.title;
  el('pricing').hidden = !clean || !reviewedDocument;
  el('draft-review-help').textContent = reviewedDocument
    ? (clean ? 'Calculating saves the document fingerprint with this draft. The PDF stays on your device.' : 'Save the draft title to calculate the test price.')
    : 'Select a PDF on this device to review your document.';
  const estimate = clean && reviewedDocument && draft.estimate?.document_fingerprint === reviewedDocument.fingerprint && draft.estimate;
  el('quote').hidden = !!estimate;
  el('price').textContent = estimate
    ? 'Test price: ' + new Intl.NumberFormat('en-IN', {style: 'currency', currency: estimate.currency, maximumFractionDigits: 0}).format(estimate.amount_minor / 100) + '. This price is for testing only.'
    : '';
}
async function refresh(selected = '') {
  const result = await request('/rest/v1/estamp_drafts?select=id,title,revision,estimate&order=created_at.desc');
  if (!result.ok) throw new Error('Could not load drafts. Sign in again to retry.');
  saved = await result.json();
  el('drafts').replaceChildren(new Option('New draft', ''), ...saved.map(d => new Option(d.title, d.id)));
  el('drafts').value = selected;
  chooseDraft();
}
function handle(form, event, action) {
  el(form).addEventListener(event, async e => {
    e.preventDefault();
    const controls = [...document.querySelectorAll('button:enabled, select:enabled, input:enabled')].filter(control => !control.closest('#document-review'));
    controls.forEach(c => c.disabled = true);
    try { await action(); }
    catch (error) { el('notice').textContent = error.message; }
    finally { controls.forEach(c => c.disabled = false); }
  });
}
handle('login', 'submit', async () => {
  const {email, password} = el('login').elements;
  const result = await request('/auth/v1/token?grant_type=password', 'POST', {email: email.value, password: password.value});
  if (!result.ok) throw new Error('Sign-in failed. Check your staging account details.');
  password.value = '';
  await openWorkspace((await result.json()).access_token);
});
async function openWorkspace(accessToken) {
  if (!accessToken) throw new Error('Sign-in could not be completed.');
  token = accessToken;
  try { await refresh(); } catch (error) { resetSession(); throw error; }
  el('login').hidden = true;
  el('editor').hidden = false;
  el('notice').textContent = 'Signed in.';
}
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
    provider: 'google', redirect_to: location.origin + location.pathname,
    code_challenge: base64url(new Uint8Array(digest)), code_challenge_method: 's256'
  });
  location.assign(destination.href);
});
async function finishGoogleSignIn() {
  const params = new URLSearchParams(location.search);
  const fragment = new URLSearchParams(location.hash.slice(1));
  if (!params.has('code') && !params.has('error') && !fragment.has('error')) return;
  history.replaceState(null, '', location.pathname);
  const verifier = sessionStorage.getItem(verifierKey);
  sessionStorage.removeItem(verifierKey);
  if (!verifier || !params.get('code')) throw new Error('Google sign-in was interrupted. Please try again.');
  const result = await request('/auth/v1/token?grant_type=pkce', 'POST', {
    auth_code: params.get('code'), code_verifier: verifier
  });
  if (!result.ok) throw new Error('Google sign-in expired. Please try again.');
  await openWorkspace((await result.json()).access_token);
}
finishGoogleSignIn().catch(error => { el('notice').textContent = error.message; });
el('drafts').addEventListener('change', chooseDraft);
el('document-review').addEventListener('documentchange', event => {
  reviewedDocument = event.detail;
  el('notice').textContent = '';
  renderPricing();
});
el('save').elements.title.addEventListener('input', renderPricing);
handle('quote', 'click', async () => {
  const draft = saved.find(d => d.id === draftId);
  if (!draft || draft.title !== el('save').elements.title.value.trim()) throw new Error('Save your changes first.');
  if (!reviewedDocument) throw new Error('Select a PDF and wait for its preview.');
  const fingerprint = reviewedDocument.fingerprint;
  const result = await request('/rest/v1/estamp_drafts?id=eq.' + draft.id + '&revision=eq.' + draft.revision, 'PATCH', {
    document_fingerprint: fingerprint, request_estimate: true
  });
  if (!result.ok) throw new Error('Could not generate a test estimate. Please retry.');
  await refresh(draft.id);
  if (!saved.some(d => d.id === draft.id && d.title === draft.title && d.estimate?.document_fingerprint === fingerprint)) {
    throw new Error('Draft changed. Review it before requesting a new test estimate.');
  }
  if (reviewedDocument?.fingerprint === fingerprint) el('notice').textContent = 'Test estimate saved.';
});
handle('save', 'submit', async () => {
  const title = el('save').elements.title.value.trim();
  if (!title) throw new Error('Enter a draft title.');
  const existing = saved.some(d => d.id === draftId);
  const path = '/rest/v1/estamp_drafts';
  const result = existing
    ? await request(path + '?id=eq.' + draftId + '&revision=eq.' + saved.find(d => d.id === draftId).revision, 'PATCH', {title})
    : await request(path, 'POST', {id: draftId, title});
  if (!result.ok && !(result.status === 409 && !existing)) throw new Error('Save failed. Please retry.');
  await refresh(draftId);
  if (!saved.some(d => d.id === draftId && d.title === title)) throw new Error('Save could not be confirmed. Review the selected draft.');
  el('notice').textContent = 'Saved. Reference ' + draftId;
});
handle('logout', 'click', async () => {
  try { await request('/auth/v1/logout?scope=local', 'POST'); }
  finally { resetSession(); el('notice').textContent = 'Signed out on this device.'; }
});
