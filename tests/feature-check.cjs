const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
// Run each group from the repository root with Node and local Chrome.
// Test activity, inquiries and section telemetry are isolated from the preview.
if(!['company','desk','hero','demo','admin','extra','pdf','--inventory'].includes(process.argv[2])){
 throw Error('Choose company, desk, hero, demo, admin, extra, pdf or --inventory');
}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'feature-check-'));
const address='127.0.0.1:'+({extra:18781,hero:18779,admin:18780,company:18776,desk:18777,demo:18778}[process.argv[2]]||18775), base='http://'+address;
const pin=require('node:crypto').randomUUID();
for(const file of ['inquiry.php','activity-store.php','telemetry.php'])fs.copyFileSync('public/api/'+file,path.join(dir,file));
fs.writeFileSync(path.join(dir,'route.php'),"<?php if ($_SERVER['REQUEST_URI']==='/api/telemetry.php'){require __DIR__.'/telemetry.php';return true;} if (parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)==='/api/inquiry.php'){require __DIR__.'/inquiry.php';return true;}return false;");
const server=require('node:child_process').spawn('php',['-S',address,'-t','public',path.join(dir,'route.php')],{windowsHide:true,env:{...process.env,THRUNOX_ACTIVITY_DIR:dir,STAGING_ADMIN_PIN:pin,GOOGLE_SHEET_WEBHOOK_URL:'',SUPABASE_URL:'',SUPABASE_PUBLISHABLE_KEY:''}});
server.stderr.on('data',d=>{if(/Fatal error/.test(String(d)))console.error(String(d))});
process.on('exit',()=>server.kill());
const routes=['/','/nox/','/nox/tools/','/nox/convert/','/nox/optimize/','/nox/ocr/','/nox/organize/','/nox/review/','/nox/security/','/nox/split-pdf/','/nox/prepare/','/nox/demo/','/e-stamp/','/e-stamp/drafts/','/support/','/roadmap/'];
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const ctx=await browser.newContext({viewport:{width:1440,height:960},reducedMotion:'reduce'});
 await ctx.route('https://**',r=>['cdn.tailwindcss.com','unpkg.com','fonts.gstatic.com','fonts.googleapis.com'].includes(new URL(r.request().url()).hostname)?r.continue():r.abort());
 const p=await ctx.newPage(),admin=await ctx.newPage();
 for(const page of [p,admin]){
 page.setDefaultTimeout(5000);
 page.on('pageerror',e=>console.error('error',e.message.slice(0,90)));
 page.on('requestfailed',r=>{if(/tailwind|lucide/.test(r.url()))console.error(r.url(),r.failure())});
 }
 if(process.argv.includes('--inventory')){
 for(const url of routes){
 await p.goto(base+url,{waitUntil:'domcontentloaded',timeout:20000});
 await p.waitForTimeout(250);
 console.log(url,await p.evaluate(()=>Array.from(document.querySelectorAll('a,button,input,summary')).filter(x=>x.offsetWidth&&!x.disabled).slice(0,22).map(x=>(x.id?'#'+x.id:'')+(x.innerText||x.title||x.getAttribute('aria-label')||x.type||'').trim().slice(0,23)).join('|')));
 }
 return;
 }
 const out=path.resolve('../Feature-verification');
 fs.mkdirSync(out,{recursive:true});
 const results=[];
 const click=selector=>p.locator(selector).first().click({timeout:6000});
 const wait=ms=>p.waitForTimeout(ms);
 const goto=async url=>{await p.goto(base+url,{waitUntil:'domcontentloaded',timeout:25000});await wait(450)};
 const shot=(page,name)=>page.screenshot({path:path.join(out,name+'.jpg'),quality:86,animations:'disabled',timeout:10000});
 const snapshot=async()=> (await admin.request.get(base+'/api/admin_api.php?action=operations&poll=1')).json();
 const events=d=>Object.values(d.sites).flatMap(s=>s.events);
 const refresh=async()=>{
 const loaded=admin.waitForResponse(r=>r.url().includes('operations&history'));
 await admin.click('#refresh');await loaded;await admin.waitForTimeout(140);
 };
 await admin.goto(base+'/admin/');
 await admin.fill('#adminPin',pin);
 await admin.click('#loginBtn');
 await admin.waitForSelector('#active');
 p.on('dialog',d=>d.accept());
 const company=['About','Services','Industries','Innovation','Careers','Contact','Support','Roadmap'];
 async function check(id,feature,action,fn,extras=[]){
 const name=id+'-'+feature.replaceAll(' ','-');
 try{
 const prior=await snapshot();
 await fn();
 await p.waitForLoadState('domcontentloaded');
 await wait(650);
 if(action==='Page view'){
   for(let attempt=0;attempt<12;attempt++){
     if(events(await snapshot()).length>events(prior).length)break;
     await wait(250);
   }
 }
 const now=await snapshot();
 const site=company.includes(feature)?'Thrunox':'LegalDesk';
 const delta=Object.entries(now.sites).flatMap(([key,s])=>s.events.slice(0,s.events.length-prior.sites[key].events.length));
 const observed=delta.map(e=>e.feature+': '+e.action);
 const matches=delta.filter(e=>e.site===site&&e.feature===feature&&e.action.startsWith(action));
 console.log(id,feature,observed);
 await shot(p,name+'-site');
 await refresh();
 await admin.click('[data-site="'+site+'"]');
 await admin.click('[data-f="'+feature+'"]');
 await admin.locator('.record').first().scrollIntoViewIfNeeded({timeout:1200}).catch(()=>{});
 await admin.evaluate(()=>window.scrollTo(0,0));
 await shot(admin,name+'-admin');
 const visible=await admin.locator('.record').first().innerText({timeout:1200}).catch(()=>'');
 assert.equal(matches.length,1,'Expected one '+feature+' '+action);
 assert(visible.includes(matches[0].action),'Missing admin entry '+visible.slice(0,80));
 assert.equal(delta.length,1+extras.length,'Unexpected extra or missing activity');
 for(const extra of extras)assert(observed.some(v=>v.startsWith(extra)),'Missing '+extra);
 results.push({id,name,feature,site,action:matches[0].action,observed,pass:true});
 }catch(e){
 console.error('FAIL',id,e.message.slice(0,1100));
 await shot(p,name+'-error').catch(()=>{});
 results.push({id,name,feature,action,pass:false,error:e.message.slice(0,250)});
 }
 fs.writeFileSync(path.join(out,'results-'+group+'.json'),JSON.stringify(results,null,2));
 }
 const group=process.argv[2];
 if(group==='pdf'){
 await goto('/nox/');
 await check('P00','PDF tools','Page view',()=>click('a[href="/nox/tools/"]:visible'));
 await goto('/nox/tools/');
 await p.waitForSelector('.tool-app');
 const tools=await p.locator('.tool-app').evaluateAll(links=>links.map(a=>[a.getAttribute('href'),a.innerText.trim().split('\n')[0]]));
 assert.equal(tools.length,24);
 for(const [i,[url,title]] of tools.entries()){
 const target=url.includes('tool-merge')?'Organize':url.split('/')[2];
 const feature=({ocr:'OCR','split-pdf':'Split PDF'})[target]||target[0].toUpperCase()+target.slice(1);
 if(i)await goto('/nox/tools/');
 await check('P'+String(i+1).padStart(2,'0'),feature,'Page view · '+title,async()=>{
 await click('.tool-app[href="'+url+'"]');
 await p.waitForURL(base+url,{waitUntil:'domcontentloaded'});
 });
 }
 }
 if(group==='company'){
 await goto('/');
 for(const [i,f] of ['Services','Industries','Innovation','Careers','Contact','About'].entries()){
 const key=f.toLowerCase();
 await check('C0'+(i+1),f,'Page view',async()=>{
 await click((key==='careers'?'':'#mainHeader ')+'a[href="#'+key+'"]:visible');
 await p.waitForSelector('#page-'+key+'.active');
 await wait(350);
 });
 if(key==='contact'){
 await p.fill('#formName','Local test');await p.fill('#formEmail','local@example.invalid');
 await p.selectOption('#formInterest',{index:1});await p.fill('#formDesc','Local activity verification only.');
 await check('C05b',f,'Inquiry received',()=>click('#contactForm button[type=submit]'));
 }
 }
 await check('C07','Home','Page view',()=>click('a.nox-cta-primary'));
 await goto('/support/');
 await check('C08','Roadmap','Page view',()=>click('a[href="/roadmap/"]:visible'));
 await check('C09','Support','Page view',()=>click('a[href="/support/"]:visible'));
 await goto('/support/');
 await p.fill('#supName','Local test');await p.fill('#supEmail','local@example.invalid');await p.fill('#supMessage','Local activity verification only.');
 await check('C10','Support','Inquiry received',()=>click('#supSubmitBtn'));
 }
 if(group==='desk'){
 await goto('/nox/hero/');
 await check('L01','Login','Page view',async()=>{await click('#accountNav');await p.waitForSelector('#enter')});
 await p.fill('#user','localtester');
 await p.fill('#pin','0000');
 await check('L02','Login','login declined',()=>click('#enter'));
 await p.fill('#pin','1234');
 await check('L03','Login','Demo login succeeded',async()=>{await click('#enter');await p.waitForSelector('#compare')});
 await check('L04','Membership','Click · buy-credits',()=>click('#buy'));
 await check('L05','Membership','Test purchase',()=>click('#confirm'));
 await check('L06','Membership','Click · compare-plans',()=>click('#compare'));
 await check('L07','Membership','Test order created',()=>click('[data-upgrade=premium]'));
 await check('L08','Membership','Premium membership',async()=>{await click('#confirm');await p.waitForSelector('#balance:has-text("175")')});
 await check('L09','Templates','Page view',()=>click('.studio'));
 await p.fill('#query','mutual nda');
 await p.waitForSelector('.cardOpen');
 await check('L10','Templates','Favorite · ',()=>click('#cards .star'));
 await check('L11','Templates','Unfavorite · ',()=>click('#cards .star'));
 await check('L12','Templates','Preview · ',()=>click('.cardOpen'));
 await check('L13','Templates','Start · ',()=>p.getByText('Use this template',{exact:true}).click(),['Membership: Template credit used']);
 await check('L14','Templates','Save · ',()=>click('#save'));
 await goto('/nox/login/');
 await check('L15','Login','Demo logout',async()=>{await click('#logout');await p.waitForSelector('#enter')});
 }
 if(group==='demo'){
 await goto('/nox/hero/');
 await check('D01','Drafts','Page view',()=>click('a[href="/e-stamp/drafts/"]'));
 await check('D02','E-stamp','Page view',()=>click('main a[href="../"]'));
 await check('D03','Demo','Page view',async()=>{await click('.flow-intro a.cta');await p.waitForSelector('#sample-file')});
 await goto('/nox/demo/');
 await check('D04','Demo','Click · upload',()=>click('[data-start=upload]'));
 await check('D05','Demo','Click · sample-file',async()=>{await click('#sample-file');await p.waitForSelector('#ld-sign:enabled')});
 await check('D06','E-sign','Click · select-signing',()=>click('#ld-sign'));
 await check('D07','E-stamp','Click · select-stamping',()=>click('#ld-stamp'));
 await check('D08','Demo','Click · select-stamp-and-sign',()=>click('#ld-both'));
 await goto('/nox/demo/');
 await check('D09','Demo','Click · create',()=>click('[data-start=create]'));
 }
 if(group==='hero'){
 await goto('/nox/hero/');
 let n=0;
 for(const [key,items] of [['frame',['ai-assist','pdf-editor','templates']],['studio',['stamp','sign','track','prepare']],['selectService',['stamp','sign','stamp-and-sign','prepare']]]){
 const attr=key==='selectService'?'select-service':key;
 for(const [idx,item] of items.entries()){
 const i=(idx+1)%items.length;
 await p.mouse.move(30,200);
 await wait(500);
 await check('H'+String(++n).padStart(2,'0'),'Home','Click · '+key+'-'+item,async()=>{
 const target=p.locator('[data-'+attr+'="'+i+'"]:visible').first();
 const box=await target.boundingBox();
 await p.mouse.click(box.x+box.width/2,box.y+box.height/2);
 });
 }
 }
 await check('H12','Home','Click · legalNav',()=>click('#legalNav'));
 for(const [i,item] of ['prepare','stamp','sign','track'].entries()){
 await goto('/nox/hero/');
 await check('H'+(13+i),'Home','Click · demo-'+item,()=>click('[data-demo="'+i+'"]'));
 }
 }
 if(group==='admin'){
 async function audit(id,event,run,screen=admin){
 const name=id+'-Admin',count=async()=> (await snapshot()).admin.filter(r=>r.event===event).length;
 const prev=await count();
 await run();
 await wait(450);
 await shot(screen,name+'-site');
 if(await admin.isVisible('#modal'))await admin.click('#close');
 await refresh();
 await admin.click('[data-view=admin]');
 await admin.fill('#search',event.replaceAll('_',' '));
 await admin.waitForSelector('.record');
 const visible=await admin.locator('.record').first().innerText();
 assert(visible.includes(event.replaceAll('_',' ')));
 assert.equal(await count(),prev+1);
 await shot(admin,name+'-admin');
 results.push({id,name,feature:'Admin',site:'Admin',action:event.replaceAll('_',' '),observed:[event],pass:true});
 fs.writeFileSync(path.join(out,'results-admin.json'),JSON.stringify(results,null,2));
 console.log(id,event);
 }
 await goto('/nox/templates/');
 await audit('A01','tracking_pause',async()=>{await admin.click('#controls');await admin.click('#toggle');await admin.waitForSelector('#status:has-text("paused")')});
 const before=events(await snapshot()).length;
 await goto('/nox/tools/');
 assert.equal(events(await snapshot()).length,before);
 await audit('A02','tracking_resume',async()=>{await admin.click('#controls');await admin.click('#toggle');await admin.waitForSelector('#status:has-text("Updated")')});
 await goto('/nox/tools/');
 assert.equal(events(await snapshot()).length,before+1);
 await admin.click('[data-site=LegalDesk]');await refresh();
 await admin.click('#active');await shot(admin,'active-browsers');await admin.click('#close');
 await admin.click('#traffic');await shot(admin,'website-load');await admin.click('#close');
 await admin.click('[data-view=changes]');await admin.click('[data-f=Templates]');await admin.fill('#search','ccb73a7');await admin.click('.record:has(img)');
 await admin.waitForSelector('#content img');await shot(admin,'change-details');await admin.click('#close');
 await admin.click('#report');await admin.check('[name=images]');await shot(admin,'pdf-options');
 await admin.click('#options button');await admin.waitForSelector('#sheet',{timeout:15000});
 await audit('A03','pdf_download_requested',async()=>{
 const [download]=await Promise.all([admin.waitForEvent('download'),admin.click('#download')]);
 assert.equal(fs.readFileSync(await download.path()).subarray(0,4).toString(),'%PDF');
 await shot(admin,'pdf-preview');
 });
 await audit('A04','audit_view',async()=>{await p.goto(base+'/admin/audit.php');await p.waitForFunction(()=>document.getElementById('kpiLiveEvents')?.innerText!=='0')},p);
 await audit('A05','audit_export_csv',async()=>{await Promise.all([p.waitForEvent('download'),p.click('a[href*="export_audit_csv"]')])},p);
 await audit('A06','audit_export_json',async()=>{await Promise.all([p.waitForEvent('download'),p.click('a[href*="export_audit_json"]')])},p);
 }
 if(group==='extra'){
 await goto('/');
 await wait(2200);
 await check('X01','Home','Page view',()=>click('a.nox-cta-primary'));
 const dwell=fs.readFileSync(path.join(dir,'analytics_log.csv'),'utf8').trim().split('\n').slice(1);
 assert.equal(dwell.length,1);
 console.log('Dwell entries on exit',dwell.length);
 await goto('/');
 await check('X02','About','Click · next-slide',()=>click('[aria-label="Next Slide"]'));
 await check('X03','About','Click · previous-slide',()=>click('[aria-label="Previous Slide"]'));
 await check('X04','Contact','Click · quick-inquiry',()=>click('#mainHeader .btn-inquiry'));
 await p.fill('#inqName','Local verification');await p.fill('#inqOrg','Test only');
 await p.fill('#inqEmail','test@example.invalid');await p.fill('#inqDesc','Test inquiry stays on the local server.');
 await p.selectOption('#inqInterest',{index:1});
 await check('X05','Contact','Inquiry received',()=>click('#quickInquiryForm button[type=submit]'));
 await goto('/#services');
 for(const id of ['svcTab3','svcTab4','svcTab1'])await check('X1'+id.slice(-1),'Services','Click · '+id,()=>click('#'+id));
 await goto('/#innovation');
 for(const [idx,id] of ['btnSbBottleneck','btnSbRoi','btnSbThroughput'].entries())await check('X2'+idx,'Innovation','Click · '+id,()=>click('#'+id));
 await goto('/');
 await check('X30','About','Click · chatbotToggleBtn',()=>click('#chatbotToggleBtn'));
 await goto('/');
 await check('X31','About','Click · privacy-policy',()=>click('footer button[onclick*="privacyModal"]:visible'));
 await goto('/');
 await check('X32','About','Click · terms',()=>click('footer button[onclick*="termsModal"]:visible'));
 }
 if(results.some(r=>!r.pass))process.exitCode=1;
 }finally{server.kill();await browser.close()}
})();
