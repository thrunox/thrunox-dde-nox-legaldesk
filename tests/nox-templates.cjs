// Serve public/ locally. No execution provider calls or credentials required.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const base=process.env.NOX_TEST_URL||'http://127.0.0.1:8000';
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true});
  page.setDefaultTimeout(30000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.method()!=='GET'&&r.url()!==base+'/api/nox-wallet.php')errors.push(r.method())});
  page.on('dialog',d=>d.accept());
  await page.goto(base+'/nox/login/');
  await page.fill('#pin','1234');
  await page.click('#enter');
  await page.click('#compare');
  await page.click('[data-upgrade=agent]');
  await page.click('#confirm');
  await page.waitForSelector('#desk');
  await page.click('#buy');
  await page.check('[name=pack][value="500"]');
  await page.click('#purchase .primary');
  await page.waitForFunction(()=>document.querySelector('#balance').textContent==='1250');
  await page.click('.studio');
  await page.waitForSelector('article');
  for(const width of [320,390,768,1024,1440]){
   await page.setViewportSize({width,height:840});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  const [templates,groups]=await page.evaluate(async()=>{
   const {catalog,categories}=await import('./catalog.js');
   const {createDraft,check,fields,layout,exportPdf,exportWord}=await import('./document.js');
   const {PDFDocument}=await import('../split-pdf/vendor/pdf-lib-1.17.1.js');
   const {readWord}=await import('../convert/word.js');
   const open=catalog.filter(t=>t.group==='General Open Templates');
   if(open.length!==7||open.some(t=>!t.notice.includes('Obtain legal approval before use.')))throw Error('Missing reviewer notice');
   if(catalog.filter(t=>t.source).length!==238)throw Error('Missing Thrunox template');
   for(const t of catalog){
    const d=createDraft(t);
    if(!check(d))throw Error('Expected missing fields for '+t.id);
    for(const key of fields(d))d.values[key]='Example '+key;
    if(check(d))throw Error(check(d));
    const pages=layout(d);
    const file=await PDFDocument.load(await (await exportPdf(pages)).arrayBuffer());
    if(file.getPageCount()!==pages.length)throw Error(t.id);
    const word=readWord(new Uint8Array(await exportWord(d).arrayBuffer()));
    if(!word.includes('Example')||word.includes('['))throw Error(t.id);
   }
   const long=createDraft(catalog[0]);
   long.notes='More text here. '.repeat(200);
   if(layout(long).length<2)throw Error('Page break missing');
   return [new Set(catalog.map(t=>t.id)).size,categories.length];
  });
  assert.equal(templates,288);assert.equal(groups,28);
  await page.setViewportSize({width:390,height:844});
  await page.selectOption('#category','Corporate');
  assert.equal(await page.innerText('#count'),'53 templates');
  while(await page.isVisible('#more'))await page.click('#more');
  assert.equal(await page.locator('#cards article').count(),53);
  for(const [cat,expected] of [['NDA',8],['HR',13],['Healthcare',10],['Finance',14],['Specialised Business & Legal Documents',15],['Legal',10],['Litigation',15],['Property',13],['Business & Venture Agreements',10],['Technology & Intellectual Property Agreements',11],['Supply Chain & Operations Agreements',11],['Personal & Family Legal Documents',11],['Education & Student Documents',3]]){
   await page.selectOption('#category',cat);
   assert.equal(await page.innerText('#count'),expected+' templates');
  }
  await page.selectOption('#category','Corporate');
  await page.fill('#query','NOX-T088');
  await page.locator('.cardOpen').click();
  await page.getByText('Use this template').click();
  await page.getByText('+ Additional provision · AI or manual').click();
  await page.locator('#modal textarea').first().fill('Service terms');
  await page.evaluate(()=>Object.defineProperty(window,'LanguageModel',{value:{
    availability:async()=>'available',
    create:async()=>({prompt:async()=>'Example clause',destroy(){}})
  }}));
  await page.getByText(/Draft with AI/).click();
  await page.waitForFunction(()=>document.querySelector('[data-wallet-link]').textContent.includes('1247 credits'));
  await page.locator('#modal textarea').last().fill('Reviewed example provision');
  await page.getByText('Add reviewed provision').click();
  const sections=await page.locator('.block textarea').evaluateAll(items=>items.map(i=>i.value));
  assert.match(sections[sections.indexOf('Reviewed example provision')+1],/^Schedule A/);
  await page.reload();
  await page.waitForSelector('#cards article');
  await page.fill('#query','mutual nda');
  await page.locator('article .star').first().tap();
  await page.locator('#tabs').getByText('Saved',{exact:true}).tap();
  assert.equal(await page.locator('#cards article').count(),1);
  await page.locator('.cardOpen').tap();
  await page.getByText('Use this template').tap();
  await page.waitForSelector('#panel input,#panel textarea');
  for(const field of await page.locator('#panel input,#panel textarea').all())await field.fill('Test entry');
  await page.locator('#steps button').nth(1).tap();
  await page.getByText('+ Add section').tap();
  await page.locator('.block textarea').last().fill('Additional clause');
  await page.click('#save');
  await page.getByText('Saved locally. Automatic saving is on.').waitFor();
  await page.reload();
  await page.waitForSelector('#cards article');
  await page.tap('#myDrafts');
  await page.getByText('Open',{exact:true}).tap();
  await page.locator('#steps button').nth(2).tap();
  await page.getByText(/All fields complete/).waitFor();
  await page.locator('#steps button').nth(3).tap();
  await page.waitForSelector('a[download]');
  assert.equal(await page.locator('#panel button:disabled').count(),1);
  await page.getByText('eStamp & eSign',{exact:true}).click();
  await page.check('.consent input');
  assert.equal(await page.locator('#panel button:disabled').count(),0);
  // Both file formats must use the exact fields from the edited draft.
  const checked=await page.evaluate(async()=>{
   const {catalog}=await import('./catalog.js');
   const {fields,createDraft}=await import('./document.js');
   const {workbook,csvHeader,importRows}=await import('./spreadsheet.js');
   const {unzipSync}=await import('../split-pdf/vendor/fflate-0.8.3.js');
   for(const t of catalog){
    const keys=fields(createDraft(t));
    const xlsx=unzipSync(new Uint8Array(await workbook(keys).arrayBuffer()));
    const xml=new DOMParser().parseFromString(new TextDecoder().decode(xlsx['xl/worksheets/sheet1.xml']),'application/xml');
    const headers=Array.from(xml.getElementsByTagNameNS('*','t'),n=>n.textContent);
    if(JSON.stringify(keys)!==JSON.stringify(headers))throw Error(t.id);
    const values=keys.map((k,i)=>i===0?'"Line one, ""quoted""\nLine two"':'Example').join(',');
    const file=new File([csvHeader(keys),values],'sheet.csv');
    const rows=await importRows(file,keys);
    if(rows[0].values[keys[0]]!=='Line one, "quoted"\nLine two')throw Error(t.id);
   }
   return catalog.length;
  });
  assert.equal(checked,288);
  await page.tap('#bulkOpen');
  await page.waitForSelector('#csv');
  const header=await page.evaluate(async()=>{
   const {catalog}=await import('./catalog.js');
   const {fields,createDraft}=await import('./document.js');
   return fields(createDraft(catalog.find(t=>t.id==='nda'))).reverse();
  });
  const csv=rows=>page.setInputFiles('#batchInput',{name:'batch.csv',mimeType:'text/csv',
   buffer:Buffer.from([header.join(','),...rows].join('\r\n'))});
  const rows=Array.from({length:501},(_,i)=>header.map(()=>('Row-'+(i+1))).join(','));
  await csv(rows);
  await page.waitForSelector('#batchStatus.error');
  assert.match(await page.innerText('#batchStatus'),/500/);
  await csv(['missing']);
  await page.waitForFunction(()=>document.getElementById('batchStatus').textContent.includes('Row 2'));
  assert.equal(await page.isVisible('#batchLink'),false);
  await csv(rows.slice(0,100));
  await page.waitForSelector('#batchRow');
  assert.equal(await page.locator('#batchRow option').count(),100);
  await page.tap('#batchZoom');
  assert.equal(await page.getAttribute('#batchZoom','aria-pressed'),'true');
  await page.tap('#nextRow');
  await page.tap('#batchDetails summary');
  assert.equal(await page.locator('#batchValues dd').first().innerText(),'Row-2');
  await page.tap('#batchDetails summary');
  await page.check('#batchConsent');
  await page.evaluate(()=>{document.getElementById('makeBatch').click();document.getElementById('batchStop').click()});
  assert.equal(await page.isVisible('#batchLink'),false);
  await page.tap('#makeBatch');
  await page.waitForSelector('#batchLink:visible',{timeout:60000});
  const archive=await page.evaluate(async()=>{
   const {unzipSync}=await import('../split-pdf/vendor/fflate-0.8.3.js');
   const {PDFDocument}=await import('../split-pdf/vendor/pdf-lib-1.17.1.js');
   const zip=unzipSync(new Uint8Array(await (await fetch(document.getElementById('batchLink').href)).arrayBuffer()));
   for(const data of Object.values(zip))await PDFDocument.load(data);
   return Object.keys(zip);
  });
  assert.equal(archive.length,100);
  assert.match(await page.innerText('[data-wallet-link]'),/1146 credits/);
  assert.ok(archive.includes('nda-row-101.pdf'));
  await page.click('#batchClose');
  await page.tap('#bulkOpen');
  assert.equal(await page.isVisible('#batchLink'),false);
  assert.deepEqual(errors,[]);
  console.log('Template catalogue, exports, draft, review and batch checks passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
