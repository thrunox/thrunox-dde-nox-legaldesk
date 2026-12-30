// Run from the repo root. Defaults to isolated localhost. For staging pass
// --staging and provide the staging admin PIN through a private stdin pipe.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {randomBytes,createHash}=require('node:crypto');
const fs=require('node:fs');
const staging=process.argv.includes('--staging');
const base=staging?'https://thrunox-website-staging.onrender.com':'http://127.0.0.1:18789';
const key=()=>randomBytes(16).toString('hex');
const pin=staging?fs.readFileSync(0,'utf8').trim():key();
if(!pin)throw Error('Admin PIN required');
const server=staging?null:require('node:child_process').spawn('php',['-S','127.0.0.1:18789','-t','public'],{
 windowsHide:true,stdio:'ignore',env:{...process.env,STAGING_ADMIN_PIN:pin,THRUNOX_AUDIT_KEY:'',RENDER_SERVICE_ID:'',
 THRUNOX_ACTIVITY_DIR:fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'retry-'))}});
process.on('exit',()=>server?.kill());
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage();
  p.setDefaultTimeout(35000);
  const url=base+'/api/activity.php';
  const preview='Preview · residence';
  const keys=[];
  let saved=false;
  await p.route(url,async route=>{
    const req=route.request();
    if(req.postDataJSON().action!==preview)return route.continue();
    keys.push(req.headers()['idempotency-key']);
    if(keys.length===1){
      const response=await route.fetch({maxRetries:0});
      saved=response.status()===204;
      // Lose the response only AFTER the server has accepted this action.
      return route.abort('failed');
    }
    return route.continue();
  });
  const delivered=action=>p.waitForResponse(r=>r.url()===url&&r.request().postDataJSON().action===action&&r.status()===204);
  const first=delivered('Page view');
  await p.goto(base+'/nox/templates/',{waitUntil:'domcontentloaded'});
  await first;
  await p.waitForFunction(()=>!!document.querySelector('#query')?.oninput);
  await p.fill('#query','residence declaration');
  const retry=delivered(preview);
  await p.locator('.cardOpen').filter({hasText:'Residence declaration'}).first().click();
  await retry;
  assert(saved);assert.equal(keys.length,2);assert.match(keys[0],/^[a-f0-9]{32}$/);
  assert.equal(keys[0],keys[1]);
  const cookie=(await p.context().cookies(base)).find(c=>c.name==='thx_visit');
  const visitor=createHash('sha256').update(cookie.value).digest('hex').slice(0,12);
  console.log('Lost-response retry accepted for visitor',visitor);
  const send=(action,id)=>p.request.post(url,{headers:{'X-Thrunox':'activity','Idempotency-Key':id},data:{feature:'Templates',action}});
  const parallel=key();
  const results=await Promise.all([1,2,3].map(()=>send('Favorite · residence',parallel)));
  for(const result of results)assert.equal(result.status(),204);
  for(let i=0;i<2;i++)assert.equal((await send('Click · qa-repeat',key())).status(),204);
  const admin=await browser.newPage({viewport:{width:1400,height:1050}});
  admin.setDefaultTimeout(50000);
  const endpoint=base+'/api/admin_api.php?action=operations&journey='+visitor;
  assert.equal((await admin.request.get(endpoint)).status(),401);
  const login=await admin.request.post(base+'/api/admin_api.php',{form:{action:'login',pin},maxRedirects:0});
  assert.equal((await login.json()).success,true,'Staging sign-in failed');
  const read=await admin.request.get(endpoint);
  assert.equal(read.status(),200);
  const {events}=await read.json();
  const actions=events.filter(e=>e.feature==='Templates').map(e=>e.action);
  console.log('Journey API',actions);
  assert.deepEqual(actions,['Page view',preview,'Favorite · residence','Click · qa-repeat','Click · qa-repeat']);
  assert.equal(new Set(events.map(e=>e.eventId)).size,events.length);
  await admin.goto(base+'/admin/',{waitUntil:'domcontentloaded'});
  await admin.waitForSelector('#active');
  await admin.click('[data-page=records]');
  await admin.fill('#search',visitor);
  await admin.locator('#rows .record').first().click();
  await admin.waitForSelector('.jSteps');
  const steps=admin.locator('.jSteps li');
  assert.equal(await steps.count(),5);
  assert.equal(await steps.filter({hasText:'Preview · Residence declaration'}).count(),1);
  assert.equal(await steps.filter({hasText:'Favorite · Residence declaration'}).count(),1);
  assert.equal(await steps.filter({hasText:'qa-repeat'}).count(),2);
  if(process.env.RETRY_SCREENSHOT)await admin.locator('#modal').screenshot({path:process.env.RETRY_SCREENSHOT});
  console.log('PASS: one preview, one favorite, two intentional repeat actions and one page view');
 }finally{await browser.close();server?.kill()}
})();
