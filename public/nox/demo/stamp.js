import {h,button} from './dom.js';
const version=new URL(import.meta.url).search;
const {stampFields,checkSeries,stampLookup}=await import('./journey.js'+version);
const [{localOnly},{previewButton},{eligibility,makeQuote,number,agreements,organizations,sampleSeries,seriesFor},{exportPdf,summaryPages}]=await Promise.all([
  import('./output-guide.js'+version),import('./preview-pdf.js'+version),import('./model.js'+version),import('./document.js'+version)
]);

const stepLabels=['Agreement','Parties','Stamps','Review'];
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
  let revision,details,quote,onSign,current=0,error='',seriesId='';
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
    if(step<3)quote=undefined
    render();
    root.querySelector('h2').focus({preventScroll:true});
    steps.scrollIntoView({block:'start'});
  }
  let sandboxDetails, checkedRows, lookupTime;
  function seriesPicker(){
    const doc=revision, combined=Boolean(onSign);
    sandboxDetails??={state:details.jurisdiction,document:details.type,purpose:details.purpose,
      denomination:details.value,firstPartyName:details.first,secondPartyName:details.second};
    const inputs=Object.fromEntries(stampFields.map(([key,label])=>[key,h('input',{
      name:key,required:combined,maxlength:120,autocomplete:'off',value:sandboxDetails[key]||'',
      ...(key==='denomination'?{type:'number',min:1,max:100000000,step:'0.01'}:{})
    })]));
    if(revision.fields.jurisdiction){
      inputs.state.value=revision.fields.jurisdiction;
      inputs.state.readOnly=true;
    }
    const id=h('input',{name:'stampSeries',required:combined,maxlength:100,
      autocomplete:'off',value:seriesId});
    const pin=h('input',{type:'password',required:true,autocomplete:'off',maxlength:128});
    const note=h('p',{role:'status',class:'stamp-help'});
    const provider=h('div',{class:'stamp-content'});
    const picker=h('select',{'aria-label':'Provider series',hidden:true});
    const manual=h('input',{type:'checkbox'});
    const manualLabel=h('label',{class:'checkbox'},manual,'If the lookup is unavailable, I will verify this exact series and unused stock in Leegality before sending.');
    const read=()=>Object.fromEntries(Object.entries(inputs).map(([key,control])=>[key,control.value.trim()]));
    const submit=h('button',{type:'submit',class:'btn primary'},'Continue to signer');
    const edit=h('form',{class:'stamp-form'},
      h('h3',{},'Agreement details · entered in NOX'),
      h('p',{},'Use the agreement’s actual test details. If NOX knows the PDF’s state, edit the source document to change it. For a combined send, NOX compares these entries with the selected series. Leegality receives the series ID and uses its own stored stamp details.'),
      h('div',{class:'stamp-fields'},stampFields.map(([key,label])=>
        h('label',{class:'field-row'},h('span',{},label),inputs[key]))),
      h('label',{class:'field-row'},h('span',{},'Exact Series ID'),id),
      combined?h('div',{},manualLabel,submit):undefined);
    function update(){
      sandboxDetails=read();seriesId=id.value.trim();
      const check=checkSeries(checkedRows,seriesId,sandboxDetails);
      const {row}=check;
      const messages={
        unavailable:'Lookup unavailable or unchecked. Confirm the exact ID in Leegality.',
        missing:'This ID is absent from the returned inventory.',
        mismatch:'Agreement and series differ: '+(check.fields||[]).join(', ')+'. Correct the details or choose another series.',
        empty:'No unused stamps in this series.',
        'unknown stock':'Leegality did not return an unused-stock count.',
        incomplete:'Leegality omitted '+(check.fields||[]).join(', ')+'. Check those details in Leegality before sending.',
        available:'Entered details match the returned fields. Review the party legend independently.'
      };
      manualLabel.hidden=check.state!=='unavailable';
      if(!row&&!seriesId){provider.replaceChildren();return}
      provider.replaceChildren(h('h3',{},'Leegality series · provider data'),
        row?h('dl',{class:'summary'},
          dt('Series',row.seriesNumber),dt('State',row.state),dt('Face value',number(row.denomination)),
          dt('Purpose',row.purpose||'Unknown'),dt('First party',row.firstPartyName||'Unknown'),
          dt('Second party',row.secondPartyName||'Unknown'),dt('Party legend',row.legend||'Unknown'),
          dt('Unused stock',row.unused??'Unknown')):undefined,
        h('p',{role:'status',class:'stamp-help'},messages[check.state]),
        row?h('small',{},'Read at '+lookupTime+' · No stock reserved.'):undefined,
        row&&row.unused>0&&!combined?previewButton({revision:doc,series:row},download):undefined);
    }
    function populate(){
      picker.replaceChildren(h('option',{value:''},'Choose a series explicitly'),
        ...(checkedRows||[]).map(row=>h('option',{value:row.seriesNumber},row.seriesNumber+' · '+row.state+' · '+number(row.denomination))));
      picker.hidden=!checkedRows?.length;
      if(checkedRows?.some(row=>row.seriesNumber===id.value))picker.value=id.value;
      update();
    }
    edit.oninput=event=>{
      if(event.target===id)manual.checked=false;
      update();
    };
    picker.onchange=()=>{id.value=picker.value;manual.checked=false;update()};
    edit.onsubmit=e=>{
      e.preventDefault();
      const expected=read(), series=id.value.trim(), check=checkSeries(checkedRows,series,expected);
      if(!/^[A-Za-z0-9_-]{1,100}$/.test(series)||!Object.values(expected).every(Boolean)){
        note.textContent='Complete the agreement details and enter a valid Series ID.';return;
      }
      if(!['available','incomplete'].includes(check.state)&&!(check.state==='unavailable'&&manual.checked)){
        note.textContent='Choose a matching series with unused stock, or verify it manually if lookup is unavailable.';return;
      }
      stampAndSign({series,expected,provider:check.row,manual:check.state==='unavailable'&&manual.checked},seriesPicker);
    };
    const lookup=form('Check inventory',async()=>{
      if(lookupButton.disabled)return;
      const entered=pin.value;pin.value='';lookupButton.disabled=true;submit.disabled=true;
      note.textContent='Reading Leegality inventory. Your PDF stays on this device.';
      try{
        checkedRows=await stampLookup({pin:entered});
        lookupTime=new Date().toLocaleTimeString();
        if(!lookup.isConnected||doc!==revision)return;
        note.textContent=checkedRows.length?'Select a returned series to compare.':'Leegality returned no series. No stock is available to select.';
      }catch(error){
        if(!lookup.isConnected||doc!==revision)return;
        // Keep prior known inventory on an unsuccessful refresh; an error must not bypass a mismatch.
        note.textContent=({pin:'Incorrect admin PIN.',limited:'Too many attempts. Try later.',
          config:'Inventory access is not configured.'})[error.message]||'Inventory unavailable. Verify the series in Leegality.';
      }finally{
        lookupButton.disabled=false;submit.disabled=false;
        if(lookup.isConnected&&doc===revision)populate();
      }
    },[h('label',{class:'field-row'},h('span',{},'Staging admin PIN'),pin),note]);
    const lookupButton=lookup.querySelector('button[type=submit]');
    headline.textContent=combined?'eStamp + eSign sandbox':'eStamp only · Test inventory';
    documentLine.textContent=doc.fields.name;
    steps.setAttribute('aria-label','Sandbox progress');
    steps.replaceChildren(...(combined?['Series','Signer','Placement','Review','Status']:['Inventory','Preview']).map((label,i)=>
      h('li',{'aria-current':i===0?'step':undefined},h('span',{},String(i+1)),label)));
    root.replaceChildren(h('h2',{tabindex:'-1'},'Compare stamp details and stock'),
      h('p',{},combined?'Use one existing sandbox stamp with Virtual Sign. Stock is checked again before send.':'Read and preview existing inventory. This route cannot issue or reserve a stamp.'),
      button('Download original PDF for comparison',()=>download(doc.blob,doc.fields.name)),
      h('div',{class:'order-grid'},edit,h('div',{class:'stamp-content'},lookup,picker,provider)),
      button('Back to stamp details',()=>setStep(0)));
    populate();
    root.querySelector('h2').focus();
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
        button('Check Leegality inventory',seriesPicker,'btn primary')),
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
  function selection(){
    const items=seriesFor(details.jurisdiction);
    const list=h('fieldset',{class:'denominations'},h('legend',{},'Face value per sample stamp',localOnly()));
    const quantity=h('select',{id:'stamp-quantity',required:true});
    const estimate=h('div',{'aria-live':'polite'});
    function calculate(){
      const q=makeQuote(revision,details);
      estimate.replaceChildren(q?h('strong',{},'Sample stamp value · '+number(q.duty/100)):h('p',{},'Choose a sample denomination.'));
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
    return form('Review stamp preview',()=>{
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
        h('div',{class:'stamp-content'},preview,button('Edit stamps',()=>setStep(2))))
    ];
    return h('div',{class:'stamp-content'},...reviewContent,
      h('p',{class:'stamp-help'},'The download starts with a sample stamp sheet. Every page is marked as a preview. No stamp is issued and no payment is collected.'),
      h('div',{class:'actions'},button('Back',()=>setStep(2)),previewButton({revision,stampQuote:quote},download),
        onSign?button('Continue to local signing simulation',()=>onSign(Object.freeze({
          quote,ref:'NOX-PREVIEW-'+crypto.randomUUID().slice(0,8).toUpperCase(),
          date:new Date().toISOString().slice(0,10),payment:'No payment requested'
        })),'btn primary'):undefined));
  }

  function pane(){
    switch(current){
      case 0:return agreement();
      case 1:return parties();
      case 2:return selection();
      case 3:return review();
    }
  }

  function render() {
    headline.textContent=onSign?'eStamp + eSign preview':'eStamp only · Preview';
    documentLine.textContent=revision.fields.name+' · Revision '+revision.ref;
    if(onSign)journey(current<3?0:1);
    else steps.replaceChildren(...stepLabels.slice(0,4).map((label,index)=>h('li',{'aria-current':index===current?'step':undefined,class:index<current?'complete':''},h('span',{},String(index+1)),label)));
    const children=[h('h2',{tabindex:'-1'},stepLabels[current])];
    if (error) children.push(h('p',{class:'validation',role:'alert'},error));
    if(current>=3)children[0].append(localOnly());
    root.replaceChildren(...children,pane());
  }

  function reset() {
    seriesId='';sandboxDetails=checkedRows=lookupTime=undefined;onSign=undefined;
    revision=undefined;details=undefined;quote=undefined;current=0;error='';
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
