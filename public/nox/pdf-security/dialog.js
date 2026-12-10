import { securityLabels, securityWarnings, manualStampLabel } from './permissions.js';

function openDialog(title, filename, signal, configure) {
  if (signal?.aborted) return Promise.resolve(null);
  const dialog = document.createElement('dialog');
  dialog.className = 'nox-pdf-dialog';
  dialog.setAttribute('aria-labelledby', 'nox-pdf-dialog-title');
  dialog.innerHTML = `
    <form novalidate>
      <h2 id="nox-pdf-dialog-title"></h2>
      <p class="nox-pdf-filename"></p>
      <div data-body></div>
      <p data-feedback role="status" aria-live="polite"></p>
      <div class="nox-pdf-actions">
        <button type="button" class="thx-btn thx-btn--secondary" data-cancel>Cancel</button>
        <button type="submit" class="thx-btn thx-btn--primary"></button>
      </div>
    </form>`;
  const find = selector => dialog.querySelector(selector);
  find('h2').textContent = title;
  find('.nox-pdf-filename').textContent = filename;
  const prior = document.activeElement;
  document.body.append(dialog);
  return new Promise(resolve => {
    let result = null;
    const finish = value => {
      result = value;
      dialog.close();
    };
    const cancel = () => finish(null);
    const cleanup = configure(find, finish, () => dialog.open);
    find('[data-cancel]').onclick = cancel;
    dialog.addEventListener('close', () => {
      signal?.removeEventListener('abort', cancel);
      cleanup?.();
      dialog.remove();
      if (prior instanceof HTMLElement && prior.isConnected) prior.focus();
      resolve(result);
    }, {once: true});
    dialog.showModal();
    signal?.addEventListener('abort', cancel, {once: true});
  });
}

export function requestPassword(filename, owner, signal, authenticate) {
  return openDialog(owner ? 'Owner password required' : 'Password required', filename, signal, (find, finish, isOpen) => {
    find('[data-body]').innerHTML = `
      <p data-reason></p>
      <label for="nox-pdf-password">PDF password</label>
      <div class="nox-pdf-password">
        <input id="nox-pdf-password" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"
          aria-describedby="nox-pdf-password-feedback" autofocus maxlength="1024">
        <button type="button" class="thx-btn thx-btn--secondary" aria-controls="nox-pdf-password" data-show>Show password</button>
      </div>`;
    find('[data-reason]').textContent = owner
      ? 'This operation or the unencrypted output requires the PDF’s owner / permissions password.'
      : 'Enter the password to open this PDF locally.';
    const input = find('input');
    const show = find('[data-show]');
    const submit = find('[type=submit]');
    const status = find('[data-feedback]');
    status.id = 'nox-pdf-password-feedback';
    submit.textContent = 'Unlock PDF';
    const controller = new AbortController();
    const scoped = signal ? AbortSignal.any([signal, controller.signal]) : controller.signal;
    show.onclick = () => {
      input.type = input.type === 'password' ? 'text' : 'password';
      show.textContent = input.type === 'password' ? 'Show password' : 'Hide password';
    };
    find('form').onsubmit = async event => {
      event.preventDefault();
      if (submit.disabled) return;
      if (!input.value) {
        status.textContent = 'Enter a password.';
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      input.disabled = submit.disabled = show.disabled = true;
      status.textContent = 'Unlocking PDF on this device…';
      const attempt = authenticate(input.value, scoped);
      input.value = '';
      try {
        const result = await attempt;
        if (!isOpen()) return;
        if (result.passwordRequired || (owner && result.security && result.security.credential !== 'owner')) {
          status.textContent = result.passwordRequired ? 'Incorrect password. Try again.' :
            'This password opens the PDF. Enter the owner / permissions password to continue.';
          input.setAttribute('aria-invalid', 'true');
        } else finish(result);
      } catch (error) {
        if (isOpen()) finish({failure: error});
      } finally {
        input.disabled = submit.disabled = show.disabled = false;
        if (isOpen()) input.focus();
      }
    };
    return () => { input.value = ''; input.type = 'password'; controller.abort(); };
  });
}

export async function acknowledgeDocuments(items, signal) {
  const pending = items.map(({file, security, manualStamp}) => ({name: file.name, warnings: securityWarnings(security, manualStamp)}))
    .filter(item => item.warnings.length);
  if (!pending.length) return true;
  return Boolean(await openDialog('Review document protection', pending.length === 1 ? pending[0].name : '', signal, (find, finish) => {
    const body = find('[data-body]');
    for (const item of pending) {
      if (pending.length > 1) {
        const heading = document.createElement('h3');
        heading.textContent = item.name;
        body.append(heading);
      }
      for (const warning of item.warnings) {
        const paragraph = document.createElement('p');
        paragraph.textContent = warning;
        body.append(paragraph);
      }
    }
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    label.append(checkbox, ' I acknowledge these warnings and agree to create the described output copies.');
    body.append(label);
    const submit = find('[type=submit]');
    submit.textContent = 'Continue';
    submit.disabled = true;
    find('[data-cancel]').autofocus = true;
    checkbox.onchange = () => { submit.disabled = !checkbox.checked; };
    find('form').onsubmit = event => {
      event.preventDefault();
      if (checkbox.checked) finish(true);
    };
  }));
}

export function showSecurity(container, {security, manualStamp = false, issue, error, passwordRequired}, onStamp) {
  container.replaceChildren();
  container.classList.add('nox-pdf-security');
  const labels = security ? securityLabels(security) : [];
  const status = document.createElement('small');
  status.dataset.securityState = issue ? 'restricted' : error ? 'unsupported' : passwordRequired ? 'password' :
    securityWarnings(security ?? {}, manualStamp).length ? 'review' : 'ready';
  const messages = {
    restricted: issue, unsupported: error, password: 'Password required',
    review: 'User acknowledgement required', ready: 'Ready to process',
  };
  status.textContent = [messages[status.dataset.securityState], ...labels].join(' · ');
  container.append(status);
  if (!security || !onStamp) return;
  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = manualStamp;
  checkbox.onchange = () => {
    onStamp(checkbox.checked);
    const review = securityWarnings(security, checkbox.checked).length;
    if (!issue) {
      status.dataset.securityState = review ? 'review' : 'ready';
      status.textContent = [messages[status.dataset.securityState], ...labels].join(' · ');
    }
  };
  label.append(checkbox, ' ' + manualStampLabel);
  container.append(label);
}
