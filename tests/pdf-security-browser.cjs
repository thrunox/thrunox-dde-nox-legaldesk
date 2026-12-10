const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');

const base = process.env.NOX_TEST_URL || 'http://127.0.0.1:8000';
const baseline = process.env.NOX_BEFORE_URL;
const evidence = process.env.NOX_SECURITY_EVIDENCE;
const qpdf = process.env.NOX_QPDF || 'qpdf';
const openPassword = 'NOX_SYNTHETIC_OPEN_82';
const ownerPassword = 'NOX_SYNTHETIC_OWNER_91';
const wrongPassword = 'NOX_WRONG_PASSWORD_24';
const contentMarker = 'NOX_PRIVATE_PAGE_64';
const filenameMarker = 'NOX_PRIVATE_FILENAME';
const privacy = 'Your files stay on your device. No documents are stored on our servers.';
const action = (page, name) => page.getByRole('button', {name, exact: true});
const dialog = (page, name) => page.getByRole('dialog', {name, exact: true});
const phase = (page, state) => page.locator('#sp-main[data-state="' + state + '"]').waitFor();
const input = (page, id, fixture, name = filenameMarker + '.pdf') =>
  page.locator(id).setInputFiles({buffer: fixture, mimeType: 'application/pdf', name});

async function main() {
  const {PDFDocument, PDFName, PDFHexString} = await import('../public/nox/split-pdf/vendor/pdf-lib-1.17.1.js');
  const scratch = mkdtempSync(join(tmpdir(), 'nox-security-'));
  const make = async ({signed, level, field, image, stamp} = {}) => {
    const pdf = await PDFDocument.create();
    for (const id of [1, 2]) {
      const page = pdf.addPage([420, 595]);
      if (image) {
        const png = await pdf.embedPng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=', 'base64'));
        page.drawImage(png, {x: 20, y: 20, width: 300, height: 440});
      } else {
        page.drawText(contentMarker + '_' + id, {x: 24, y: 500, size: 14});
        if (stamp) page.drawText('INDIA NON JUDICIAL e-Stamp Certificate', {x: 24, y: 475, size: 13});
      }
    }
    if (signed || level || field) {
      const {context} = pdf;
      const signature = context.obj({Type: 'Sig', ByteRange: [0, 100, 200, 50], Contents: PDFHexString.of('1234')});
      const signatureRef = context.register(signature);
      const formField = context.register(context.obj({FT: 'Sig', T: PDFHexString.fromText('Synthetic signature'), V: signatureRef}));
      pdf.catalog.set(PDFName.of('AcroForm'), context.obj({Fields: [formField], SigFlags: 3}));
      if (level) pdf.catalog.set(PDFName.of('Perms'), context.obj({DocMDP: signatureRef}));
      if (level || field) signature.set(PDFName.of('Reference'), context.obj([{
        Type: 'SigRef', TransformMethod: field ? 'FieldMDP' : 'DocMDP',
        TransformParams: field ? {Action: 'All'} : {P: level},
      }]));
    }
    return Buffer.from(await pdf.save({useObjectStreams: false}));
  };
  const encrypt = (fixture, user, options = []) => {
    const original = join(scratch, 'original.pdf');
    const encrypted = join(scratch, 'encrypted.pdf');
    writeFileSync(original, fixture);
    execFileSync(qpdf, [original, '--encrypt', user, ownerPassword, '256', ...options, '--', encrypted]);
    return readFileSync(encrypted);
  };

  const plain = await make();
  const signed = await make({signed: true});
  const certified = await make({level: 2});
  const fieldMdp = await make({field: true});
  const unknownMdp = await make({level: 4});
  const scanned = await make({image: true});
  const stamped = await make({stamp: true});
  const encrypted = encrypt(plain, openPassword);
  const restricted = encrypt(plain, openPassword, ['--extract=n', '--modify=none']);
  const overlap = encrypt(await make({signed: true, stamp: true}), openPassword, ['--extract=n']);
  const corrupt = Buffer.from('%PDF-1.7\ninvalid\n%%EOF\n');
  const unsupported = Buffer.from(encrypted.toString('latin1').replace('/Filter /Standard', '/Filter /AdobePub'), 'latin1');
  assert(!encrypted.equals(unsupported));
  const originals = new Map([plain, signed, certified, fieldMdp, unknownMdp, scanned, stamped, encrypted, restricted, overlap, corrupt, unsupported]
    .map(fixture => [fixture, Buffer.from(fixture)]));

  const browser = await chromium.launch({executablePath: process.env.NOX_CHROMIUM || undefined});
  const requests = [];
  const consoleMessages = [];
  const pageErrors = [];
  const snapshot = async (page, name) => {
    if (!evidence) return;
    mkdirSync(evidence, {recursive: true});
    await page.screenshot({path: join(evidence, name), animations: 'disabled'});
  };
  const split = async (page, fixture) => {
    await page.goto(base + '/nox/split-pdf/');
    await input(page, '#sp-file', fixture);
  };
  const password = async (page, title, value) => {
    const modal = dialog(page, title);
    await modal.getByLabel('PDF password').fill(value);
    await action(modal, 'Unlock PDF').click();
  };
  const makeSplitPlan = async page => {
    await phase(page, 'ready');
    await action(page, 'Split after page 1').click();
  };
  const reviewOutput = async (page, warnings) => {
    const review = dialog(page, 'Review document protection');
    await review.waitFor();
    for (const text of warnings) assert.match(await review.innerText(), text);
    assert(await action(review, 'Continue').isDisabled());
    await review.getByRole('checkbox').check();
    await action(review, 'Continue').click();
  };
  const download = async (page, link, expectedPages, name = 'result.pdf') => {
    const pending = page.waitForEvent('download');
    await link.click();
    const data = readFileSync(await (await pending).path());
    const path = join(scratch, name);
    writeFileSync(path, data);
    execFileSync(qpdf, ['--check', path]);
    const info = execFileSync('pdfinfo', [path], {encoding: 'utf8'});
    assert.match(info, new RegExp('Pages:\\s+' + expectedPages + '\\b'));
    assert.match(info, /Encrypted:\s+no/);
    assert(!data.includes(Buffer.from('/ByteRange')));
    return path;
  };

  try {
    const context = await browser.newContext({viewport: {width: 1440, height: 960}, acceptDownloads: true, serviceWorkers: 'block'});
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    context.on('request', request => requests.push({url: request.url(), method: request.method(), body: request.postData()}));
    page.on('console', message => consoleMessages.push(message.text()));
    page.on('pageerror', error => pageErrors.push(error.message));

    if (baseline && evidence) {
      const previous = await browser.newPage({viewport: {width: 1440, height: 960}});
      await previous.goto(baseline + '/nox/split-pdf/');
      await input(previous, '#sp-file', signed);
      await phase(previous, 'error');
      await snapshot(previous, 'before-desktop-signed.png');
      await previous.setViewportSize({width: 390, height: 844});
      await previous.goto(baseline + '/nox/split-pdf/');
      await input(previous, '#sp-file', encrypted);
      await phase(previous, 'error');
      await snapshot(previous, 'before-mobile-password.png');
      await previous.close();
    }

    const originalPath = join(scratch, filenameMarker + '.pdf');
    writeFileSync(originalPath, plain);
    await page.goto(base + '/nox/split-pdf/');
    await page.locator('#sp-file').setInputFiles(originalPath);
    await makeSplitPlan(page);
    await action(page, 'Split PDF').click();
    await phase(page, 'success');
    await download(page, page.locator('#sp-output-list a[download]').first(), 1);
    assert(!requests.some(request => request.url.endsWith('qpdf.wasm')), 'plain PDF loaded qpdf');
    assert(readFileSync(originalPath).equals(plain), 'on-disk original changed');

    await split(page, signed);
    await makeSplitPlan(page);
    await action(page, 'Split PDF').click();
    const review = dialog(page, 'Review document protection');
    assert.match(await review.innerText(), /This document contains digital signatures/);
    await snapshot(page, 'after-desktop-signed.png');
    await page.keyboard.press('Escape');
    await phase(page, 'cancelled');
    assert.equal(await page.locator('#sp-output-list a[download]').count(), 0);

    for (const [fixture, message] of [[certified, /DocMDP certification/], [fieldMdp, /locked fields/], [unknownMdp, /could not be reliably determined/],
      [unsupported, /Unsupported encryption/], [corrupt, /Damaged PDF structure/]]) {
      await split(page, fixture);
      await phase(page, 'error');
      assert.match(await page.locator('#sp-error').innerText(), message);
      assert(await action(page, 'Select PDF file').isEnabled());
    }

    await page.goto(base + '/nox/#nox-tools');
    await page.locator('#noxOpenInspectorBtn').click();
    await input(page, '#noxFileInput', certified);
    await page.getByText(/SHA-256 .*Digital signature detected.*Certified/).waitFor();

    await split(page, encrypted);
    await password(page, 'Password required', wrongPassword);
    await page.getByText('Incorrect password. Try again.').waitFor();
    assert.equal(await dialog(page, 'Password required').getByLabel('PDF password').inputValue(), '');
    await password(page, 'Password required', openPassword);
    await makeSplitPlan(page);
    await action(page, 'Split PDF').click();
    await reviewOutput(page, [/output will be an unencrypted copy/]);
    await phase(page, 'success');
    await download(page, page.locator('#sp-output-list a[download]').first(), 1);

    await split(page, restricted);
    await password(page, 'Password required', openPassword);
    const owner = dialog(page, 'Owner password required');
    await owner.waitFor();
    await password(page, 'Owner password required', openPassword);
    await owner.getByText('This password opens the PDF. Enter the owner / permissions password to continue.').waitFor();
    await password(page, 'Owner password required', ownerPassword);
    await makeSplitPlan(page);
    assert.match(await page.locator('#sp-security').innerText(), /Encrypted.*Editing restricted/);
    await action(page, 'Split PDF').click();
    await reviewOutput(page, [/output will be an unencrypted copy/]);
    await phase(page, 'success');
    await download(page, page.locator('#sp-output-list a[download]').first(), 1);

    await split(page, scanned);
    await makeSplitPlan(page);
    assert.match(await page.locator('#sp-security').innerText(), /Likely scanned/);
    await action(page, 'Split PDF').click();
    await phase(page, 'success');
    const scannedOutput = await download(page, page.locator('#sp-output-list a[download]').first(), 1, 'scan.pdf');
    assert.match(execFileSync('pdfimages', ['-list', scannedOutput], {encoding: 'utf8'}), /image\s+1\s+1\s+rgb/);

    await split(page, stamped);
    await makeSplitPlan(page);
    assert.match(await page.locator('#sp-security').innerText(), /Potential e-stamp/);
    await action(page, 'Split PDF').click();
    await reviewOutput(page, [/Changes to this e-stamped document may affect its integrity/]);
    await phase(page, 'success');

    await split(page, plain);
    await makeSplitPlan(page);
    await page.getByLabel('This document is e-stamped').check();
    await action(page, 'Split PDF').click();
    await reviewOutput(page, [/Changes to this e-stamped document may affect its integrity/]);
    await phase(page, 'success');

    await split(page, overlap);
    await password(page, 'Password required', ownerPassword);
    await makeSplitPlan(page);
    assert.match(await page.locator('#sp-security').innerText(), /Digital signature.*Encrypted.*Editing restricted.*Potential e-stamp/);
    await action(page, 'Split PDF').click();
    await reviewOutput(page, [/digital signatures/, /e-stamped document/, /unencrypted copy/]);
    await phase(page, 'success');
    await download(page, page.locator('#sp-output-list a[download]').first(), 1);

    await page.goto(base + '/nox/organize/?mode=rotate');
    await input(page, '#org-file', signed);
    await page.getByLabel('Pages to rotate').selectOption('all');
    await action(page, 'Right 90°').click();
    await action(page, 'Save Rotated PDF').click();
    await reviewOutput(page, [/digital signatures/]);
    const rotated = await download(page, page.getByRole('link', {name: 'Download PDF', exact: true}), 2, 'rotated.pdf');
    assert.match(execFileSync('pdfinfo', [rotated], {encoding: 'utf8'}), /Page rot:\s+90/);

    await page.goto(base + '/nox/organize/?mode=extract');
    await input(page, '#org-file', encrypted);
    await password(page, 'Password required', openPassword);
    await page.getByLabel('Select original page 2').check();
    await action(page, 'Extract Selected Pages').click();
    await reviewOutput(page, [/unencrypted copy/]);
    const extracted = await download(page, page.getByRole('link', {name: 'Download PDF', exact: true}), 1, 'extract.pdf');
    assert.match(execFileSync('pdftotext', [extracted, '-'], {encoding: 'utf8'}), new RegExp(contentMarker + '_2'));

    await page.goto(base + '/nox/#tool-merge');
    await page.getByText(privacy, {exact: true}).filter({visible: true}).waitFor();
    await page.locator('#noxMobileFile').setInputFiles([
      {buffer: plain, mimeType: 'application/pdf', name: 'Normal.pdf'},
      {buffer: signed, mimeType: 'application/pdf', name: 'Signed.pdf'},
      {buffer: certified, mimeType: 'application/pdf', name: 'Certified.pdf'},
      {buffer: encrypted, mimeType: 'application/pdf', name: 'Password.pdf'},
    ]);
    await action(dialog(page, 'Password required'), 'Cancel').click();
    const list = page.locator('#noxMobileFiles');
    await list.getByText('Password required', {exact: true}).waitFor();
    assert.match(await list.innerText(), /Ready to process[\s\S]*User acknowledgement required[\s\S]*Permission restricted/);
    assert(await action(page, 'Generate PDF').isDisabled());
    await snapshot(page, 'after-desktop-mixed-merge.png');
    await action(page, 'Remove: Certified.pdf').click();
    assert(await action(page, 'Generate PDF').isDisabled());
    await action(page, 'Unlock PDF: Password.pdf').click();
    await password(page, 'Password required', openPassword);
    await action(page, 'Generate PDF').click();
    await reviewOutput(page, [/Signed.pdf/, /Password.pdf/, /digital signatures/, /unencrypted copy/]);
    const merged = await download(page, page.getByRole('link', {name: 'Download PDF', exact: true}), 6, 'merge.pdf');
    assert.match(execFileSync('pdftotext', [merged, '-'], {encoding: 'utf8'}), new RegExp(contentMarker));

    await page.setViewportSize({width: 390, height: 844});
    await split(page, encrypted);
    const mobile = dialog(page, 'Password required');
    await mobile.waitFor();
    const box = await mobile.boundingBox();
    assert(box && box.x >= 0 && box.x + box.width <= 390 && box.y >= 0 && box.y + box.height <= 844);
    assert(await mobile.getByLabel('PDF password').evaluate(input => input === document.activeElement));
    await action(mobile, 'Show password').click();
    assert.equal(await mobile.getByLabel('PDF password').getAttribute('type'), 'text');
    await action(mobile, 'Hide password').click();
    await snapshot(page, 'after-mobile-password.png');
    await action(mobile, 'Cancel').click();
    await phase(page, 'cancelled');

    const markers = [openPassword, ownerPassword, wrongPassword, contentMarker, filenameMarker, '%PDF-'];
    const stored = await page.evaluate(() => ({
      local: {...localStorage},
      session: {...sessionStorage},
    }));
    const observed = JSON.stringify([...requests, consoleMessages, stored]);
    for (const marker of markers) assert(!observed.includes(marker), 'document data or a password left the workflow');
    assert.deepEqual(pageErrors, []);
    assert(requests.some(request => request.url.endsWith('/qpdf.wasm')));
    assert(requests.every(request => request.method === 'GET' && request.body === null));
    assert(requests.every(request => request.url.startsWith(base + '/')));
    for (const [fixture, original] of originals) assert(fixture.equals(original));
    if (evidence) writeFileSync(join(evidence, 'network.json'), JSON.stringify(requests, null, 2));
    console.log('PDF security flows passed. Captured ' + requests.length + ' same-origin GET requests with no request bodies.');
  } finally {
    await browser.close();
    rmSync(scratch, {recursive: true, force: true});
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
