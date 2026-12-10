import createQpdf from './vendor/qpdf-12.4.2/qpdf.js';

const input = '/document.pdf';
const passwordPath = '/credential';
const output = '/unlocked.pdf';

// The caller terminates this dedicated worker after every attempt. Captured qpdf
// output may include filenames or credentials and must never reach the UI or console.
export async function authenticate(bytes, credential) {
  let stdout = [];
  let stderr = [];
  const qpdf = await createQpdf({
    locateFile: () => new URL('./vendor/qpdf-12.4.2/qpdf.wasm', import.meta.url).href,
    print: line => stdout.push(line),
    printErr: line => stderr.push(line),
    onAbort: () => {},
  });
  // Encrypt dictionaries are verified by the native qpdf security handler.
  // A password file also avoids interpolating passwords into qpdf arguments.
  const secret = new TextEncoder().encode(credential);
  if (secret.length > 1024 || /[\r\n\0]/.test(credential)) return {error: 'password'};
  qpdf.FS.writeFile(input, bytes);
  qpdf.FS.writeFile(passwordPath, secret);
  secret.fill(0);
  const args = ['--suppress-recovery', '--password-file=' + passwordPath, input];
  try {
    const status = qpdf.callMain([...args, '--json=2', '--json-key=encrypt']);
    if (status !== 0) {
      const diagnostic = stderr.join(' ');
      if (/invalid password/i.test(diagnostic)) return {error: 'password'};
      if (/unsupported|unknown encryption|encryption filter|encryption dictionary|crypt filter|invalid encryption/i.test(diagnostic)) return {error: 'encryption'};
      return {error: 'damaged'};
    }
    const {encrypt} = JSON.parse(stdout.join('\n'));
    const {encrypted, userpasswordmatched, ownerpasswordmatched, capabilities} = encrypt;
    const permissionNames = ['accessibility', 'extract', 'modify', 'modifyannotations', 'modifyassembly',
      'modifyforms', 'modifyother', 'printhigh', 'printlow'];
    if (!encrypted || !(userpasswordmatched || ownerpasswordmatched) ||
        !permissionNames.every(name => typeof capabilities?.[name] === 'boolean')) return {error: 'encryption'};
    stdout = [];
    stderr = [];
    const statusWrite = qpdf.callMain([...args, '--decrypt', output]);
    if (statusWrite !== 0) return {error: 'damaged'};
    return {bytes: qpdf.FS.readFile(output), security: {
      encrypted: true,
      credential: ownerpasswordmatched ? 'owner' : 'open',
      permissions: capabilities,
      editingRestricted: permissionNames.some(name => !capabilities[name]),
    }};
  } finally {
    stdout.length = stderr.length = 0;
    qpdf.FS.unlink(passwordPath);
    qpdf.FS.unlink(input);
  }
}
