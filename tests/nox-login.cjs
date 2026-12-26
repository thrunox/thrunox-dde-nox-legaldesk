// Simulate a browser retaining the old plans module across deployments.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const base=process.env.NOX_TEST_URL||'http://127.0.0.1:8000';
(async()=>{
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  try{
    const page=await browser.newPage();
    page.setDefaultTimeout(18000);
    const url=base+'/nox/login/?v=wallet2';
    await page.route(base+'/nox/plans.js',r=>r.fulfill({contentType:'text/javascript',body:'export const enabled=true;'}));
    await page.route('**/account.js?v=wallet2',r=>r.abort(),{times:1});
    await page.goto(url);
    await page.getByRole('button',{name:'Retry'}).click();
    for(const role of ['normal','premium','agent']){
      await page.click('[data-role='+role+']');
      await page.fill('#pin','1234');
      await page.click('#enter');
      await page.waitForSelector('#buy');
      assert.equal(await page.innerText('#balance'),'0');
      await page.click('#buy');
      await page.click('#purchase .primary');
      await page.waitForFunction(()=>document.querySelector('#balance').textContent==='25');
      await page.click('.studio');
      await page.waitForSelector('#cards article');
      await page.fill('#query','mutual nda');
      await page.locator('.cardOpen').first().click();
      await page.getByText('Use this template',{exact:true}).click();
      await page.waitForSelector('#studio');
      assert.match(await page.innerText('[data-wallet-link]'),/24 credits/);
      await page.goto(url);
      await page.waitForSelector('#buy');
      assert.equal(await page.innerText('#balance'),'24');
      await page.click('#history >> xpath=../summary');
      assert.match(await page.innerText('#history'),/Template start · -1/);
      console.log(role,'25 → 24 verified in wallet history');
      await page.click('#logout');
      await page.waitForSelector('#enter');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
