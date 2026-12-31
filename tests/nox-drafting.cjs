const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict');
(async()=>{
let browser,p;
try{
 browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
 p=await browser.newPage({viewport:{width:375,height:812}});
 p.setDefaultTimeout(10000);
 const errors=[];
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
 p.on('dialog',d=>d.accept());
 const base=(process.env.NOX_TEST_URL||'http://127.0.0.1:8000')+'/nox/';
 const snap=async name=>{
   await p.waitForTimeout(200);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name);console.log(name);
   if(process.env.NOX_SHOTS)await p.screenshot({path:process.env.NOX_SHOTS+'/'+name+'.png'});
 };
 const click=t=>p.getByRole('button',{name:t,exact:true}).first().click();
 await p.goto(base+'login/');await p.waitForSelector('#phone');await snap('login');await p.setViewportSize({width:1280,height:880});await snap('desktopLogin');await p.setViewportSize({width:375,height:812});
 await p.fill('#phone','9876543210');await click('Get OTP');await p.waitForSelector('#code');

 await p.fill('#code','000000');await click('Verify OTP');
 await p.getByText(/Invalid or expired demo code/).waitFor();
 await click('Get OTP');await p.waitForSelector('#code');
 await p.fill('#code',(await p.innerText('#codeHint')).match(/\d{6}/)[0]);await click('Verify OTP');
 await p.waitForSelector('#logout:visible');await p.waitForSelector('[data-role=normal]');await snap('roles');
 await click('Explore Professional');await p.click('#confirm');await p.waitForSelector('#buy');
 await p.goto(base+'templates/');await p.waitForSelector('#cards article',{state:'attached'});await snap('gallery');
 await p.setViewportSize({width:1280,height:850});await snap('wide');
 await p.locator('#cards article .primary').first().click();await snap('modes');
 await click('Start Guided Drafting →');await snap('guided');await click('Document Settings');await p.getByLabel('Footer (optional)').fill('Demo footer');await click('← Return to draft');
 await click('Review & Proceed');assert(await p.getByText('Confirm & Proceed →').isDisabled());await click('← Back to Editing');
 for(let i=0;i<8;i++){
  for(const el of await p.locator('.fields input,.fields textarea').all())await el.fill(i===6?'30':'Sample '+i);
  if(i===3){
   await click('Full Document Editor ⇄');await snap('full');
   await click('+ Add New Clause');await snap('adding');await click('Write Your Own');
   await p.getByLabel('Clause Heading').fill('Parking');await p.getByLabel('Clause text').fill('One space included.');await click('+ Add to Document');
   await click('Remove Clause');assert.match(await p.innerText('#countDone'),/of 8/);
   await click('+ Add New Clause');await click('Write Your Own');
   await p.getByLabel('Clause Heading').fill('Parking');await p.getByLabel('Clause text').fill('One space included.');await click('+ Add to Document');
   await click('← Previous');await click('Guided Drafting ⇄');
   assert.equal(await p.locator('.fields input').first().inputValue(),'Sample 3');
  }
  if(i===6){
   await click('✦ Edit with NOX Guide');await p.locator('.preferred textarea').fill('Change notice to 60 days');
   await click('✦ Generate Suggested Wording');await click('↻ Try Different Wording');await snap('guide');
   await click('✓ Use This Wording');await click('Save Clause');assert.equal(await p.locator('.fields input').first().inputValue(),'60');
   await p.setViewportSize({width:360,height:800});await snap('smallEdit');
  }
  if(i===7)break;
  await click('Save & Continue →');
  if(i===3)await click('Save & Continue →');
 }
 await click('Review Draft →');await snap('review');
 assert.equal(await p.innerText('#percent'),'100%');
 await p.check('#flow input[type=checkbox]');await click('Confirm & Proceed →');await p.waitForSelector('text=Digital Stamping');await snap('next');
 for(const [cta,flow] of [['Proceed to E-Stamping →','stamp'],['Proceed to E-Signing →','sign'],['E-Stamp & E-Sign →','both']]){
    const tab=p.context().waitForEvent('page',{timeout:8000});
    await click(cta);
    const child=await tab;
    await child.waitForURL('**/demo/?mode=upload&flow='+flow+'**',{timeout:8000});
    await child.waitForFunction(()=>document.querySelector('#upload-name')?.textContent.includes('.pdf'),null,{timeout:10000});
    console.log(flow,await child.textContent('#upload-name'));
    await child.close();
 }
 await click('↓ Download Document');await snap('download');
 for(const format of ['PDF','Word']){
  const pending=p.waitForEvent('download');await click('↓ Download '+format);const file=await pending;
  assert.match(file.suggestedFilename(),format==='PDF'?/\.pdf$/:/\.docx$/);
  assert.equal(await file.failure(),null);
 }
 await click('← Back to Draft');await click('Save Draft');await p.waitForSelector('text=✓ Saved on device');
 await p.reload();await p.waitForSelector('#cards:not([inert]) article');await click('My Drafts');await click('Open');assert.equal(await p.innerText('#percent'),'100%');
 assert.deepEqual(errors,[]);console.log('PASS')
} catch(e){console.error(e.message);if(p)console.log((await p.innerText('body')).slice(-800));process.exitCode=1}
finally{await browser?.close();}
})();
