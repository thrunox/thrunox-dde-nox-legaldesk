import { checkMagicPdfHeader, hasPdfSignatureMarker } from '../pdf-local.js';
import { protectPdf, unlockPdf, hasEncryptionMarker } from './pdf-crypto.js';

const MAX_BYTES = 40_000_000;
const $ = selector => document.querySelector(selector);

const unlockMode = new URLSearchParams(location.search).get('tool') === 'unlock';
const source = $('#source');
const form = $('#securityForm');
const run = $('#run');
const clearBtn = $('#clear');
const download = $('.download');
const status = $('#status');
const warn = $('#warn');
const errorBox = $('#error');
const filename = $('#filename');

const newPassword = $('#newPassword');
const confirmPassword = $('#confirmPassword');
const ownerPassword = $('#ownerPassword');
const currentPassword = $('#currentPassword');

let selectedBytes = null;
let selectedFile = null;

function initMode() {
  const title = unlockMode ? 'Unlock PDF' : 'Protect PDF';
  document.title = title + ' · NOX LegalDesk';
  $('#title').textContent = title;
  $(unlockMode ? '#tabUnlock' : '#tabProtect').setAttribute('aria-current', 'page');
  $('#help').textContent = unlockMode
    ? 'Remove the password from a PDF you have permission to open. Text, layout, and quality stay intact.'
    : 'Add a strong AES-256 password to lock a PDF before sharing. Everything stays on your device.';
  $('#protectFields').hidden = unlockMode;
  $('#unlockFields').hidden = !unlockMode;
  run.textContent = title;
  source.disabled = false;
}

function revokeDownload() {
  if (download.href) URL.revokeObjectURL(download.href);
  download.removeAttribute('href');
  download.hidden = true;
}

function clearMessages() {
  status.textContent = '';
  errorBox.textContent = '';
}

function reset() {
  revokeDownload();
  clearMessages();
  warn.hidden = true;
  warn.textContent = '';
  selectedBytes = null;
  selectedFile = source.files[0] || null;
  filename.textContent = selectedFile ? selectedFile.name : '';
  clearBtn.disabled = !selectedFile && !newPassword.value && !confirmPassword.value && !currentPassword.value;
  updateRunEnabled();
}

function updateRunEnabled() {
  const validFile = selectedFile && selectedFile.size > 0 && selectedFile.size <= MAX_BYTES;
  run.disabled = !validFile;
}

for (const btn of document.querySelectorAll('[data-toggle]')) {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.toggle);
    const showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    btn.textContent = showing ? 'Show' : 'Hide';
    btn.setAttribute('aria-label', (showing ? 'Show' : 'Hide') + ' password');
  });
}

source.addEventListener('change', async () => {
  reset();
  if (!selectedFile) return;
  if (selectedFile.size === 0 || selectedFile.size > MAX_BYTES) {
    errorBox.textContent = 'Choose a nonempty PDF file up to 40 MB.';
    run.disabled = true;
    return;
  }
  try {
    const bytes = new Uint8Array(await selectedFile.arrayBuffer());
    if (!checkMagicPdfHeader(bytes)) {
      errorBox.textContent = 'This file does not appear to be a valid PDF.';
      run.disabled = true;
      return;
    }
    selectedBytes = bytes;
    const encrypted = hasEncryptionMarker(bytes);
    const signed = hasPdfSignatureMarker(bytes);

    if (!unlockMode && encrypted) {
      warn.hidden = false;
      warn.textContent = 'This PDF is already password-protected. Switch to Unlock PDF to remove its password first.';
    } else if (unlockMode && !encrypted) {
      warn.hidden = false;
      warn.textContent = 'This PDF does not appear to be password-protected.';
    } else if (signed) {
      warn.hidden = false;
      warn.textContent = 'This PDF appears to contain a digital signature. Modifying it may invalidate the signature.';
    }
  } catch {
    errorBox.textContent = 'Could not read the selected file.';
    run.disabled = true;
  }
});

clearBtn.addEventListener('click', () => {
  source.value = '';
  newPassword.value = '';
  confirmPassword.value = '';
  ownerPassword.value = '';
  currentPassword.value = '';
  reset();
});

for (const input of [newPassword, confirmPassword, ownerPassword, currentPassword]) {
  input.addEventListener('input', () => {
    clearMessages();
    revokeDownload();
    clearBtn.disabled = false;
  });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  revokeDownload();
  clearMessages();

  if (!selectedFile) {
    errorBox.textContent = 'Choose a PDF file first.';
    return;
  }

  let bytes = selectedBytes;
  if (!bytes) {
    bytes = new Uint8Array(await selectedFile.arrayBuffer());
    if (!checkMagicPdfHeader(bytes)) {
      errorBox.textContent = 'This file does not appear to be a valid PDF.';
      return;
    }
    selectedBytes = bytes;
  }

  if (!unlockMode) {
    if (!newPassword.value) {
      errorBox.textContent = 'Enter a password to protect this PDF.';
      newPassword.focus();
      return;
    }
    if (newPassword.value !== confirmPassword.value) {
      errorBox.textContent = 'Passwords do not match. Please re-enter them.';
      confirmPassword.focus();
      return;
    }
  }

  source.disabled = run.disabled = clearBtn.disabled = true;
  status.textContent = unlockMode ? 'Unlocking PDF on your device…' : 'Encrypting PDF with AES-256 on your device…';

  try {
    const outBytes = unlockMode
      ? await unlockPdf(bytes, currentPassword.value)
      : await protectPdf(bytes, {
          userPassword: newPassword.value,
          ownerPassword: ownerPassword.value,
          permissions: {
            print: $('#allowPrint').checked,
            copy: $('#allowCopy').checked,
            modify: $('#allowModify').checked,
          },
        });

    const blob = new Blob([outBytes], { type: 'application/pdf' });
    const baseName = selectedFile.name.replace(/\.pdf$/i, '');
    download.href = URL.createObjectURL(blob);
    download.download = baseName + (unlockMode ? '-unlocked.pdf' : '-protected.pdf');
    download.textContent = 'Download PDF';
    download.hidden = false;
    status.textContent = unlockMode
      ? 'Password removed. Ready to download.'
      : 'PDF protected with AES-256 encryption. Ready to download.';
  } catch (err) {
    status.textContent = '';
    errorBox.textContent = err?.message || (unlockMode ? 'Could not unlock this PDF.' : 'Could not protect this PDF.');
  } finally {
    source.disabled = clearBtn.disabled = false;
    updateRunEnabled();
  }
});

initMode();
