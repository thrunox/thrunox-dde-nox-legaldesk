'use strict';
const el = id => document.getElementById(id);
const {url, key} = el('workspace').dataset;
let token = '';
let draftId;
let saved = [];
function resetSession() {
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
  draftId = el('drafts').value || crypto.randomUUID();
  el('save').elements.title.value = saved.find(d => d.id === draftId)?.title || '';
  renderPricing();
}
function renderPricing() {
  const draft = saved.find(d => d.id === draftId);
  const clean = draft && el('save').elements.title.value.trim() === draft.title;
  el('pricing').hidden = !clean;
  const estimate = clean && draft.estimate;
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
    const controls = [...document.querySelectorAll('button, select, input')];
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
  token = (await result.json()).access_token;
  password.value = '';
  try { await refresh(); } catch (error) { resetSession(); throw error; }
  el('login').hidden = true;
  el('editor').hidden = false;
  el('notice').textContent = 'Signed in.';
});
el('drafts').addEventListener('change', chooseDraft);
el('save').elements.title.addEventListener('input', renderPricing);
handle('quote', 'click', async () => {
  const draft = saved.find(d => d.id === draftId);
  if (!draft || draft.title !== el('save').elements.title.value.trim()) throw new Error('Save your changes first.');
  const result = await request('/rest/v1/estamp_drafts?id=eq.' + draft.id + '&revision=eq.' + draft.revision, 'PATCH', {request_estimate: true});
  if (!result.ok) throw new Error('Could not generate a test estimate. Please retry.');
  await refresh(draft.id);
  if (!saved.some(d => d.id === draft.id && d.revision === draft.revision && d.estimate)) {
    throw new Error('Draft changed. Review it before requesting a new test estimate.');
  }
  el('notice').textContent = 'Test estimate saved.';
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
