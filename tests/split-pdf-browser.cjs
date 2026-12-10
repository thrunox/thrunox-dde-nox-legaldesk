const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdirSync, mkdtempSync, readFileSync, writeFileSync, truncateSync, rmSync } = require('node:fs');
const { tmpdir, cpus, totalmem } = require('node:os');
const { join } = require('node:path');

const engine = process.env.NOX_SPLIT_BROWSER === 'webkit' ? webkit : chromium;
const base = process.env.NOX_TEST_URL || 'http://127.0.0.1:8000';
const evidence = process.env.NOX_SPLIT_EVIDENCE_DIR;
const workspace = '/nox/split-pdf/';
const phase = page => page.locator('#sp-main').getAttribute('data-state');
const btn = (page, name) => page.getByRole('button', { name, exact: true });
const text = (buffer) => execFileSync('pdftotext', ['-','-'], { input: buffer, encoding: 'utf8' });
const identifiers = buffer => [...text(buffer).matchAll(/NOX_SOURCE_(\d{3})/g)].map(match => +match[1]);
const range = (from,to) => Array.from({length: to - from + 1}, (_,i) => i + from);
const shots = (page,name) => evidence && page.screenshot({path:join(evidence,name),animations:'disabled'});
const state = (page, value) => page.locator('#sp-main[data-state="' + value + '"]').waitFor({state:'visible'});
const input = (page, buffer, name = 'Agreement.pdf') => page.locator('#sp-file').setInputFiles({name,mimeType:'application/pdf',buffer:Buffer.from(buffer)});
const open = (page,suffix = '') => page.goto(base + workspace + suffix);

async function download(page, element) {
  const [file] = await Promise.all([page.waitForEvent('download'),element.click()]);
  assert.equal(await file.failure(), null);
  return {name:file.suggestedFilename(),data:readFileSync(await file.path())};
}

async function checkOutputs(page, expected) {
  await btn(page,'Split PDF').click();
  await state(page,'success');
  const links = page.locator('#sp-output-list a[download]');
  assert.equal(await links.count(), expected.length);
  const files = [];
  for (const [index, pages] of expected.entries()) {
    const link = links.nth(index);
    const filename = await link.getAttribute('download');
    const file = await download(page, link);
    assert.deepEqual(identifiers(file.data), pages);
    if (engine === webkit) assert([filename, filename.replaceAll(' ', '_')].includes(file.name), file.name);
    else assert.equal(file.name, filename);
    files.push({...file, name:filename});
  }
  return files;
}

async function verifyZip(page, files, unzipSync, scratch) {
  await page.locator('#sp-zip-name').fill('परिणाम.pdf');
  await btn(page,'Prepare ZIP').click();
  const archive = await download(page, page.getByRole('link',{name:'Download All as ZIP'}));
  assert.equal(archive.name, 'परिणाम.pdf.zip');
  const members = unzipSync(new Uint8Array(archive.data));
  assert.deepEqual(Object.keys(members), files.map(file=>file.name));
  for (const {name,data} of files) assert(Buffer.from(members[name]).equals(data), name);
  const path = join(scratch,'result.zip');
  writeFileSync(path, archive.data);
  execFileSync('python3',['-m','zipfile','-t',path]);
}

async function monitor(context) {
  const network = [];
  const errors = [];
  const warnings = [];
  context.on('request', request => network.push({url:request.url(), method:request.method(), body:request.postData()}));
  context.on('page', page => {
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400 && !response.url().endsWith('/favicon.ico')) errors.push(response.status() + ' ' + response.url()); });
    page.on('console', message => {
      if (message.type()==='warning' || message.type()==='error') warnings.push(message.text());
    });
  });
  await context.addInitScript(() => {
    const NativeWorker = window.Worker;
    const audit = {active:0,created:0,terminated:0,urls:0,revoked:0};
    window.splitAudit = audit;
    window.Worker = class extends NativeWorker {
      constructor(...args) { super(...args); audit.active++; audit.created++; }
      terminate() {
        if (!this.closed) { audit.active--; audit.terminated++; this.closed = true; }
        return super.terminate();
      }
    };
    const create = URL.createObjectURL;
    const revoke = URL.revokeObjectURL;
    URL.createObjectURL = object => {audit.urls++; return create(object);};
    URL.revokeObjectURL = url => {audit.revoked++; return revoke(url);};
  });
  return (checkErrors = true) => {
    assert(network.every(({url, method, body}) => (url.startsWith(base + '/') && method==='GET' && body===null) || url.startsWith('blob:')), JSON.stringify(network));
    assert(network.every(({url}) => !decodeURIComponent(url).includes('NOX_SOURCE_') && !decodeURIComponent(url).includes('CONFIDENTIAL_')));
    assert(warnings.every(message => !/NOX_SOURCE_|CONFIDENTIAL_/.test(message)), JSON.stringify(warnings));
    if (checkErrors) assert.deepEqual(errors,[]);
    return network;
  };
}

async function main() {
  const { PDFDocument, PDFName, PDFHexString, degrees } = await import('../public/nox/split-pdf/vendor/pdf-lib-1.17.1.js');
  const { unzipSync } = await import('../public/nox/split-pdf/vendor/fflate-0.8.3.js');
  const scratch = mkdtempSync(join(tmpdir(),'nox-split-test-'));
  const browser = await engine.launch({executablePath:process.env.NOX_CHROMIUM || undefined});
  if (evidence) mkdirSync(evidence,{recursive:true});
  const pageId = number => 'NOX_SOURCE_' + String(number).padStart(3,'0');
  const newPdf = async count => {
    const pdf = await PDFDocument.create();
    for (let number = 1; number <= count; number++) {
      const page = pdf.addPage(number === 2 ? [842,595] : [595,842]);
      page.drawText(pageId(number), {x:45,y:page.getHeight()-80,size:24});
      if (number === 2) {
        page.setRotation(degrees(90));
        page.setCropBox(12, 6, 817, 570);
        page.setTrimBox(22, 16, 795, 555);
      }
      if (evidence && number <= 12) {
        page.drawText('FICTIONAL AGREEMENT PACKET', {x:45,y:page.getHeight()-113,size:13});
        page.drawLine({start:{x:45,y:page.getHeight()-135},end:{x:460,y:page.getHeight()-135},thickness:1});
        for (let i=0;i<13;i++) page.drawText(
          'Fictional legal sample. Prepared solely for interface and output verification.',
          {x:45,y:page.getHeight()-163-i*17,size:9});
      }
    }
    return pdf;
  };
  const fixture = async (count, mutate) => {
    const doc = await newPdf(count);
    if (mutate) await mutate(doc);
    return Buffer.from(await doc.save());
  };
  const signedFixture = async certify => {
    const doc = await newPdf(2);
    const ctx = doc.context;
    const signature = ctx.obj({Type:'Sig',Filter:'Adobe.PPKLite',SubFilter:'adbe.pkcs7.detached',
      ByteRange:[0,1111111111,2222222222,3333333333],Contents:PDFHexString.of('0'.repeat(16384))});
    const ref = ctx.register(signature);
    const field = ctx.register(ctx.obj({FT:'Sig',T:PDFHexString.fromText('Signature fixture'),V:ref}));
    doc.catalog.set(PDFName.of('AcroForm'), ctx.obj({Fields:[field],SigFlags:3}));
    if (certify) {
      signature.set(PDFName.of('Reference'), ctx.obj([{Type:'SigRef',TransformMethod:'DocMDP',TransformParams:{Type:'TransformParams',P:2,V:'1.2'}}]));
      doc.catalog.set(PDFName.of('Perms'),ctx.obj({DocMDP:ref}));
    }
    const ascii = Buffer.from(await doc.save({useObjectStreams:false})).toString('latin1');
    const placeholder = '<' + '0'.repeat(16384) + '>';
    const start = ascii.indexOf(placeholder);
    assert(start > 0);
    const end = start + placeholder.length;
    const padded = n => String(n).padStart(10,'0');
    const withRange = ascii.replace('1111111111 2222222222 3333333333',padded(start)+' '+padded(end)+' '+padded(ascii.length-end));
    assert.notEqual(ascii, withRange);
    writeFileSync(join(scratch,'signed-bytes'),Buffer.from(withRange.slice(0,start)+withRange.slice(end),'latin1'));
    execFileSync('openssl',['cms','-sign','-binary','-md','sha256','-nosmimecap','-in',join(scratch,'signed-bytes'),
      '-signer',join(scratch,'cert.pem'),'-inkey',join(scratch,'key.pem'),'-outform','DER','-out',join(scratch,'signature.der')]);
    execFileSync('openssl',['cms','-verify','-binary','-noverify','-inform','DER','-in',join(scratch,'signature.der'),
      '-content',join(scratch,'signed-bytes'),'-out',join(scratch,'verified-cms')],{stdio:'ignore'});
    const hexadecimal = readFileSync(join(scratch,'signature.der')).toString('hex');
    assert(hexadecimal.length < 16384);
    return Buffer.from(withRange.slice(0,start)+'<'+hexadecimal.padEnd(16384,'0')+'>'+withRange.slice(end),'latin1');
  };
  try {
    const context = await browser.newContext({viewport:{width:1440,height:950},acceptDownloads:true,reducedMotion:'reduce'});
    const audit = await monitor(context);
    const cachedModules = new Set(['/nox/pdf-local.js', workspace + 'processing.js', workspace + 'view.js']);
    await context.route(url => cachedModules.has(url.pathname) && !url.search, route => route.fulfill({
      status: 200,
      contentType: 'text/javascript',
      body: '// Represents a cached copy from before the current PDF workspace release.',
    }));
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const before = await fixture(12);
    const original = Buffer.from(before);
    const landingStart = Date.now();
    await open(page);
    await btn(page,'Select PDF file').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await shots(page,'01-landing.png');
    assert((await audit()).every(request=>!request.url.includes('/vendor/')));
    console.log('Browser',browser.version(),process.platform,process.arch,'CPUs',cpus().length,'RAM bytes',totalmem());
    console.log('Landing ready including local fonts ms',Date.now()-landingStart,
      'resource bytes',await page.evaluate(()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].reduce((sum,entry)=>sum+entry.encodedBodySize,0)));
    const [picker] = await Promise.all([page.waitForEvent('filechooser'),btn(page,'Select PDF file').click()]);
    const intakeStart = Date.now();
    await picker.setFiles({name:'Service Agreement and Annexures.pdf',mimeType:'application/pdf',buffer:before});
    await state(page,'ready');
    await page.locator('.sp-thumb canvas').first().waitFor();
    console.log('12-page source bytes',before.length,'first thumbnail ms',Date.now()-intakeStart);

    await btn(page,'Split after page 4').focus();
    await page.keyboard.press('Space');
    await btn(page,'Split after page 8').click();
    assert.equal(await page.locator('#sp-count').textContent(),'3');
    await btn(page,'Undo').click();
    assert.equal(await page.locator('#sp-count').textContent(),'2');
    await btn(page,'Redo').click();
    assert.equal(await page.locator('#sp-count').textContent(),'3');
    await page.locator('#sp-output-details summary').click();
    await page.locator('#sp-output-plan li').last().waitFor();
    await shots(page,'02-desktop-workspace.png');
    await page.locator('#sp-output-plan li').nth(1).getByRole('button',{name:/Preview planned/}).click();
    await page.locator('#sp-preview-paper canvas').waitFor();
    await page.getByText('Page 1 of 4 · source page 5',{exact:true}).waitFor();
    await btn(page,'Next').click();
    await page.getByText('Page 2 of 4 · source page 6',{exact:true}).waitFor();
    await page.keyboard.press('Escape');
    await page.locator('#sp-source-preview').click();
    await page.locator('#sp-preview-paper canvas').waitFor();
    await btn(page,'Next').click();
    await page.getByText('Page 2 of 12',{exact:true}).waitFor();
    await btn(page,'Zoom in').click();
    await btn(page,'Fit width').click();
    await page.keyboard.press('Escape');
    assert(await page.locator('#sp-preview').isHidden());

    await btn(page,'Replace PDF').click();
    await page.getByRole('dialog',{name:'Replace this PDF?'}).waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#sp-count').textContent(),'3');
    await btn(page,'Replace PDF').click();
    const [replacement] = await Promise.all([page.waitForEvent('filechooser'),btn(page,'Choose another PDF').click()]);
    await replacement.setFiles({name:'Wrong file.pdf',mimeType:'application/pdf',buffer:Buffer.from('wrong file')});
    await state(page,'error');
    assert.equal(await page.locator('#sp-count').textContent(),'3');
    assert.equal(await page.locator('#sp-source-name').textContent(),'Service Agreement and Annexures.pdf');
    const splitStart = Date.now();
    const generating = page.locator('#sp-results').waitFor().then(()=>Date.now()-splitStart);
    const visual = await checkOutputs(page,[range(1,4),range(5,8),range(9,12)]);
    console.log('12-page visual split ms',await generating,'including downloads and text checks ms',Date.now()-splitStart);
    const sourceDoc = await PDFDocument.load(before);
    const visualDoc = await PDFDocument.load(visual[0].data);
    for (const name of ['getMediaBox','getCropBox','getTrimBox','getRotation']) {
      assert.deepEqual(visualDoc.getPage(1)[name](),sourceDoc.getPage(1)[name]());
    }
    await page.getByRole('button',{name:'Preview '+visual[0].name}).click();
    await page.locator('#sp-preview-paper canvas').waitFor();
    await btn(page,'Close preview').click();
    const zipStart = Date.now();
    await verifyZip(page,visual,unzipSync,scratch);
    console.log('Three-file ZIP, download and verification ms',Date.now()-zipStart);
    await shots(page,'03-desktop-results.png');
    await btn(page,'Modify Split Settings').click();
    assert.equal(await page.evaluate(()=>window.splitAudit.urls-window.splitAudit.revoked),0);

    const mode = page.locator('#sp-mode');
    await mode.selectOption('fixed-count');
    await page.locator('#sp-fixed').fill('0');
    assert(await btn(page,'Split PDF').isDisabled());
    await page.locator('#sp-fixed').fill('5');
    assert.match(await page.locator('#sp-remainder').textContent(),/2/);
    await checkOutputs(page,[range(1,5),range(6,10),[11,12]]);
    await btn(page,'Modify Split Settings').click();

    await mode.selectOption('custom-ranges');
    await btn(page,'Add range').click();
    await page.getByLabel('From, range 2').fill('2');
    await page.getByLabel('To, range 2').fill('4');
    assert(await btn(page,'Split PDF').isDisabled());
    await page.getByLabel('Allow duplicated pages across files').check();
    assert.equal(await page.locator('#sp-included').textContent(),'4');
    assert(await btn(page,'Split PDF').isEnabled());
    await checkOutputs(page,[[1,2,3],[2,3,4]]);
    await btn(page,'Modify Split Settings').click();
    await page.getByLabel('From, range 2').fill('6');
    assert(await btn(page,'Split PDF').isDisabled());
    await page.getByLabel('From, range 2').fill('7');
    await page.getByLabel('To, range 2').fill('9');
    await page.getByLabel('Output name, range 2').fill('अनुलग्नक');
    await btn(page,'Move up range 2').click();
    const custom = await checkOutputs(page,[range(7,9),range(1,3)]);
    assert.equal(custom[0].name,'अनुलग्नक.pdf');
    await btn(page,'Modify Split Settings').click();

    await mode.selectOption('extract');
    assert(await btn(page,'Split PDF').isDisabled());
    await btn(page,'Select page 9').click();
    await btn(page,'Select page 2').click();
    await btn(page,'Select page 5').click();
    await checkOutputs(page,[[2,5,9]]);
    await btn(page,'Modify Split Settings').click();
    await page.locator('#sp-extract-format').selectOption('individual');
    await checkOutputs(page,[[2],[5],[9]]);
    await btn(page,'Modify Split Settings').click();
    await btn(page,'Deselect all').click();
    await btn(page,'Select range').click();
    const dialog = page.getByRole('dialog',{name:'Select a page range'});
    await dialog.getByLabel('From').fill('3');
    await dialog.getByLabel('To').fill('4');
    await btn(page,'Add to selection').click();
    assert.equal(await page.locator('#sp-included').textContent(),'2');
    await btn(page,'Invert').click();
    assert.equal(await page.locator('#sp-included').textContent(),'10');
    await btn(page,'Odd pages').click();
    assert.equal(await page.locator('#sp-included').textContent(),'6');

    await mode.selectOption('every-page');
    await checkOutputs(page,range(1,12).map(page=>[page]));
    await btn(page,'Modify Split Settings').click();
    await input(page,await fixture(11));
    await state(page,'ready');
    await mode.selectOption('odd-even');
    await page.locator('#sp-parity').selectOption('odd');
    assert.equal(await page.locator('#sp-included').textContent(),'6');
    await checkOutputs(page,[[1,3,5,7,9,11]]);
    await btn(page,'Modify Split Settings').click();
    await page.locator('#sp-parity').selectOption('even');
    assert.equal(await page.locator('#sp-included').textContent(),'5');
    await checkOutputs(page,[[2,4,6,8,10]]);
    await btn(page,'Modify Split Settings').click();
    await page.locator('#sp-parity').selectOption('both');
    await checkOutputs(page,[[1,3,5,7,9,11],[2,4,6,8,10]]);
    assert(Buffer.from(before).equals(original));
    await btn(page,'Modify Split Settings').click();
    await input(page,await fixture(1));
    await state(page,'ready');
    assert(await btn(page,'Split PDF').isDisabled());
    assert.equal(await page.locator('.sp-cut:visible').count(),0);
    await mode.selectOption('odd-even');
    await page.locator('#sp-parity').selectOption('even');
    assert(await btn(page,'Split PDF').isDisabled());
    await page.locator('#sp-parity').selectOption('both');
    await checkOutputs(page,[[1]]);
    assert(await page.locator('#sp-zip').isHidden());
    console.log('All 6 modes passed exact printed page identity, ordering, and output downloads.');

    await open(page);
    execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-subj','/CN=NOX Test Fixture',
      '-days','1','-keyout',join(scratch,'key.pem'),'-out',join(scratch,'cert.pem')],{stdio:'ignore'});
    const path = join(scratch,'protected.pdf');
    execFileSync('python3',['-c',
      'from reportlab.pdfgen import canvas\nfrom reportlab.lib.pdfencrypt import StandardEncryption\nimport sys\nc = canvas.Canvas(sys.argv[1], encrypt=StandardEncryption(sys.argv[2], ownerPassword="owner", canModify=0, canCopy=0, canAnnotate=0))\nc.drawString(40, 800, "restricted fixture")\nc.save()',
      path,'open-password']);
    const passwordProtected = readFileSync(path);
    execFileSync('python3',['-c',
      'from reportlab.pdfgen import canvas\nfrom reportlab.lib.pdfencrypt import StandardEncryption\nimport sys\nc = canvas.Canvas(sys.argv[1], encrypt=StandardEncryption("", ownerPassword="owner", canModify=0, canCopy=0, canAnnotate=0))\nc.drawString(40, 800, "restricted fixture")\nc.save()',
      path]);
    const restricted = readFileSync(path);
    const annotationFixture = await fixture(2, doc => {
      const p = doc.getPage(0);
      p.node.set(PDFName.of('Annots'),doc.context.obj([{Type:'Annot',Subtype:'Link',Rect:[20,20,40,40],Dest:[p.ref,'Fit']}]));
    });
    for (const [buffer, expected] of [
      [Buffer.from('not a pdf'),/Invalid PDF file/],
      [before.subarray(0,100),/Damaged PDF structure/],
      [Buffer.from('%PDF-1.7\ninvalid stream\n%%EOF\n'),/Damaged PDF structure/],
      [await signedFixture(true),/DocMDP certification/],
      [await fixture(2,doc => {
        const field = doc.context.register(doc.context.obj({FT:'Sig', T:PDFHexString.fromText('Empty signature field')}));
        doc.catalog.set(PDFName.of('AcroForm'),doc.context.obj({Fields:[field]}));
      }),/contains a signature field/],
      [await fixture(2, doc => { doc.getForm().createTextField('Important').addToPage(doc.getPage(0)); }),/interactive form/],
      [await fixture(2, doc => { doc.catalog.set(PDFName.of('AcroForm'),doc.context.obj({Fields:[],XFA:PDFHexString.fromText('synthetic')})); }),/interactive form/],
      [await fixture(2, doc => doc.attach(new Uint8Array([1]),'example.txt')),/embedded files/],
      [annotationFixture,/annotations or links/],
      [await fixture(2,doc=>doc.addJavaScript('Sentinel','globalThis.NOX_PROBE = true;')),/document actions/],
      [await fixture(1,doc=>doc.getPage(0).setMediaBox(0,0,20001,595)),/page exceeds/],
      [await fixture(1,doc=>doc.context.register(doc.context.stream(new Uint8Array([0]), {Subtype:'Image',Width:6000,Height:6000}))),/embedded image exceeds/],
      [await fixture(301),/1 to 300 pages/],
    ]) {
      await input(page,buffer);
      await state(page,'error');
      assert.match(await page.locator('#sp-error').textContent(),expected);
      assert(await page.locator('#sp-results').isHidden());
    }

    await input(page,passwordProtected);
    await page.getByRole('dialog',{name:'Password required'}).getByLabel('PDF password').fill('open-password');
    await btn(page,'Unlock PDF').click();
    const ownerDialog = page.getByRole('dialog',{name:'Owner password required'});
    await ownerDialog.getByRole('button',{name:'Cancel',exact:true}).click();
    await state(page,'error');
    assert.match(await page.locator('#sp-error').textContent(),/owner \/ permissions password/);
    await input(page,restricted);
    await ownerDialog.getByLabel('PDF password').fill('owner');
    await btn(page,'Unlock PDF').click();
    await state(page,'ready');
    await mode.selectOption('odd-even');
    await btn(page,'Split PDF').click();
    const review = page.getByRole('dialog',{name:'Review document protection'});
    await review.getByRole('button',{name:'Cancel',exact:true}).click();
    await state(page,'cancelled');

    const signed = await signedFixture(false);
    const originalSigned = Buffer.from(signed);
    await input(page,signed);
    await state(page,'ready');
    await btn(page,'Split after page 1').click();
    await btn(page,'Split PDF').click();
    await review.getByRole('button',{name:'Cancel',exact:true}).click();
    await state(page,'cancelled');
    await btn(page,'Split PDF').click();
    await review.getByRole('checkbox').check();
    await review.getByRole('button',{name:'Continue',exact:true}).click();
    await state(page,'success');
    const unsigned = await download(page,page.locator('#sp-output-list a[download]').first());
    assert.deepEqual(identifiers(unsigned.data),[1]);
    assert(!unsigned.data.includes(Buffer.from('/ByteRange')));
    assert(signed.equals(originalSigned));

    const oversized = join(scratch,'oversized.pdf');
    writeFileSync(oversized,'%PDF-1.7');
    truncateSync(oversized,50_000_001);
    await page.locator('#sp-file').setInputFiles(oversized);
    await state(page,'error');
    assert.match(await page.locator('#sp-error').textContent(),/50.00 MB/);
    assert(await page.locator('#sp-results').isHidden());

    const bookmarked = await fixture(2, doc => {
      const ctx = doc.context;
      const head = ctx.register(ctx.obj({Type:'Outlines', Count:1}));
      const child = ctx.register(ctx.obj({Title:PDFHexString.fromText('Section 1'), Parent:head, Dest:[doc.getPage(0).ref,'Fit']}));
      const tree=ctx.lookup(head);
      tree.set(PDFName.of('First'),child);
      tree.set(PDFName.of('Last'),child);
      doc.catalog.set(PDFName.of('Outlines'),head);
    });
    await input(page,bookmarked);
    await state(page,'ready');
    await btn(page,'Split after page 1').click();
    assert(await btn(page,'Split PDF').isDisabled());
    await page.getByLabel('Continue with these document limitations').check();
    await checkOutputs(page,[[1],[2]]);
    assert.equal(await page.evaluate(()=>Boolean(globalThis.NOX_PROBE)),false);
    console.log('Signed and certified CMS fixtures, restrictions, structures, forms, scripts, links and limits passed.');

    if (engine === chromium) {
      const canvasSource = await browser.newPage();
      await canvasSource.setContent('<meta charset=utf-8><div style="font:48px Noto Sans Devanagari">अनुबंध कार्यालय</div>');
      const hindi = await canvasSource.pdf({tagged:false});
      await canvasSource.close();
      assert.match(text(hindi),/अनुबंध/);
      await open(page);
      await input(page,hindi,'हिंदी.pdf');
      await state(page,'ready');
      await mode.selectOption('every-page');
      const review = page.getByLabel('Continue with these document limitations');
      if (await review.isVisible()) await review.check();
      await btn(page,'Split PDF').click();
      await state(page,'success');
      const hindiOutput = await download(page,page.locator('#sp-output-list a[download]').first());
      assert.equal(text(hindiOutput.data),text(hindi));
      assert.match(hindiOutput.name,/हिंदी/);
    }

    await open(page);
    const imageDocument = await PDFDocument.create();
    {
      const doc = imageDocument;
      doc.addPage([595,842]);
      const image = await doc.embedPng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+bGioAAAAASUVORK5CYII=','base64'));
      doc.getPage(0).drawImage(image,{x:30,y:30,width:130,height:120});
    }
    await input(page,await imageDocument.save());
    await state(page,'ready');
    await mode.selectOption('every-page');
    const scanOutputs = await checkOutputs(page,[[]]);
    const scanDocument=await PDFDocument.load(scanOutputs[0].data);
    assert.equal(scanDocument.getPageCount(),1);
    const xObjects=scanDocument.getPage(0).node.Resources().lookup(PDFName.of('XObject'));
    assert(xObjects.keys().length >= 1);

    if (engine === chromium) {
      await open(page);
      await page.locator('#sp-drop').evaluate((drop, bytes) => {
        const transfer = new DataTransfer();
        transfer.items.add(new File([new Uint8Array(bytes)], 'Fictional drop.pdf', {type:'application/pdf'}));
        drop.dispatchEvent(new DragEvent('drop', {bubbles:true,dataTransfer:transfer}));
      }, [...before]);
      await state(page,'ready');
      await page.getByText('Fictional drop.pdf',{exact:true}).waitFor();
    }
    await open(page);
    const large = await fixture(300);
    const largeStart = Date.now();
    await input(page,large,'CONFIDENTIAL_300-page.pdf');
    await state(page,'ready');
    await page.locator('.sp-thumb canvas').first().waitFor();
    const firstThumbnail = Date.now()-largeStart;
    const scrollStart = Date.now();
    await page.locator('#sp-jump-value').fill('280');
    await btn(page,'Go').click();
    await page.getByRole('button',{name:'Preview page 280', exact:true}).locator('canvas').waitFor();
    assert(await page.locator('.sp-thumb canvas').count() < 80);
    const memory = await page.evaluate(()=>performance.memory ? performance.memory.usedJSHeapSize : null);
    console.log('300-page source bytes',large.length,'first thumbnail ms',firstThumbnail,'jump to page 280 thumbnail ms',Date.now()-scrollStart,'main JS heap bytes',memory);
    await mode.selectOption('every-page');
    await btn(page,'Split PDF').click();
    await state(page,'processing');
    await btn(page,'Cancel processing').click();
    await state(page,'cancelled');
    assert.equal(await page.locator('#sp-count').textContent(),'300');
    assert(await page.locator('#sp-results').isHidden());
    await mode.selectOption('fixed-count');
    await page.locator('#sp-fixed').fill('100');
    const largeSplit = Date.now();
    await checkOutputs(page,[range(1,100),range(101,200),range(201,300)]);
    console.log('300-page split into three files, downloads and text checks ms',Date.now()-largeSplit);
    await btn(page,'Modify Split Settings').click();
    await btn(page,'Clear workspace').click();
    await page.getByRole('dialog',{name:'Clear this workspace?'}).getByRole('button',{name:'Clear workspace'}).click();
    await state(page,'empty');
    await page.waitForFunction(()=>window.splitAudit.active===0);
    assert.equal(await page.evaluate(()=>window.splitAudit.urls-window.splitAudit.revoked),0);
    assert.deepEqual(await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length})),{local:0,session:0});
    audit();
    await context.close();

    for (const width of [320,375,390,768,1024,1440]) {
      const mobile = width < 1024;
      const responsive = await browser.newContext({viewport:{width,height:850},hasTouch:mobile,
        isMobile: engine === webkit && mobile, acceptDownloads:true,reducedMotion:'reduce'});
      const p = await responsive.newPage();
      await open(p);
      await input(p,before);
      await state(p,'ready');
      await p.locator('.sp-thumb canvas').first().waitFor();
      const cut = btn(p,'Split after page 1');
      if (mobile) await cut.tap();
      else await cut.click();
      assert.equal(await p.locator('#sp-count').textContent(),'2');
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
      if (width === 390) {
        await p.evaluate(()=>window.scrollTo(0,0));
        await shots(p,'04-mobile-settings.png');
        if (evidence) {
          await p.locator('#sp-pages-title').evaluate(heading => heading.scrollIntoView({block:'start',behavior:'instant'}));
          await p.locator('.sp-thumb[data-index="3"] canvas').waitFor();
          await shots(p,'05-mobile-workspace.png');
        }
        await checkOutputs(p,[[1],range(2,12)]);
        await shots(p,'06-mobile-results.png');
      }
      await responsive.close();
    }
    console.log('Responsive interaction and width passed at 320, 375, 390, 768, 1024 and 1440px.');

    const navigation = await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
    const legacy = await navigation.newPage();
    await legacy.goto(base+'/nox/#tool-split');
    await legacy.waitForURL('**'+workspace);
    await legacy.goto(base+'/nox/#tool-merge');
    await legacy.locator('#noxMobileFile').setInputFiles([
      {name:'First.pdf',mimeType:'application/pdf',buffer:await fixture(1)},
      {name:'Second.pdf',mimeType:'application/pdf',buffer:await fixture(2)},
    ]);
    await btn(legacy,'Generate PDF').click();
    await legacy.waitForURL('**/#document-ready');
    const merged = await download(legacy,legacy.getByRole('link',{name:'Download PDF',exact:true}));
    assert.deepEqual(identifiers(merged.data),[1,1,2]);
    await legacy.goto(base+'/nox/#nox-tools');
    await legacy.getByRole('link',{name:/Split PDF/,exact:false}).click();
    await legacy.waitForURL('**'+workspace);
    console.log('Old Split URL, actual toolkit navigation, and Merge PDF output regression passed.');
    await navigation.close();
  } finally {
    await browser.close();
    rmSync(scratch,{recursive:true,force:true});
  }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
