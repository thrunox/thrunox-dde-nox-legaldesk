const field = (id, label, type = 'text', required = false, options = []) => ({id, label, type, required, options});
export const organizations = ['Company', 'Partnership', 'Sole proprietor', 'Individual', 'Other'];
const party = prefix => [
  field(prefix + 'Name', 'Legal name', 'text', true), field(prefix + 'Type', 'Organization type', 'select', true, organizations),
  field(prefix + 'Address', 'Business address', 'textarea', true), field(prefix + 'Rep', 'Authorized representative'),
];

export const sections = [
  {id:'basic', title:'Basic information', fields:[
    field('title','Agreement title','text',true), field('date','Agreement date','date',true),
    field('location','Execution location','text',true), field('jurisdiction','Jurisdiction','select',true,['Karnataka','Delhi','Maharashtra','Other']),
  ]},
  {id:'provider', title:'Service provider', fields:party('provider')},
  {id:'client', title:'Client information', fields:party('client')},
  {id:'commercial', title:'Commercial details', fields:[
    field('services','Description of services','textarea',true), field('scope','Scope of work','textarea',true),
    field('deliverables','Deliverables','textarea',true), field('amount','Contract amount','number',true),
    field('currency','Currency','select',true,['INR','USD','EUR','GBP']), field('advance','Advance payment (%)','number',true),
    field('remaining','Remaining payment conditions','textarea',true), field('timeline','Delivery timeline','text',true),
    field('schedule','Payment schedule','textarea'),
  ]},
  {id:'legal', title:'Legal clauses', fields:[
    field('responsibilities','Responsibilities of both parties','textarea',true), field('ip','Intellectual property','textarea',true),
    field('liability','Limitation of liability','textarea',true), field('termination','Termination','textarea',true),
    field('dispute','Dispute resolution','textarea',true), field('law','Governing law','textarea',true),
  ]},
  {id:'signature', title:'Signature details', fields:[
    field('firstDesignation','Provider signatory designation'), field('secondDesignation','Client signatory designation'),
    field('witnesses','Witness placeholders','select',false,['No','Yes']),
  ]},
];

export const library = [
  {id:'service', title:'Service Agreement', icon:'document', category:'Business & commercial', summary:'Define services, deliverables, and payment milestones.', use:'For a business commissioning work from a service provider.', available:true},
  {id:'nda', title:'Non-Disclosure Agreement', icon:'lock', category:'Confidentiality', summary:'Outline how parties protect shared information.', use:'For discussions and exchange of confidential material.'},
  {id:'rental', title:'Rental Agreement', icon:'home', category:'Property & rental', summary:'Set out premises, rent, and occupancy terms.', use:'For property owners and tenants.'},
  {id:'employment', title:'Employment Agreement', icon:'person', category:'Employment & HR', summary:'Capture role, compensation, and employment terms.', use:'For onboarding employees.'},
  {id:'vendor', title:'Vendor Agreement', icon:'box', category:'Business & commercial', summary:'Define commercial supply and delivery terms.', use:'For procuring goods or recurring services.'},
  {id:'partnership', title:'Partnership Agreement', icon:'people', category:'General legal', summary:'Record contributions and responsibilities of partners.', use:'For parties considering a business partnership.'},
];

export const optionalClauses = {
  confidentiality: {label:'Confidentiality', text:'Each party will use confidential information solely to perform this agreement and protect it from unauthorized disclosure. This obligation excludes information that is public or independently developed.'},
  maintenance: {label:'Maintenance and support', text:'The service provider will respond to documented defects for 30 days after acceptance. New features and changes to scope require a separate written agreement.'},
  additional: {label:'Additional clause', text:''},
};

const clauseDefaults = {
  responsibilities:'The provider will perform the agreed work with reasonable care. The client will provide timely feedback and access to agreed materials.',
  ip:'Ownership of agreed deliverables transfers as specified in the parties’ written scope after payment. Each party retains its pre-existing materials.',
  liability:'The parties will agree a proportionate liability allocation in writing. Nothing in this illustrative clause overrides any applicable mandatory rule.',
  termination:'Either party may terminate on written notice if a material breach remains unresolved after a reasonable opportunity to cure.',
  dispute:'The parties will first attempt to resolve disagreements through good-faith discussions.',
  law:'The parties will specify the applicable governing law in the final agreement.',
};

const sampleValues = {
  title:'Website Development Service Agreement', date:'2026-12-01', location:'Bengaluru', jurisdiction:'Karnataka',
  providerName:'ABC Technologies Pvt. Ltd.', providerType:'Company', providerAddress:'10 Example Avenue, Bengaluru (fictional)', providerRep:'Anika Rao (fictional)',
  clientName:'XYZ Business Solutions', clientType:'Company', clientAddress:'25 Sample Road, Bengaluru (fictional)', clientRep:'Dev Shah (fictional)',
  services:'Design and develop a business website.', scope:'Design, implement and test a responsive five-page website.',
  deliverables:'A website, project files, and a handover guide.', amount:'50000', currency:'INR', advance:'50',
  remaining:'Pay the remaining balance after acceptance.', timeline:'30 days from project kickoff.',
  schedule:'Advance at kickoff; balance within 15 days of acceptance.',
  firstDesignation:'Project Director', secondDesignation:'Operations Lead', witnesses:'Yes',
};

export const template = Object.freeze({
  id:'service', version:'1.0', sections,
  initial(sample = false) {
    return {
      values: {title:'Service Agreement',currency:'INR',advance:'0',witnesses:'No',...clauseDefaults,...(sample ? sampleValues : {})},
      clauses: sample ? {confidentiality:optionalClauses.confidentiality.text} : {},
    };
  },
});

const labels = ['Payment pending','Payment confirmed','Mock provider processing','Demo artifact generated','Ready for download'];
export const timeline = ['Order created', ...labels];
export const demoBanner = 'DEMONSTRATION ONLY — NOT A LEGAL E-STAMP';
export const paymentNote = 'No government stamp duty has been paid.';
export const number = (value, currency = 'INR') => new Intl.NumberFormat('en-IN', {
  style:'currency', currency:['INR','USD','EUR','GBP'].includes(currency) ? currency : 'INR',
  currencyDisplay:'code',
}).format(value).replace(/\u00a0/g, ' ');

export function payments(values) {
  const total = Math.round(Number(values.amount || 0) * 100);
  const advance = Math.round(total * Number(values.advance || 0) / 100);
  return {total:total/100, advance:advance/100, balance:(total-advance)/100};
}

export function issues(draft) {
  const result = [];
  for (const section of sections) for (const item of section.fields) {
    const value = String(draft.values[item.id] ?? '').trim();
    const invalid = !value ? item.required :
      (item.id === 'amount' && (!Number.isFinite(Number(value)) || Number(value) <= 0 || Number(value) > 100_000_000)) ||
      (item.id === 'advance' && (!Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 100)) ||
      (item.type === 'select' && !item.options.includes(value));
    if (invalid) result.push({section:section.id, id:item.id, label:item.label});
  }
  if (Object.hasOwn(draft.clauses,'additional') && !draft.clauses.additional.trim()) {
    result.push({section:'legal',id:'additional',label:'Additional clause text'});
  }
  return result;
}

export function agreementBlocks(draft) {
  const v=draft.values;
  const value = key => v[key]?.trim() || '________________';
  const totals = payments(v);
  return [
    ['title',v.title.trim() || 'Service Agreement'],
    ['note','ILLUSTRATIVE DRAFT · THRUNOX NOX LEGALDESK · TEMPLATE ' + template.version],
    ['text','This agreement is dated ' + value('date') + ' and is made at ' + value('location') + ', ' + value('jurisdiction') + '.'],
    ['heading','1. Parties'],
    ...['provider','client'].map((id,index)=>['text',`${index ? 'Client' : 'Service provider'}: ${value(id+'Name')} (${value(id+'Type')})\nBusiness address: ${value(id+'Address')}${v[id+'Rep'] ? '\nAuthorized representative: '+v[id+'Rep'] : ''}`]),
    ['heading','2. Services and delivery'],
    ['text',`Services: ${value('services')}\nScope: ${value('scope')}\nDeliverables: ${value('deliverables')}\nTimeline: ${value('timeline')}`],
    ['heading','3. Commercial terms'],
    ['text',`Contract amount: ${number(totals.total,v.currency)}\nAdvance (${value('advance')}%): ${number(totals.advance,v.currency)}\nRemaining: ${number(totals.balance,v.currency)}\nRemaining payment conditions: ${value('remaining')}${v.schedule ? '\nPayment schedule: '+v.schedule : ''}`],
    ['heading','4. Legal clauses'],
    ...sections.find(section=>section.id==='legal').fields.map(item=>['text',item.label + ': ' + value(item.id)]),
    ...Object.entries(draft.clauses).filter(([,text])=>text.trim()).map(([key,text])=>['text',optionalClauses[key].label+': '+text]),
    ['heading','5. Signature placeholders'],
    ['signature',[
      ['Service provider',value('providerName'),v.providerRep,v.firstDesignation],
      ['Client',value('clientName'),v.clientRep,v.secondDesignation],
      ...(v.witnesses==='Yes' ? [['Witness 1'],['Witness 2']] : []),
    ]],
    ['note','Illustrative template. The content has not been legally reviewed.'],
  ];
}

// Fictional training inventory. No statutory duty or live availability is inferred.
export const sampleSeries = {
  Karnataka: [8, 5, 3, 0],
  Delhi: [6, 0, 4, 2],
  Maharashtra: [0, 4, 6, 1],
};
export const agreements=['Service Agreement','Non-Disclosure Agreement','Rental Agreement','Employment Agreement',
  'Affidavit','Sale Agreement','Loan Agreement','Power of Attorney','Other'];
export function seriesFor(state){
  if(!Object.hasOwn(sampleSeries,state))return [];
  return [100,200,500,1000].map((value,i)=>({value,available:sampleSeries[state][i]}));
}
export function eligibility(d) {
  if(d.signed!=='no')return 'Use an unsigned sample PDF to continue.';
  if(d.currency!=='INR')return 'This preview supports INR only. Check the source agreement before continuing.';
  if(!seriesFor(d.jurisdiction).length)return 'No sample series for this jurisdiction. Choose a supported test scenario.';
  if(!agreements.includes(d.type))return 'Select an agreement type.';
  if(!String(d.amount??'').trim()||!Number.isFinite(Number(d.amount))||Number(d.amount)<0||Number(d.amount)>100000000)
    return 'Enter consideration from 0 to 100,000,000 INR.';
  return '';
}

export async function freezeRevision(blob, fields, ordinal) {
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  const fingerprint = Array.from(new Uint8Array(digest), value=>value.toString(16).padStart(2,'0')).join('');
  return Object.freeze({blob, ordinal, fingerprint, ref:`R${ordinal}-${fingerprint.slice(0,10).toUpperCase()}`, fields:Object.freeze({...fields})});
}

export function makeQuote(revision, details) {
  if (!revision || eligibility(details) || !['first','second'].includes(details.purchaser) ||
    !['first','second','shared'].includes(details.payer)) return null;
  for(const key of ['first','second']){
    if(!details[key]?.trim()||!organizations.includes(details[key+'Type']))return null;
    const pin=details[key+'Pin'];
    if(pin&&!/^[1-9][0-9]{5}$/.test(pin))return null;
  }
  const item=seriesFor(details.jurisdiction).find(s=>s.value===Number(details.value));
  const quantity=Number(details.quantity);
  if(!item||!Number.isInteger(quantity)||quantity<1||quantity>item.available)return null;
  // Integer paise. The fixed sample fee and tax are per order.
  const duty=item.value*quantity*100,fee=3000,tax=540;
  return Object.freeze({revision,details:Object.freeze({...details}),duty,fee,tax,total:duty+fee+tax});
}

export function demoOrder(quote, ref, now) {
  const progress = [timeline[0],timeline[1]];
  let status = 'awaiting-payment';
  let artifact;
  function confirmPayment(outcome) {
    if (!['awaiting-payment','payment-failed'].includes(status) || !['success','failure','cancel'].includes(outcome)) return false;
    if (outcome === 'failure') status = 'payment-failed';
    if (outcome === 'cancel') status = 'cancelled';
    if (outcome === 'success') {
      status = 'paid';
      progress.push(timeline[2]);
    }
    return true;
  }
  function issue(outcome) {
    if (!['paid','provider-failed','provider-delayed'].includes(status) || !['success','failure','delay'].includes(outcome)) return artifact;
    if (!progress.includes(timeline[3])) progress.push(timeline[3]);
    if (outcome === 'failure') status = 'provider-failed';
    if (outcome === 'delay') status = 'provider-delayed';
    if (outcome === 'success') {
      artifact = Object.freeze({ref,quote,date:now(),payment:'Simulated payment confirmed'});
      progress.push(timeline[4],timeline[5]);
      status = 'ready';
    }
    return artifact;
  }
  return {quote,ref,confirmPayment,issue,get status(){return status;},get progress(){return [...progress];},get artifact(){return artifact;}};
}
