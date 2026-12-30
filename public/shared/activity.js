(() => {
  if (window.top !== window.self || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const routes = {nox:'Home',templates:'Templates',login:'Login','e-stamp':'E-stamp',drafts:'Drafts',prepare:'Prepare',tools:'PDF tools',ocr:'OCR','split-pdf':'Split PDF',hero:'Home'};
  const path = location.pathname.replace(/index\.(html|php)$/,'').split('/').filter(Boolean).pop();
  // Only catalog routes can supply a label. Never log a raw URL, query or filename.
  const tools = {
    "/nox/#tool-merge": "Merge PDF",
    "/nox/split-pdf/": "Split PDF",
    "/nox/organize/?mode=rearrange": "Rearrange",
    "/nox/organize/?mode=extract": "Extract Pages",
    "/nox/organize/?mode=delete": "Delete Pages",
    "/nox/organize/?mode=rotate": "Rotate Pages",
    "/nox/prepare/?tool=pagination": "Pagination",
    "/nox/prepare/?tool=index": "Auto Index",
    "/nox/prepare/?tool=annexures": "Annexures",
    "/nox/prepare/?tool=bookmarks": "Bookmarks",
    "/nox/prepare/?tool=rebuild": "Rebuild Index",
    "/nox/prepare/?tool=court": "Court Formatting",
    "/nox/convert/?tool=image-to-pdf": "Image to PDF",
    "/nox/convert/?tool=pdf-to-image": "PDF to Image",
    "/nox/convert/?tool=doc-to-pdf": "DOC to PDF",
    "/nox/convert/?tool=pdf-to-doc": "PDF to DOC",
    "/nox/ocr/?tool=ocr": "OCR",
    "/nox/ocr/?tool=searchable-pdf": "Searchable PDF",
    "/nox/security/?tool=protect": "Protect PDF",
    "/nox/security/?tool=unlock": "Unlock PDF",
    "/nox/optimize/?tool=compress": "Compress PDF",
    "/nox/optimize/?tool=watermark": "Watermark",
    "/nox/review/?tool=compare": "Compare PDF",
    "/nox/review/?tool=hash": "Verify File Hash"
};
  const tool = () => tools[location.pathname+location.search+location.hash];
  const feature = () => {
    if(path==='nox' && location.hash==='#tool-merge') return 'Organize';
    if(path==='nox' && location.hash==='#manage') return 'Drafts';
    const key = path || document.querySelector('main.page-view.active')?.id.slice(5) || 'about';
    return routes[key] || key[0].toUpperCase()+key.slice(1);
  };
  function send(action,area=feature()) {
    // Allocate once per UI action. A retry must reuse the exact request.
    const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
    const options={method:'POST',keepalive:true,headers:{'X-Thrunox':'activity','Idempotency-Key':key},
      body:JSON.stringify({feature:area,action,tool:tool(),eventId:key})};
    async function deliver(){
      try{
        const response=await fetch('/api/activity.php',options);
        if(response.status<500 && response.status!==408)return;
      }catch{ /* A lost response may follow a successful write. */ }
      setTimeout(()=>fetch('/api/activity.php',options).catch(()=>{}),500+Math.random()*500);
    }
    deliver();
  }
  let last = feature();
  function view() {
    send(tool() ? 'Page view · '+tool() : 'Page view');
  }
  let accountRefresh=false;
  if(path==='login') {
    try {
      const timestamp=Number(sessionStorage.getItem('nox-account-refresh'));
      sessionStorage.removeItem('nox-account-refresh');
      accountRefresh=Date.now()-timestamp<15000;
    } catch {}
  }
  if(!accountRefresh) view();
  if(path==='nox') window.addEventListener('hashchange',()=>{
    if(feature()!==last){last=feature();view()}
  });
  if (!path) new MutationObserver(()=>{
    if (feature()!==last) { last=feature(); send('Page view'); }
  }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
  setInterval(()=>{if(!document.hidden) send('Heartbeat')},60000);
  document.addEventListener('click',e=>{
    const button=e.target.closest('button,a,[role="button"]');
    // A submit or a dedicated feature event already describes these actions.
    if (!e.isTrusted || !button || button.hasAttribute('data-traced') ||
        (button.form && button.type==='submit') ||
        (path==='login' && button.id==='logout')) return;
    // The destination records a view, including same-page section changes.
    if(button.matches('a[href]') && button.origin===location.origin &&
       (button.pathname!==location.pathname || button.search!==location.search ||
       (!path && /^#(about|services|industries|innovation|careers|contact)$/.test(button.hash)) ||
       (path==='nox' && ['#manage','#tool-merge'].includes(button.hash)))) return;
    if(path==='login'){
      if(button.dataset.upgrade || ['decline','cancel'].includes(button.id)) return;
      if(button.id==='compare')return send('Click · compare-plans','Membership');
      if(button.id==='buy')return send('Click · buy-credits','Membership');
    }
    if(!path){
      if(button.matches('.btn-inquiry'))return send('Click · quick-inquiry','Contact');
      if(button.matches('[onclick*="privacyModal"]'))return send('Click · privacy-policy');
      if(button.matches('[onclick*="termsModal"]'))return send('Click · terms');
      if(button.matches('[onclick^="prefillContactForm"]'))return;
      if(button.getAttribute('aria-label')==='Next Slide')return send('Click · next-slide');
      if(button.getAttribute('aria-label')==='Previous Slide')return send('Click · previous-slide');
    }
    if(path==='hero'){
      const choices=[
        ['frame',['templates','ai-assist','pdf-editor']],
        ['studio',['prepare','stamp','sign','track']],
        ['demo',['prepare','stamp','sign','track']],
        ['selectService',['prepare','stamp','sign','stamp-and-sign']]
      ];
      for(const [key,labels] of choices){
        const selected=labels[button.dataset[key]];
        if(selected)return send('Click · '+key+'-'+selected);
      }
      if(button.hash==='#execute')return send('Click · explore-execution');
    }
    if(path==='demo'){
      if(button.id==='ld-sign')return send('Click · select-signing','E-sign');
      if(button.id==='ld-stamp')return send('Click · select-stamping','E-stamp');
      if(button.id==='ld-both')return send('Click · select-stamp-and-sign','Demo');
      if(button.dataset.start)return send('Click · '+button.dataset.start);
    }
    const id=button.id || button.dataset.action || '';
    send(/^[\w-]{1,60}$/.test(id) ? 'Click · '+id : 'Click');
  },true);
  document.addEventListener('submit',e=>{
    if(['contactForm','quickInquiryForm','supInquiryForm'].includes(e.target.id) || (path==='login' && ['login','purchase'].includes(e.target.id))) return;
    send('Submit');
  },true);
  document.addEventListener('catalog-open',e=>send(e.detail));
})();
