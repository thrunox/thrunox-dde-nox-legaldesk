const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const base=(process.env.NOX_TEST_URL||'http://127.0.0.1:8000')+'/nox/';
(async()=>{
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  try{
    for(const width of [1366,375]){
      const p=await browser.newPage({viewport:{width,height:900},isMobile:width<600,hasTouch:width<600});
      p.setDefaultTimeout(10000);
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      // Inspect the payload without changing the user's system clipboard.
      await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.testCopy=text}}));
      const click=name=>p.getByRole('button',{name,exact:true}).first().click();
      const shot=async name=>{
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        if(process.env.NOX_SHOTS)await p.screenshot({path:process.env.NOX_SHOTS+'/'+name+width+'.png',fullPage:true});
      };
      await p.goto(base+'login/');
      await p.click('#welcome summary');await p.fill('#pin','1234');await p.click('#enter');
      await p.waitForSelector('#logout:visible');await click('Explore Professional');await p.click('#confirm');
      await p.waitForSelector('#buy');await p.goto(base+'templates/');
      const rent=()=>p.locator('#cards article .primary').first().click();
      await rent();await click('Start Guided Drafting →');
      const owner=p.locator('#draft-answer-0'),tenant=p.locator('#draft-answer-1');
      const guide=p.locator('.answerToggle').first(),suggestion=p.locator('.answerOption').first();
      await guide.click();await shot('suggest');
      const sample=await suggestion.locator('.answerText').innerText();
      await suggestion.getByText('Copy',{exact:true}).click();
      assert.equal(await p.evaluate(()=>window.testCopy),sample);assert.equal(await owner.inputValue(),'');
      await click('Fill');assert.equal(await owner.inputValue(),sample);
      assert((await p.locator('.live .sheet').textContent()).includes(sample));
      await owner.fill('Existing name, Pune');await guide.click();
      p.once('dialog',dialog=>dialog.dismiss());await click('Replace');
      assert.equal(await owner.inputValue(),'Existing name, Pune');
      await p.locator('.answerCopy').first().click();assert.equal(await p.evaluate(()=>window.testCopy),'Existing name, Pune');
      await p.locator('.answerToggle').nth(1).click();
      await p.locator('.answerPanel select').selectOption('Owner and address');
      await p.locator('.answerSource .useAnswer').click();assert.equal(await tenant.inputValue(),'Existing name, Pune');
      await tenant.fill('Sample tenant, Mumbai');await click('Full Document Editor ⇄');
      assert.equal(await owner.inputValue(),'Existing name, Pune');
      p.once('dialog',dialog=>dialog.accept());await click('Save Draft');await p.waitForSelector('text=✓ Saved on device');
      await click('‹ Templates');await rent();await click('Open Document Editor →');
      await guide.click();await click('Find in saved drafts');
      await p.getByLabel('Choose a saved draft').selectOption('0');
      await shot('reuse');
      await p.locator('.answerSource .useAnswer').click();
      assert.equal(await owner.inputValue(),'Existing name, Pune');
      assert.equal(await tenant.inputValue(),'');
      await click('Guided Drafting ⇄');await p.locator('.sections summary').evaluate(el=>el.parentElement.open=true);
      await p.locator('.sectionList button',{hasText:'Rent & Payment'}).click();
      await p.locator('.answerToggle').last().click();await shot('payment');
      await p.locator('.answerOption',{hasText:'UPI'}).locator('.useAnswer').click();
      assert.equal(await p.locator('#draft-answer-2').inputValue(),'UPI');
      assert.deepEqual(errors,[]);console.log(width,'field guide passed');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
