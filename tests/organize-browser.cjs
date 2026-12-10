const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {join} = require('node:path');
const {execFileSync} = require('node:child_process');

const base = process.env.NOX_TEST_URL || 'http://127.0.0.1:8000';
const evidence = process.env.NOX_ORGANIZE_EVIDENCE;
const useWebKit = process.env.NOX_ORGANIZE_BROWSER === 'webkit';
const path = '/nox/organize/';

(async () => {
  const {PDFDocument, PDFName, degrees} = await import('../public/nox/split-pdf/vendor/pdf-lib-1.17.1.js');
  const {unzipSync} = await import('../public/nox/split-pdf/vendor/fflate-0.8.3.js');
  async function fixture(count, type) {
    const document = await PDFDocument.create();
    for (let n = 1; n <= count; n++) {
      const page = document.addPage(n === 10 ? [760,490] : [500,660]);
      page.drawText('ORIGINAL_' + n, {x:45,y:page.getHeight()-90,size:25});
      page.drawText('NOX LEGALDESK / SAMPLE AGREEMENT', {x:45,y:page.getHeight()-45,size:10});
      for (let line=0;line<9;line++) page.drawText('Example clause ' + (line+1) + ' — Fictional agreement for testing.',
        {x:45,y:page.getHeight()-125-line*16,size:9});
      if (n === 5) {page.setRotation(degrees(90));page.setTrimBox(0,0,490,650);}
    }
    if (type === 'signature') {
      const field = document.context.register(document.context.obj({FT:'Sig', T:document.context.obj('Signature')}));
      document.catalog.set(PDFName.of('AcroForm'),document.context.obj({Fields:[field],SigFlags:3}));
    }
    if (type === 'form') document.getForm().createTextField('Client').addToPage(document.getPage(0));
    if (type === 'script') document.addJavaScript('Sample action', 'console.log("ORGANIZE_SCRIPT_RAN");');
    return Buffer.from(await document.save());
  }

  const browser = await (useWebKit ? webkit : chromium).launch({executablePath:process.env.NOX_CHROMIUM || undefined});
  const fixtureBytes = await fixture(10);
  const inputCopy = Buffer.from(fixtureBytes);
  const open = (page, mode = 'rearrange') => page.goto(base + path + '?mode=' + mode);
  const input = (page, bytes = fixtureBytes) => page.locator('#org-file').setInputFiles({
    name:'CONFIDENTIAL_अनुबंध.pdf', mimeType:'application/pdf', buffer:bytes,
  });
  const btn = (page, name) => page.getByRole('button',{name, exact:true});
  const check = (page, n) => page.getByRole('checkbox',{name:'Select original page ' + n,exact:true});
  const mode = (page, value) => page.getByLabel('Active tool').selectOption(value);
  const current = page => page.locator('#org-grid .sp-page-meta strong').evaluateAll(items => items.map(item => Number(item.textContent.split('Original ')[1])));
  const shot = async (page,filename) => {
    if (!evidence) return;
    fs.mkdirSync(evidence,{recursive:true});
    await page.screenshot({path:join(evidence,filename),animations:'disabled'});
  };
  async function download(page, link) {
    const [file] = await Promise.all([page.waitForEvent('download'),link.click()]);
    assert.equal(await file.failure(), null);
    return fs.readFileSync(await file.path());
  }
  async function verify(bytes, sequence, rotated = {}) {
    const ids = [...execFileSync('pdftotext',['-','-'],{input:bytes,encoding:'utf8'}).matchAll(/ORIGINAL_(\d+)/g)].map(match => +match[1]);
    assert.deepEqual(ids,sequence);
    const document = await PDFDocument.load(bytes);
    for (const [i, n] of sequence.entries()) {
      const page = document.getPage(i);
      assert.equal(page.getRotation().angle, rotated[n] ?? (n === 5 ? 90 : 0));
      assert.deepEqual(page.getSize(), n === 10 ? {width:760,height:490} : {width:500,height:660});
      if (n === 5) assert.equal(page.getTrimBox().width,490);
    }
  }

  try {
    const context = await browser.newContext({viewport:{width:1440,height:990},acceptDownloads:true});
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const failed = [];
    const traffic = [];
    const consoleLeaks = [];
    const workers = new Set();
    page.on('request', r=> traffic.push(r));
    page.on('pageerror', error=>failed.push(error.message));
    page.on('console', entry=> { if (/CONFIDENTIAL_|ORGANIZE_SCRIPT_RAN/.test(entry.text())) consoleLeaks.push(entry.text()); });
    page.on('worker', worker=> {workers.add(worker);worker.on('close',()=>workers.delete(worker));});
    const mark = Date.now();
    await open(page);
    await btn(page,'Select PDF file').waitFor();
    const loadMs = Date.now() - mark;
    const opened = Date.now();
    await input(page);
    await page.locator('#org-grid canvas').first().waitFor();
    const thumbnailMs = Date.now() - opened;
    await check(page,5).check();
    await page.getByLabel('Final starting position').fill('2');
    await btn(page,'Move group').click();
    assert.deepEqual((await current(page)).slice(0,5),[1,5,2,3,4]);
    await btn(page,'Undo').click();
    async function dragPage(n, targetIndex) {
      const handle = btn(page,'Drag original page ' + n);
      await handle.evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'}));
      const from = await handle.boundingBox();
      const target = await page.locator('#org-grid li').nth(targetIndex).boundingBox();
      await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
      await page.mouse.down();
      await page.mouse.move(target.x+target.width/2,target.y+Math.min(35,target.height/4),{steps:10});
      await page.locator('#org-grid li').nth(targetIndex).filter({has:page.locator('.sp-thumb')}).evaluate(element =>
        new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(new Error('Drag target was not marked')),2000);
          const check=()=>{if(element.classList.contains('is-drop-target')) {clearTimeout(timer);resolve();} else requestAnimationFrame(check);};
          check();
        }));
      await page.mouse.up();
    }
    await dragPage(2,0);
    assert.equal((await current(page))[0],2);
    await btn(page,'Undo').click();
    await btn(page,'Deselect all').click();
    await check(page,2).check();
    await check(page,4).check();
    await dragPage(2,0);
    assert.deepEqual((await current(page)).slice(0,4),[2,4,1,3]);
    await btn(page,'Undo').click();
    await btn(page,'Deselect all').click();

    await check(page,10).check();
    await btn(page,'Move to first').click();
    await mode(page,'delete');
    await btn(page,'Deselect all').click();
    await check(page,2).check(); await check(page,4).check();
    await btn(page,'Delete selected pages').click();
    await page.locator('#org-recovery summary').click();
    await btn(page,'Restore original page 4').click();
    assert((await current(page)).includes(4));
    await btn(page,'Undo').click();
    assert(!(await current(page)).includes(4));
    await btn(page,'Redo').click();
    await btn(page,'Delete original page 4').click();
    await mode(page,'rotate');
    await check(page,5).check();
    await btn(page,'Right 90°').click();
    await check(page,5).uncheck(); await check(page,8).check();
    await btn(page,'Turn 180°').click();
    await btn(page,'Undo').click(); await btn(page,'Redo').click();

    assert.deepEqual(await current(page),[10,1,3,5,6,7,8,9]);
    await btn(page,'Preview planned output').click();
    await page.locator('#org-paper canvas').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('#org-preview').waitFor({state:'hidden'});
    if (evidence) {
      await page.evaluate(()=>scrollTo(0,0));
      await page.locator('#org-grid canvas').first().waitFor();
      await shot(page,'desktop-organize.png');
    }

    const workerScript = url => url.pathname === path + 'worker.js';
    await page.route(workerScript, route => route.fulfill({contentType:'text/javascript',body:'self.onmessage = () => {};'}));
    await btn(page,'Save Organized PDF').click();
    await btn(page,'Cancel processing').click();
    await page.getByText(/Processing cancelled/).waitFor();
    assert(await page.locator('#org-results').isHidden());
    assert.deepEqual(await current(page),[10,1,3,5,6,7,8,9]);
    await page.unroute(workerScript);
    await page.route(workerScript, route => route.fulfill({contentType:'text/javascript',
      body:"self.onmessage = () => self.postMessage({error:'The organized document could not be verified. No output was published.'});"}));
    await btn(page,'Save Organized PDF').click();
    await page.getByText(/No output was published/).waitFor();
    assert(await page.locator('#org-results').isHidden());
    await page.unroute(workerScript);
    const saveStart=Date.now();
    await btn(page,'Save Organized PDF').click();
    await page.getByRole('heading',{name:'Your PDF output is ready'}).waitFor();
    const saveMs=Date.now()-saveStart;
    await verify(await download(page,page.getByRole('link',{name:'Download PDF',exact:true})),[10,1,3,5,6,7,8,9],{5:180,8:180});
    await btn(page,'Continue editing').click();
    assert.equal(await page.getByRole('link',{name:'Download PDF',exact:true}).count(),0);
    await btn(page,'Restore all deleted pages').click();
    assert.equal((await current(page)).length,10);
    await btn(page,'Undo').click();
    assert.equal((await current(page)).length,8);
    await mode(page,'extract');
    await check(page,10).check(); await check(page,5).check();
    await btn(page,'Extract Selected Pages').click();
    await verify(await download(page,page.getByRole('link',{name:'Download PDF',exact:true})),[10,5,8],{5:180,8:180});
    await btn(page,'Continue editing').click();
    await page.getByLabel('Extract as').selectOption('individual');
    await btn(page,'Extract Selected Pages').click();
    await btn(page,'Prepare ZIP').click();
    const zip=await download(page,page.getByRole('link',{name:'Download ZIP',exact:true}));
    const entries=Object.entries(unzipSync(zip));
    assert.equal(entries.length,3);
    for (const [index,[name,bytes]] of entries.entries()) {
      assert(!/[\\/]/.test(name));
      await verify(bytes,[[10,5,8][index]],{5:180,8:180});
    }
    assert(fixtureBytes.equals(inputCopy));
    await btn(page,'Continue editing').click();
    await btn(page,'Start another PDF').click();
    await page.getByRole('dialog').getByRole('button',{name:'Start another PDF',exact:true}).click();
    await btn(page,'Select PDF file').waitFor();
    assert.equal(workers.size,0);
    for (const [bytes, error] of [
      [Buffer.alloc(0),/Invalid PDF file/], [Buffer.from('not a PDF'),/Invalid PDF file/],
      [await fixture(2,'signature'),/signature/], [await fixture(2,'form'),/interactive form/],
      [await fixture(2,'script'),/document actions/],
    ]) {
      await input(page,bytes);
      await page.waitForFunction(expected=>new RegExp(expected).test(document.getElementById('org-error').textContent),error.source);
      assert(await page.locator('#org-workspace').isHidden());
    }
    await input(page,await fixture(1));
    await page.locator('#org-grid canvas').first().waitFor();
    await mode(page,'delete');
    assert(await btn(page,'Delete original page 1').isDisabled());
    await mode(page,'rotate');
    await page.getByLabel('Pages to rotate').selectOption('all');
    await btn(page,'Left 90°').click();
    await btn(page,'Save Rotated PDF').click();
    await verify(await download(page,page.getByRole('link',{name:'Download PDF',exact:true})),[1],{1:270});
    assert.deepEqual(consoleLeaks,[]);
    assert.deepEqual(failed,[]);
    assert(traffic.every(request=> {
      const url = request.url();
      return url.startsWith('blob:') || (url.startsWith(base + '/') && request.method()==='GET' && request.postData()===null &&
        !url.includes('CONFIDENTIAL'));
    }));
    await context.close();

    for (const width of [320,390,768]) {
      const touch = await browser.newContext({viewport:{width,height:850},hasTouch:true,isMobile:useWebKit,acceptDownloads:true});
      const p = await touch.newPage();
      await open(p,'rotate');
      await p.getByRole('heading',{name:'Rotate PDF pages',exact:true}).waitFor();
      await input(p);
      await p.locator('#org-grid li').first().scrollIntoViewIfNeeded();
      await p.locator('#org-grid canvas').first().waitFor();
      assert.equal(await p.getByLabel('Active tool').inputValue(),'rotate');
      await check(p,1).tap();
      await btn(p,'Right 90°').tap();
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
      if (width === 390) {
        if (!useWebKit) {
          await mode(p,'rearrange');
          const handle = btn(p,'Drag original page 2');
          await handle.evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'}));
          const from = await handle.boundingBox();
          const to = await p.locator('#org-grid li').first().boundingBox();
          const session = await touch.newCDPSession(p);
          const begin = {x:from.x+from.width/2,y:from.y+from.height/2};
          const end = {x:to.x+to.width/2,y:to.y+40};
          await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[begin]});
          await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[end]});
          await p.locator('#org-grid li.is-drop-target').waitFor();
          await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
          assert.equal((await current(p))[0],2);
          await mode(p,'rotate');
        }
        await p.locator('#org-pages-title').evaluate(element=>element.scrollIntoView({block:'start',behavior:'instant'}));
        await p.locator('#org-grid canvas').nth(2).waitFor();
        await shot(p,'mobile-organize.png');
        await btn(p,useWebKit ? 'Save Rotated PDF' : 'Save Organized PDF').click();
        try { await p.getByRole('heading',{name:'Your PDF output is ready'}).waitFor({timeout:8000}); }
        catch (error) {
          throw new Error('Mobile save failed: ' + await p.locator('#org-error').textContent() +
            ' Status: ' + await p.locator('#org-status').textContent(), {cause:error});
        }
        const expected = useWebKit ? [1,2,3,4,5,6,7,8,9,10] : [2,1,3,4,5,6,7,8,9,10];
        await verify(await download(p,p.getByRole('link',{name:'Download PDF',exact:true})),expected,{1:90});
      }
      await touch.close();
    }
    if (!useWebKit) {
      const special = await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
      await special.setContent('<meta charset=utf-8><p style="font:48px Noto Sans Devanagari">अनुबंध कार्यालय</p>');
      const printed = await PDFDocument.load(await special.pdf({tagged:false}));
      const scan = printed.addPage([450,500]);
      const image = await printed.embedPng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+bGioAAAAASUVORK5CYII=','base64'));
      scan.drawImage(image,{x:30,y:35,width:310,height:360});
      await open(special,'rearrange');
      await input(special,Buffer.from(await printed.save()));
      await special.locator('#org-grid canvas').first().waitFor();
      await btn(special,'Reverse order').click();
      const review=special.getByLabel('Continue with these document limitations');
      if(await review.isVisible()) await review.check();
      await btn(special,'Save Rearranged PDF').click();
      const mixed=await download(special,special.getByRole('link',{name:'Download PDF',exact:true}));
      const mixedDocument=await PDFDocument.load(mixed);
      assert(mixedDocument.getPage(0).node.Resources().lookup(PDFName.of('XObject')).keys().length >= 1);
      const extracted=execFileSync('pdftotext',['-f','2','-l','2','-','-'],{input:mixed,encoding:'utf8'});
      assert.match(extracted,/अनुबंध/);
      await special.close();

      const large = await fixture(300);
      const load = await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
      await open(load,'rotate');
      const start = Date.now();
      await input(load,large);
      await load.locator('#org-grid canvas').first().waitFor();
      const first = Date.now()-start;
      await load.locator('#org-grid li').nth(279).evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'}));
      await load.locator('#org-grid li').nth(279).locator('canvas').waitFor();
      assert((await load.locator('#org-grid canvas').count()) < 85);
      await load.getByLabel('Pages to rotate').selectOption('all');
      await btn(load,'Turn 180°').click();
      const saving=Date.now();
      await btn(load,'Save Rotated PDF').click();
      await load.getByRole('heading',{name:'Your PDF output is ready'}).waitFor();
      const total=Date.now()-saving;
      await verify(await download(load,load.getByRole('link',{name:'Download PDF',exact:true})),
        Array.from({length:300},(_,i)=>i+1),Object.fromEntries(Array.from({length:300},(_,i)=>[i+1,i===4?270:180])));
      console.log('300-page rotation measurement',JSON.stringify({sourceBytes:large.length,thumbnailMs:first,saveMs:total}));
      await load.close();
    }
    const routing=await browser.newPage({viewport:{width:1440,height:900}});
    await routing.goto(base+'/nox/#tool-rearrange');
    await routing.waitForURL('**'+path+'?mode=rearrange');
    const headings={extract:'Extract PDF pages',delete:'Delete PDF pages',rotate:'Rotate PDF pages'};
    for (const [value,title] of Object.entries(headings)) {
      await open(routing,value);
      await routing.getByRole('heading',{name:title,exact:true}).waitFor();
    }
    await routing.close();
    console.log(browser.version(), 'combined organizer, safety, cleanup, ZIP, and touch passed.', JSON.stringify({
      sourceBytes:fixtureBytes.length,loadMs,thumbnailMs,saveMs,viewport:'1440×990'
    }));
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
