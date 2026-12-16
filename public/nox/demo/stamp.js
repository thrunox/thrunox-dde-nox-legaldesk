import {h,button} from './dom.js';
const {localOnly}=await import('./output-guide.js'+new URL(import.meta.url).search);
const version=new URL(import.meta.url).search;
const {previewButton}=await import('./preview-pdf.js'+version);
const {demoOrder,eligibility,makeQuote,number,paymentNote,agreements,organizations,sampleSeries,seriesFor}=await import('./model.js'+version);
const {exportPdf,summaryPages}=await import('./document.js'+version);

const stepLabels=['Agreement','Parties','Stamps','Review','Payment','Result'];
const choices=items=>items.map(item=>[item,item]);
const dt=(label,value)=>[h('dt',{},label),h('dd',{},value)];
const sample={
  jurisdiction:'Karnataka',type:'Service Agreement',currency:'INR',signed:'no',amount:'12500',
  first:'Asha Rao',second:'Ravi Sen',firstType:'Individual',secondType:'Individual',
  firstAddress:'10 Example Lane, Bengaluru',secondAddress:'25 Sample Road, Mysuru',
  firstPin:'560001',secondPin:'570001',firstState:'Karnataka',secondState:'Karnataka',
  payer:'first',purchaser:'first',purpose:'Sample website design services',value:'100',quantity:'1'
};

export function stampSummaryButton(artifact,download){
  const control=button('Download demo stamp summary',async()=>{
    control.disabled=true;
    control.textContent='Preparing PDF…';
    try{
      const blob=await exportPdf(summaryPages(artifact));
      if(control.isConnected)download(blob,artifact.ref+'-workflow-summary.pdf');
      control.textContent='Download demo stamp summary';
    }catch{
      control.textContent='Download failed. Retry stamp summary';
    }finally{control.disabled=false}
  });
  return control;
}

export function stamping({stampAndSign,journey,root,steps,headline,documentLine,download}) {
  let revision,details,quote,order,onSign,current=0,error='',seriesId='';
  function field(id,label,type='text',options=[],optional=false){
    const attr={name:id,id:'stamp-'+id,required:!optional,autocomplete:'off'};
    const control=type==='select'
      ? h('select',attr,h('option',{value:''},'Choose…'),options.map(([value,text])=>h('option',{value},text)))
      : h('input',{...attr,type,maxlength:id.endsWith('Address')?500:120});
    if(type==='number')Object.assign(control,{min:0,max:100000000,step:'0.01'});
    if(id.endsWith('Pin'))Object.assign(control,{inputMode:'numeric',pattern:'[1-9][0-9]{5}',maxLength:6,title:'Enter a six-digit PIN starting with 1–9'});
    control.value=details[id]??'';
    const update=()=>{
      const next=control.value.trim();
      if(id==='jurisdiction'&&next!==details[id]){
        details.value='';details.quantity='1';
        details.article='';control.form.elements.article.value='';
      }
      details[id]=next;
      control.setCustomValidity(control.required&&control.value&&!next?'Enter a value.':'');
    };
    control.oninput=update;
    return h('label',{class:'field-row'},h('span',{},label+(optional?' · optional':''),localOnly('NOX uses sample stamp inventory.')),control);
  }
  function form(label,submit,children,back){
    const actions=h('div',{class:'actions'});
    if(back)actions.append(button('Back',back));
    actions.append(h('button',{type:'submit',class:'btn primary'},label));
    const form=h('form',{class:'stamp-form'},...children,actions);
    form.onsubmit=e=>{e.preventDefault();submit()};
    return form;
  }
  function setStep(step,message=''){
    current=step;error=message;
    if(step<3){quote=undefined;order=undefined}
    render();
    root.querySelector('h2').focus({preventScroll:true});
    steps.scrollIntoView({block:'start'});
  }
  function seriesPicker(){
    const input=h('input',{name:'stampSeries',required:true,maxlength:100,autocomplete:'off',placeholder:'Paste the sandbox Series ID'});
    input.value=seriesId;
    input.oninput=()=>input.setCustomValidity('');
    const select=form('Continue to signer',()=>{
      const id=input.value.trim();
      if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id)){
        input.setCustomValidity('Enter the Series ID from Stamps, using letters, digits, hyphens or underscores.');
        input.reportValidity();return;
      }
      seriesId=id;
      stampAndSign(id,seriesPicker);
    },[
      h('p',{},'In Leegality sandbox, open Stamps → Stamp Series. Choose a series with an unused stamp.'),
      h('label',{class:'field-row'},h('span',{},'Stamp Series ID'),input),
      h('p',{class:'stamp-help'},'Check the state, stamp value, purpose and both party names in Leegality. Changing the signer here leaves the printed party names unchanged.'),
      h('small',{},'Stock checked on send · One email signer · Virtual Sign · No payment')
    ],()=>setStep(0));
    headline.textContent='eStamp + eSign sandbox';
    documentLine.textContent=revision.fields.name;
    steps.replaceChildren();
    root.replaceChildren(h('h2',{tabindex:'-1'},'Choose a sandbox stamp'),select);
    input.focus();
  }
  function inventory(){
    const doc=revision;
    const pin=h('input',{type:'password',required:true,autocomplete:'off'});
    const note=h('p',{role:'status',class:'stamp-help'},'Only the PIN is sent to NOX. Your PDF stays on this device.');
    const results=h('div',{class:'stamp-content'});
    const panel=form('Load stamp series',async()=>{
      if(submit.disabled)return;
      submit.disabled=true;
      results.replaceChildren();
      note.textContent='Checking Leegality sandbox stock…';
      const body=new FormData();
      body.set('action','stampInventory');
      body.set('pin',pin.value);
      pin.value='';
      try{
        const response=await fetch('/api/nox-sign.php',{method:'POST',body,cache:'no-store',
          headers:{'X-NOX-Sandbox':'1'}});
        const data=await response.json();
        if(!panel.isConnected||doc!==revision)return;
        if(!response.ok||!Array.isArray(data.series)){
          const errors={pin:'Incorrect admin PIN.',limited:'Too many attempts. Try again in five minutes.',
            config:'The sandbox is not configured.',inventory:'Could not read stamp inventory. Check Leegality API access.'};
          note.textContent=errors[data.error]||'Unable to load stamp series. Try again.';
          return;
        }
        if(!data.series.length){note.textContent='No stamp series found in this sandbox.';return}
        const checked=new Date().toLocaleTimeString();
        const select=h('select',{},data.series.map((s,i)=>h('option',{value:i},
          s.seriesNumber+' · '+s.state+' · '+number(s.denomination))));
        const review=h('div',{class:'stamp-content'});
        const show=()=>{
          const s=data.series[Number(select.value)];
          review.replaceChildren(h('dl',{class:'summary'},
            dt('Series',s.seriesNumber),dt('State',s.state),dt('Stamp value',number(s.denomination)),
            dt('Unused',s.unused??'Unknown'),dt('Reserved',s.reserved??'Unknown'),
            dt('Purpose',s.purpose||'Not supplied'),dt('First party',s.firstPartyName||'Not supplied'),
            dt('Second party',s.secondPartyName||'Not supplied'),dt('Stamp wording',s.legend||'Not supplied')),
            h('p',{class:'stamp-help'},'Stock checked at '+checked+'. No stamp reserved.'),
            s.unused>0?previewButton({revision:doc,series:s},download):
              h('p',{class:'warning'},s.unused===0?'No unused stamps in this series.':'Available stock could not be verified.'),
            h('p',{class:'warning'},'Preview only. To use a stamp from this series, choose eStamp + eSign.'));
        };
        select.onchange=show;
        results.replaceChildren(h('label',{class:'field-row'},h('span',{},'Leegality stamp series'),select),review);
        show();
        panel.remove();
        results.append(button('Check again',inventory),button('Back to local preview',()=>setStep(0)));
        select.focus();
      }catch{
        note.textContent='Inventory unavailable. Check your connection and try again.';
      }finally{submit.disabled=false}
    },[h('label',{class:'field-row'},h('span',{},'Staging admin PIN'),pin),note],()=>setStep(0));
    const submit=panel.querySelector('[type=submit]');
    headline.textContent='eStamp only · Leegality sandbox';
    steps.replaceChildren();
    root.replaceChildren(h('h2',{tabindex:'-1'},'Check stamp inventory'),panel,results);
    pin.focus();
  }
  function agreement(){
    const fields=h('div',{class:'stamp-fields'},
      field('jurisdiction','State or jurisdiction','select',choices([...Object.keys(sampleSeries),'Other'])),
      field('type','Agreement type','select',choices(agreements)),
      field('amount','Agreement consideration (INR)','number'),
      field('signed','Already signed?','select',[['no','No'],['yes','Yes']]),
      field('date','Execution date','date',[],true),field('purpose','Purpose','text',[],true),
      field('article','Article reference','text',[],true));
    const fromTemplate=Boolean(revision.fields.type);
    if(fromTemplate){
      for(const input of fields.querySelectorAll('input,select')){
        if(!['purpose','article'].includes(input.name))input.disabled=true;
      }
    }
    const sandboxOption=onSign && h('section',{class:'execution-choice'},
      h('strong',{},'Leegality sandbox · eStamp + eSign'),
      h('span',{},'Use an existing stamp series with one signer.'),
      revision.blob.size>15000000?h('small',{},'Choose a PDF of 15 MB or less.'):
        button('Use sandbox stamp',seriesPicker,'btn primary'));
    return form('Continue to parties',()=>{
      const reason=eligibility(details);
      if(reason)setStep(0,reason);else setStep(1);
    },[
      onSign ? [sandboxOption,h('h3',{},'Local preview')] : h('section',{class:'execution-choice'},
        h('strong',{},'Leegality sandbox · eStamp only'),
        h('span',{},'Check available stamps and preview the saved party details. No signing or issuance.'),
        button('Check Leegality inventory',inventory,'btn primary')),
      onSign?undefined:h('h3',{},'Local preview · Sample values'),
      h('p',{class:'stamp-help'},'Use an unsigned sample agreement.'),
      fromTemplate?h('p',{},'Agreement details come from your template. Return to the document to change them.'):
        button('Fill sample stamp details',()=>{details={...sample};setStep(0)}),
      fields,
      h('p',{class:'stamp-help'},'Sample inventory · Unverified rates and articles.')
    ]);
  }
  function parties(){
    const party=(key,title)=>h('fieldset',{class:'recipient'},
      h('legend',{},title),field(key+'Type','Party type','select',choices(organizations)),
      field(key,'Full name or organization'),field(key+'Address','Address','text',[],true),
      field(key+'State','State','text',[],true),field(key+'Pin','PIN code','text',[],true));
    const who=[['first','First party'],['second','Second party']];
    return form('Choose stamps',()=>setStep(2),[
      h('div',{class:'stamp-fields'},party('first','First party'),party('second','Second party')),
      h('div',{class:'stamp-fields'},field('purchaser','Stamp purchaser','select',who),
        field('payer','Who pays the duty?','select',[...who,['shared','Shared by both']]))
    ],()=>setStep(0));
  }
  function totals(q){
    return h('dl',{class:'summary stamp-totals'},
      dt(q.details.quantity+' × '+number(Number(q.details.value)),number(q.duty/100)),
      dt('Example service fee',number(q.fee/100)),dt('Example tax',number(q.tax/100)),
      dt('Simulated total',number(q.total/100)));
  }
  function selection(){
    const items=seriesFor(details.jurisdiction);
    const list=h('fieldset',{class:'denominations'},h('legend',{},'Face value per sample stamp',localOnly()));
    const quantity=h('select',{id:'stamp-quantity',required:true});
    const estimate=h('div',{'aria-live':'polite'});
    function calculate(){
      const q=makeQuote(revision,details);
      estimate.replaceChildren(q?(onSign?totals(q):h('strong',{},'Sample stamp value · '+number(q.duty/100))):h('p',{},'Choose a denomination to see the breakdown.'));
    }
    function select(value){
      const item=items.find(s=>String(s.value)===String(value)&&s.available);
      details.value=item?String(item.value):'';
      quantity.disabled=!item;
      quantity.replaceChildren(...Array.from({length:item?.available||0},(_,i)=>h('option',{value:i+1},String(i+1))));
      quantity.value=Number(details.quantity)<=item?.available?details.quantity:'1';
      details.quantity=quantity.value||'1';
      calculate();
    }
    for(const {value,available} of items){
      const input=h('input',{type:'radio',name:'stamp-value',required:true,value,disabled:!available,
        checked:available>0&&String(value)===details.value});
      input.onchange=()=>select(value);
      list.append(h('label',{},input,h('strong',{},'₹'+value.toLocaleString('en-IN')),h('small',{},available?available+' in sample stock':'Unavailable')));
    }
    quantity.onchange=()=>{details.quantity=quantity.value;calculate()};
    select(details.value);
    return form(onSign?'Review order':'Review stamp preview',()=>{
      quote=makeQuote(revision,details);
      if(!quote)return setStep(2,'Review your party details and choose an available quantity.');
      setStep(3);
    },[
      h('p',{class:'stamp-help'},details.jurisdiction+' · '+details.type+' · Sample inventory only'),
      list,h('label',{class:'field-row'},h('span',{},'Number of stamps',localOnly()),quantity),estimate,
      h('p',{class:'warning'},'Example values only. No live stock is reserved. Check the required duty separately.')
    ],()=>setStep(1));
  }
  function review(){
    const d=quote.details;
    const line=key=>[d[key],d[key+'Type'],d[key+'Address'],d[key+'State'],d[key+'Pin']].filter(Boolean).join(' · ');
    const group=(label,index,...rows)=>h('div',{class:'stamp-group'},
      h('div',{class:'panel-heading'},h('strong',{},label),button('Edit '+label.toLowerCase(),()=>setStep(index),'text-button')),
      h('dl',{class:'summary'},...rows));
    const preview=h('aside',{class:'stamp-proof'},h('strong',{},'SAMPLE — NOT ISSUED'),
      h('small',{},d.jurisdiction+' · '+d.type),h('b',{},number(quote.duty/100)),
      h('span',{},d.quantity+' × '+number(Number(d.value))),h('span',{},d.first+' / '+d.second),
      h('small',{},'Illustration only · Original PDF unchanged'));
    const reviewContent=[
      h('div',{class:'order-grid'},h('div',{class:'stamp-content'},
        group('Agreement',0,dt('Document',revision.fields.name),dt('Revision',revision.ref),dt('Type',d.type),
          dt('Jurisdiction',d.jurisdiction),dt('Consideration',number(Number(d.amount))),dt('Date',d.date||'—'),dt('Purpose',d.purpose||'—'),dt('Article reference',d.article||'—')),
        group('Parties',1,dt('First party',line('first')),dt('Second party',line('second')),
          dt('Purchaser',d[d.purchaser]),dt('Payer',d.payer==='shared'?'Shared':d[d.payer]))),
        h('div',{class:'stamp-content'},preview,button('Edit stamps',()=>setStep(2)),onSign?totals(quote):undefined))
    ];
    if(!onSign)return h('div',{class:'stamp-content'},...reviewContent,
      h('p',{class:'stamp-help'},'Your download starts with a sample stamp sheet followed by your agreement. Every page is marked as a preview. No stamp is issued.'),
      h('div',{class:'actions'},button('Back',()=>setStep(2)),previewButton({revision,stampQuote:quote},download)));
    return form('Continue to payment simulation',()=>{
      if(order)return;
      order=demoOrder(quote,'NOX-DEMO-'+crypto.randomUUID().slice(0,8).toUpperCase(),()=>new Date().toISOString().slice(0,10));
      setStep(4);
    },[...reviewContent,
      h('label',{class:'checkbox'},h('input',{type:'checkbox',required:true,id:'stamp-consent'}),
        'I reviewed this sample order. No payment or stamp request will be sent.')
    ],()=>setStep(2));
  }
  function pane(){
    switch(current){
      case 0:return agreement();
      case 1:return parties();
      case 2:return selection();
      case 3:return review();
      case 4: {

        const payment = outcome=> {
          if (!order.confirmPayment(outcome)) return;
          if (outcome==='success') setStep(5);
          else setStep(4,outcome==='failure'?'Simulated payment failed. Retry the same demo order.':'Payment simulation cancelled. No money was collected.');
        };
        return h('div',{class:'stamp-content'},h('p',{},`Demo order ${order.ref}. No bank or card details are required.`),totals(quote),
          order.status==='cancelled' ? button('Return to review',()=>{order=undefined;setStep(3);},'btn primary') :
            h('div',{class:'actions'},button(order.status==='payment-failed'?'Retry with simulated success':'Simulate successful payment',()=>payment('success'),'btn primary'),
              button('Simulate failed payment',()=>payment('failure')),button('Cancel simulation',()=>payment('cancel'))),
        );
      }
      case 5:
        return issuance();
    }
  }

  function issuance() {
    const progress=h('ol',{class:'timeline','aria-label':'Order timeline'},order.progress.map(item=>h('li',{},item)));
    const controls = h('div',{class:'actions'});
    const content=h('div',{class:'stamp-content'},h('p',{},'Demo reference '+order.ref),progress,controls);
    const issue = outcome => {
      order.issue(outcome);
      const message=order.status==='provider-delayed'?'Mock provider response delayed. Resume this same order when ready.'
        : order.status==='provider-failed'?'The mock provider returned a failure. You can retry this same order.':'';
      setStep(5,message);
    };
    if (order.artifact) {
      content.prepend(h('strong',{class:'stamp-help'},onSign?'Sample order complete · No stamp issued':'Simulation complete · No stamp issued'),totals(quote));
      if(onSign)controls.append(button('Continue to eSign',()=>onSign(order.artifact),'btn primary'));
      controls.append(stampSummaryButton(order.artifact,download),button('Download unchanged agreement',()=>download(revision.blob,revision.fields.name)));
      content.append(h('p',{class:'warning'},paymentNote));
    } else {
      controls.append(button(order.status==='provider-delayed'?'Resume mock provider':order.status==='provider-failed'?'Retry mock provider':'Simulate successful issuance',()=>issue('success'),'btn primary'));
      if (order.status!=='provider-delayed') controls.append(button('Simulate delayed response',()=>issue('delay')));
      controls.append(button('Simulate provider failure',()=>issue('failure')));
    }
    return content;
  }

  function render() {
    headline.textContent=onSign?'eStamp + eSign preview':'eStamp only · Preview';
    documentLine.textContent=revision.fields.name+' · Revision '+revision.ref;
    if(onSign)journey(current<3?0:1);
    else steps.replaceChildren(...stepLabels.slice(0,4).map((label,index)=>h('li',{'aria-current':index===current?'step':undefined,class:index<current?'complete':''},h('span',{},String(index+1)),label)));
    const children=[h('h2',{tabindex:'-1'},onSign&&current===5?(order.artifact?'Ready for eSign':'Simulate stamp issuance'):stepLabels[current])];
    if (error) children.push(h('p',{class:'validation',role:'alert'},error));
    if(current>=3)children[0].append(localOnly());
    root.replaceChildren(...children,pane());
  }

  function reset() {
    seriesId='';onSign=undefined;
    revision=undefined;details=undefined;quote=undefined;order=undefined;current=0;error='';
    root.replaceChildren();steps.replaceChildren();documentLine.textContent='';
  }

  return {open(nextRevision,continueSigning) {
    if (revision!==nextRevision || Boolean(onSign)!==Boolean(continueSigning)) {
      reset();
      revision=nextRevision;
      details={...revision.fields,value:'',quantity:'1',jurisdiction:revision.fields.jurisdiction || '',type:revision.fields.type || '',signed:revision.fields.signed || '',
        currency:revision.fields.currency || 'INR',first:revision.fields.first || '',second:revision.fields.second || '',
        purchaser:'',payer:'',amount:revision.fields.amount || ''};
    }
    onSign=continueSigning;
    headline.textContent='eStamp';
    steps.setAttribute('aria-label','Stamping progress');
    documentLine.textContent=(onSign?'Stamp first, then add signers · ':'')+revision.fields.name+' · Revision '+revision.ref;
    render();
    headline.focus();
  },reset};
}
