const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {mkdirSync, readFileSync} = require('node:fs');
const {join} = require('node:path');
const base = process.env.NOX_TEST_URL || 'http://127.0.0.1:8000';
const evidence = process.env.NOX_EVIDENCE_DIR;
const desktopWidth=1440;
const shot=async (page,name)=>{if(evidence) await page.screenshot({path:join(evidence,name),animations:'disabled'});};

async function download(page,label,name) {
 const [file] = await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).click()]);
 const path = await file.path();
 assert(readFileSync(path).subarray(0,5).equals(Buffer.from('%PDF-')));
 if (name && evidence) await file.saveAs(join(evidence,name));
 return {path, name:file.suggestedFilename()};
}
async function noOverflow(page,width) {
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
}
async function assistant(page,question,expect) {
 const text=page.getByRole('textbox',{name:'Ask the demo assistant'});
 await text.fill(question);
 await text.press('Enter');
 await page.locator('#chat').getByText(expect,{exact:false}).last().waitFor();
}
async function select(page,name,value) {await page.getByLabel(name,{exact:true}).selectOption(value);}
const btn=(page,name)=>page.getByRole('button',{name,exact:true});
const heading=(page,name)=>page.getByRole('heading',{name,exact:true});

async function startForm(page) {
 await page.goto(base+'/nox/demo/?mode=create');
 await heading(page,'Agreement templates').waitFor();
 await page.locator('.template-card').first().getByRole('button',{name:'Preview template'}).click();
 await page.getByRole('dialog').getByRole('button',{name:'Create document'}).click();
 await heading(page,'Service Agreement').waitFor();
}

async function toQuote(page,filled=true) {
 if (!filled) {
  await select(page,'State or jurisdiction','Karnataka');
  await select(page,'Agreement type','Service Agreement');
  await select(page,'Already signed?','no');
 }
 await btn(page,'Check eligibility').click();
 await heading(page,'Stamp details').waitFor();
 if (!filled) {
  await page.getByLabel('First party',{exact:true}).fill('Fictional Provider');
  await page.getByLabel('Second party',{exact:true}).fill('Fictional Customer');
  await page.getByLabel('Consideration (INR)',{exact:true}).fill('50000');
 }
 await select(page,'Purchaser','first');
 await select(page,'Stamp duty payer','shared');
 await btn(page,'Generate simulated quote').click();
 await heading(page,'Review order').waitFor();
 assert.match(await page.locator('#workflow-card').innerText(),/135\.40/);
}

async function track(context) {
 const requests=[],errors=[];
 context.on('request',r=>requests.push({url:r.url(),method:r.method(),body:r.postData()}));
 context.on('page',page=>{
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{ if (response.status()>=400) errors.push(response.status()+' '+response.url()); });
  page.on('console',msg=>{if(msg.type()==='error') errors.push(msg.text()+' '+msg.location().url);});
 });
 return ()=>{
  assert.deepEqual(errors,[]);
  assert(requests.every(r=>r.url.startsWith(base+'/') && r.method==='GET' && r.body===null));
  assert(requests.every(r=>!r.url.includes('UNTRUSTED_TEXT')));
 };
}

(async()=>{
 if(evidence) mkdirSync(evidence,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.NOX_CHROMIUM || undefined});
 try {
  const desktop=await browser.newContext({viewport:{width:desktopWidth,height:900},reducedMotion:'reduce'});
  const verifyTraffic=await track(desktop);
  const page=await desktop.newPage();
  page.setDefaultTimeout(9000);
  await page.goto(base+'/nox/');
  await heading(page,'From first draft to signed agreement.').waitFor();
  await shot(page,'02 Desktop NOX entry.png');
  await btn(page,'See how it works').click();
  await page.getByRole('link',{name:'Sample agreement demo',exact:true}).click();
  await heading(page,'Agreement templates').waitFor();
  await shot(page,'03 Desktop templates.png');
  await page.locator('.template-card').first().getByRole('button',{name:'Create document'}).click();
  await btn(page,'Review & stamp').click();
  await page.getByText('Complete or correct Agreement date before finalizing.').waitFor();
  await page.locator('#field-title').fill('Manual Service Agreement');
  await page.locator('#field-date').fill('2026-12-06');
  await page.locator('#field-location').fill('Bengaluru');
  await page.locator('#field-jurisdiction').selectOption('Karnataka');
  for (const prefix of ['provider','client']) {
   await page.locator('#section-'+prefix+' summary').click();
   await page.locator('#field-'+prefix+'Name').fill('Fictional '+prefix);
   await page.locator('#field-'+prefix+'Type').selectOption('Company');
   await page.locator('#field-'+prefix+'Address').fill('Sample Road, Bengaluru');
  }
  await page.locator('#section-commercial summary').click();
  for (const [field,value] of Object.entries({services:'Design a fictional website',scope:'Build and test five pages',deliverables:'Website and user guide',amount:'50000',advance:'50',remaining:'After acceptance',timeline:'30 days'})) {
   await page.locator('#field-'+field).fill(value);
  }
  await assistant(page,'How much is the advance?','INR 25,000.00');
  await page.locator('#field-amount').fill('60000');
  await assistant(page,'Explain payment terms','INR 30,000.00');
  await page.locator('#section-basic summary').click();
  assert.equal(await page.locator('#field-title').inputValue(),'Manual Service Agreement');
  await page.locator('#field-title').fill('UNTRUSTED_TEXT <img src=x onerror=alert(1)>');
  await page.locator('#transcript').evaluate(el=>{el.open=true;});
  await page.locator('#agreement-text').getByText('UNTRUSTED_TEXT',{exact:false}).waitFor();
  assert.equal(await page.locator('#agreement-text img').count(),0);
  await page.locator('#field-title').fill('Manual Service Agreement');
  await assistant(page,'Suggest maintenance','Here is illustrative wording');
  await btn(page,'Dismiss suggestion').click();
  assert.equal(await page.locator('#clause-toggle-maintenance').isChecked(),false);
  await assistant(page,'Add confidentiality','protect it from unauthorized disclosure');
  await btn(page,'Add Confidentiality').click();
  assert.equal(await page.locator('#clause-toggle-confidentiality').isChecked(),true);
  await page.locator('#field-confidentiality').fill('Fictional commercial terms remain confidential.');
  await page.locator('#agreement-text').getByText('Fictional commercial terms remain confidential.',{exact:false}).waitFor();
  await assistant(page,'Will it rain?', 'I can help with');
  await page.locator('#transcript').evaluate(el=>{el.open=false;});
  await page.evaluate(()=>window.scrollTo(0,0));
  await shot(page,'04 Desktop editing and assistant.png');
  await btn(page,'Fullscreen').click();
  await page.locator('#full-page canvas').waitFor();
  await page.keyboard.press('Escape');
  const agreement=await download(page,'Download draft','Agreement evidence.pdf');
  assert.equal(agreement.name,'Manual Service Agreement.pdf');
  await btn(page,'Review & stamp').click();
  await heading(page,'Eligibility').waitFor();
  const oldRevision=await page.locator('#workflow-document').innerText();
  await select(page,'State or jurisdiction','Delhi');
  await btn(page,'Check eligibility').click();
  await page.getByText('Review required.',{exact:false}).waitFor();
  await select(page,'State or jurisdiction','Karnataka');
  await toQuote(page);
  await shot(page,'05 Desktop simulated quote.png');
  await btn(page,'Continue to payment simulation').click();
  await btn(page,'Simulate failed payment').click();
  await page.getByText('Simulated payment failed.',{exact:false}).waitFor();
  await btn(page,'Retry with simulated success').click();
  await btn(page,'Simulate provider failure').click();
  await page.getByText('mock provider returned a failure',{exact:false}).waitFor();
  await btn(page,'Simulate delayed response').click();
  await page.getByText('Mock provider response delayed.',{exact:false}).waitFor();
  await btn(page,'Resume mock provider').click();
  assert.equal(await page.getByText('Demo artifact generated',{exact:true}).count(),1);
  const first=await download(page,'Download demo stamp summary','Demo stamp workflow summary evidence.pdf');
  const second=await download(page,'Download demo stamp summary');
  assert.equal(first.name,second.name);
  assert(readFileSync(first.path).equals(readFileSync(second.path)));
  assert.equal(await page.getByText('Demo artifact generated',{exact:true}).count(),1);
  await download(page,'Download agreement PDF','Finalized agreement evidence.pdf');
  await shot(page,'06 Desktop demo issuance.png');
  await btn(page,'← Back to document').click();
  await page.locator('#section-commercial summary').click();
  await page.locator('#field-amount').fill('65000');
  await page.getByText('Document updated.',{exact:false}).waitFor();
  await btn(page,'Review & stamp').click();
  await heading(page,'Eligibility').waitFor();
  assert.notEqual(await page.locator('#workflow-document').innerText(),oldRevision);
  await btn(page,'Reset demo').click();
  await page.getByRole('dialog').getByRole('button',{name:'Reset demo',exact:true}).click();
  await heading(page,'Prepare a document').waitFor();
  assert.equal(await page.locator('#form-sections input').count(),0);
  assert.equal((await page.goto(base+'/e-stamp/drafts/')).status(),200);
  await page.locator('#login').waitFor();
  assert.equal(await page.locator('#editor').isVisible(),false);
  await page.getByRole('link',{name:'Continue without signing in'}).click();
  await heading(page,'Review an existing PDF').waitFor();
  await btn(page,'Use a sample PDF').click();
  await page.locator('#page-view canvas').waitFor();
  assert(await btn(page,'Review & stamp').isEnabled());
  await desktop.close();
  verifyTraffic();
  console.log('Desktop creation, assistant, checkout simulation, revision invalidation, reset, protected editor and network checks passed.');

  for (const width of [360,390,768,1024,1440]) {
   const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce',hasTouch:width<1024});
   const verify=await track(context);
   const p=await context.newPage();
   p.setDefaultTimeout(9000);
   await startForm(p);
   await btn(p,'Load sample agreement').click();
   await noOverflow(p,width);
   if(width<1024){
    await btn(p,'Document preview').click();
    await p.locator('#page-view canvas').waitFor();
    assert.equal(await p.locator('.details').isVisible(),false);
    if(width===390) await shot(p,'07 Mobile document preview.png');
    await btn(p,'Assistant').click();
    await btn(p,'Collapse').click();
    assert.equal(await p.locator('#assistant-body').isVisible(),false);
    await btn(p,'Expand').click();
    await assistant(p,'How much is the advance?','INR 25,000.00');
    if(width===390) await shot(p,'08 Mobile assistant.png');
    await btn(p,'Details').click();
    assert.equal(await p.locator('#field-title').inputValue(),'Website Development Service Agreement');
    if(width===390) await shot(p,'09 Mobile details.png');
   }
   await btn(p,'Review & stamp').click();
   await toQuote(p);
   await btn(p,'Continue to payment simulation').click();
   if(width===360) {
    await btn(p,'Cancel simulation').click();
    await btn(p,'Start payment again').click();
    await btn(p,'Continue to payment simulation').click();
   }
   await btn(p,'Simulate successful payment').click();
   await btn(p,'Simulate successful issuance').click();
   await noOverflow(p,width);
   if(width===390) await shot(p,'10 Mobile demo issuance.png');
   await download(p,'Download demo stamp summary');
   const clean=await context.newPage();
   await clean.goto(base+'/nox/demo/?mode=create');
   await clean.locator('.template-card').first().getByRole('button',{name:'Create document'}).click();
   assert.equal(await clean.locator('#field-title').inputValue(),'Service Agreement');
   await context.close();
   verify();
   console.log(`${width}px workflow, width and independent tab state passed.`);
  }

  const context=await browser.newContext({viewport:{width:390,height:850},reducedMotion:'reduce'});
  const verify=await track(context);
  const p=await context.newPage();
  p.setDefaultTimeout(9000);
  await p.goto(base+'/nox/');
  await p.getByRole('link',{name:'Upload an existing document',exact:true}).click();
  await heading(p,'Review an existing PDF').waitFor();
  await p.locator('#pick-file').setInputFiles({name:'Invalid.pdf',mimeType:'application/pdf',buffer:Buffer.from('invalid text')});
  await p.getByText('The selected file is not a valid PDF.').waitFor();
  await p.locator('#pick-file').setInputFiles({name:'Oversized.pdf',mimeType:'application/pdf',buffer:Buffer.alloc(15_000_001)});
  await p.getByText('Choose a PDF under 15 MB.').waitFor();
  await btn(p,'Use a sample PDF').click();
  await p.locator('#page-view canvas').waitFor();
  const upload=await download(p,'Download original');
  await btn(p,'Details').click();
  await btn(p,'Remove PDF').click();
  assert(await btn(p,'Review & stamp').isDisabled());
  await btn(p,'Use a sample PDF').click();
  await p.locator('#page-view canvas').waitFor();
  const bytes=Array.from(readFileSync(upload.path));
  await btn(p,'Details').click();
  const transfer=await p.evaluateHandle(bytes=>{
   const data=new DataTransfer();
   data.items.add(new File([new Uint8Array(bytes)],'Dropped sample.pdf',{type:'application/pdf'}));
   return data;
  },bytes);
  await p.locator('#dropzone').dispatchEvent('drop',{dataTransfer:transfer});
  await p.waitForFunction(()=>document.getElementById('upload-name').textContent==='Dropped sample.pdf');
  await btn(p,'Review & stamp').click();
  await toQuote(p,false);
  await btn(p,'Continue to payment simulation').click();
  await btn(p,'Simulate successful payment').click();
  await btn(p,'Simulate successful issuance').click();
  const original=await download(p,'Download agreement PDF');
  assert(readFileSync(upload.path).equals(readFileSync(original.path)));
  await context.close();
  verify();
  console.log('Local upload, oversized/invalid files, remove/reload, stamping and byte-identical original PDF passed.');

  if(evidence && process.env.NOX_BASELINE_URL) {
   const before=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
   await before.goto(process.env.NOX_BASELINE_URL+'/nox/');
   await before.evaluate(()=>document.fonts.ready);
   await shot(before,'01 Desktop NOX before.png');
   await before.close();
  }
  const desktopOverview=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  await desktopOverview.goto(base+'/nox/#execute');
  await desktopOverview.getByRole('button',{name:/Apply digital stamp/}).click();
  await heading(desktopOverview,'E-Stamp').waitFor();
  await desktopOverview.goto(base+'/nox/#noxDesktopExecute');
  await desktopOverview.locator('#noxWorkflowShell').getByRole('tab',{name:/Stamp/}).click();
  await heading(desktopOverview,'Explore E-Stamp Placement').waitFor();
  await desktopOverview.close();

  const mobileOverview=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  await mobileOverview.goto(base+'/nox/#product-tour');
  await mobileOverview.locator('#noxHeroExplainer').waitFor();
  await mobileOverview.locator('#noxExpNext').click();
  assert.match(await mobileOverview.locator('#noxExpCounter').innerText(),/02/);
  await mobileOverview.close();
  console.log('Desktop workflow and mobile explainer controls passed.');
  if(evidence){
   const generated=execFileSync('pdfinfo',[join(evidence,'Agreement evidence.pdf')],{encoding:'utf8'});
   const summary=execFileSync('pdfinfo',[join(evidence,'Demo stamp workflow summary evidence.pdf')],{encoding:'utf8'});
   console.log(generated.match(/Pages:.*|Page size:.*/g),summary.match(/Pages:.*|Page size:.*/g));
  }
 } finally {await browser.close();}
})().catch(error=>{console.error(error); process.exitCode=1;});
