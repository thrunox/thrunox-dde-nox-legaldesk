// Run with node tests/nox-convert.cjs against a server rooted at public/.
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const base = process.env.NOX_TEST_URL || 'http://127.0.0.1:8000';

(async()=>{
  const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  try {
    const page=await browser.newPage({viewport:{width:320,height:820}});
    const unexpected=[];
    page.on('request',r=>{
      if(r.method()!=='GET'||new URL(r.url()).origin!==new URL(base).origin)unexpected.push(r.url());
    });
    await page.goto(base+'/nox/convert/?tool=image-to-pdf');
    const images=await page.evaluate(()=>{
      const c=document.createElement('canvas');
      return ['red','blue'].map(color=>{
        const ctx=c.getContext('2d');
        ctx.fillStyle=color;
        ctx.fillRect(0,0,c.width,c.height);
        return c.toDataURL().split(',')[1];
      });
    });
    await page.setInputFiles('#source',images.map((data,i)=>({
      name:i+'.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')
    })));
    async function convert(ext){
      await page.click('#convert');
      await page.waitForSelector('#convert:enabled');
      assert.equal(await page.innerText('#error'),'');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      return page.locator('.download').evaluate(async(a,ext)=>{
        if(!a.download.endsWith('.'+ext))throw Error(a.download);
        const blob=await (await fetch(a.href)).blob();
        const dt=new DataTransfer();
        dt.items.add(new File([blob],a.download,{type:blob.type}));
        window.result=dt;
        return blob.size;
      },ext);
    }
    assert.ok(await convert('pdf'));
    const pdf=await page.evaluate(async()=>Array.from(new Uint8Array(await result.files[0].arrayBuffer())));
    async function open(tool,bytes,name='sample.pdf'){
      await page.goto(base+'/nox/convert/?tool='+tool);
      await page.waitForSelector('#source:enabled');
      await page.setInputFiles('#source',{name,buffer:Buffer.from(bytes),mimeType:'application/octet-stream'});
    }
    await open('pdf-to-image',pdf);
    await convert('zip');
    assert.deepEqual(await page.evaluate(async()=>{
      const {unzipSync}=await import('/nox/split-pdf/vendor/fflate-0.8.3.js');
      return Object.keys(unzipSync(new Uint8Array(await result.files[0].arrayBuffer())));
    }),['page-001.png','page-002.png']);
    await open('pdf-to-doc',pdf);
    await page.click('#convert');
    await page.waitForSelector('#convert:enabled');
    assert.match(await page.innerText('#error'),/no selectable text/);
    await page.selectOption('select','layout');
    await convert('docx');
    await page.setViewportSize({width:1366,height:880});
    const word=await page.evaluate(async()=>{
      const {makeWord}=await import('/nox/convert/word.js');
      return Array.from(new Uint8Array(await makeWord(['Alpha','Beta']).arrayBuffer()));
    });
    await open('doc-to-pdf',word,'input.docx');
    await convert('pdf');
    await open('pdf-to-doc',await page.evaluate(async()=>Array.from(new Uint8Array(await result.files[0].arrayBuffer()))));
    await convert('docx');
    const text=await page.evaluate(async()=>{
      const {readWord}=await import('/nox/convert/word.js');
      return readWord(new Uint8Array(await result.files[0].arrayBuffer()));
    });
    assert.match(text,/Alpha[\s\S]*Beta/);
    assert.deepEqual(unexpected,[]);
    console.log('NOX converters passed');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
