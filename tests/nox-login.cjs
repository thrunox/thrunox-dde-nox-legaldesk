const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const base=process.env.NOX_TEST_URL||'http://127.0.0.1:8000';
(async()=>{
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1366,height:930}});
    p.setDefaultTimeout(30000);
    p.on('pageerror',e=>console.error(e.message));
    const url=base+'/nox/login/?v=desk3';
    const shot=async name=>{if(process.env.NOX_SHOTS)await p.screenshot({path:process.env.NOX_SHOTS+'/'+name+'.png',fullPage:true})};
    await p.route(base+'/nox/plans.js',r=>r.fulfill({contentType:'text/javascript',body:'export const enabled=true;'}));
    await p.route('**/account.js?v=dec31',r=>r.abort(),{times:1});
    await p.goto(url);
    await p.getByRole('button',{name:'Retry'}).click();
    await p.waitForSelector('#phone');
    await shot('signin');
    async function login(user){
      await p.click('#welcome summary');
      await p.fill('#user',user);
      await p.fill('#pin','1234');
      await p.click('#enter');
      await p.click('[data-role]:enabled');
      await p.waitForSelector('#compare');
    }
    async function balance(value){
      await p.waitForFunction(n=>document.querySelector('#balance')?.textContent===String(n),value);
    }
    async function upgrade(id,action){
      if(!await p.isVisible('#membership'))await p.click('#compare');
      await p.click('[data-upgrade='+id+']');
      await p.click('#'+action);
    }
    await login('demo');
    await balance(0);
    await p.click('#buy');await p.click('#confirm');await balance(25);
    await shot('personal');
    await p.click('.studio');
    await p.waitForSelector('#cards article');
    await p.fill('#query','mutual nda');
    await p.locator('.cardOpen').first().click();
    await p.getByText('Use this template',{exact:true}).click();
    p.once('dialog',dialog=>dialog.accept());
    await p.getByText('Start Guided Drafting →',{exact:true}).click();
    await p.getByText('Save Draft',{exact:true}).first().click();
    await p.getByText('Saved locally. Automatic saving is on.').waitFor();
    await p.goto(url);
    await balance(24);
    await upgrade('premium','confirm');
    await balance(174);
    await p.waitForSelector('#recent a');
    await shot('pro');
    await p.click('#recent a');
    await p.waitForSelector('#studio');
    assert.match(await p.innerText('[data-wallet-link]'),/174 credits/);
    await p.goto(url);
    await upgrade('agent','cancel');
    await p.waitForSelector('dialog',{state:'hidden'});
    await upgrade('agent','decline');
    await p.getByText(/Test payment failed/).waitFor();
    await p.click('#cancel');
    await p.waitForSelector('#compare');
    await balance(174);
    assert.equal(await p.isVisible('#desk'),false);
    await upgrade('agent','confirm');
    await balance(774);
    await p.click('#newJob');
    await p.fill('#job input[type=number]','400');
    await p.fill('#job input[placeholder]','Sample client');
    await p.click('#job button');
    await p.click('#jobs button');
    await p.getByText('Receipt',{exact:true}).waitFor();
    await shot('agent');
    await p.setViewportSize({width:360,height:820});
    await shot('phone');
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.click('#logout');
    await login('agent');
    await balance(0);
    assert.equal(await p.isVisible('#desk'),false);
    await p.click('#logout');
    await login('demo');
    await balance(774);
    await p.waitForSelector('#desk');
    console.log('Single login, draft retention, cancellation, failure, upgrades, jobs and account isolation passed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
