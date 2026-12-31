import {fields} from './document.js?v=corporate1';

// Examples are opt-in. They never enter a draft unless the user chooses one.
const examples=new Map([
  ['owner and address',['Asha Rao, 12 Example Road, Pune']],
  ['tenant and address',['Ravi Shah, 8 Sample Lane, Pune']],
  ['property address',['Flat 4B, Example Heights, 21 Sample Road, Pune']],
  ['monthly rent',['10,000','15,000','20,000']],
  ['rent payment due date',['1st of every month','5th of every month','10th of every month']],
  ['payment method',['Bank Transfer','UPI','Cheque','Cash']],
  ['deposit',['20,000','30,000']],
  ['deposit conditions',['Record the inspection findings and any agreed deductions in writing.']],
  ['maintenance and utility responsibilities',['The tenant pays for electricity and water. The owner arranges structural repairs.']],
  ['handover terms',['Return all keys and record the final meter readings at handover.']],
  ['business purpose',['Evaluating a potential software development partnership']],
  ['information covered',['Product specifications, pricing proposals and technical drawings']],
  ['agreed method',['Email','Registered post','In-person delivery']],
  ['party / both',['Party A','Party B','Both parties']],
  ['meeting time',['10:00 AM IST','3:00 PM IST']],
  ['meeting venue',['Conference Room A, Example House, Pune']],
  ['document title',['Service Agreement','Rental Agreement','Letter of Authorisation']],
  ['specific transaction or relationship',['Provision of website maintenance services']],
  ['designation',['Director','Authorised representative']],
  ['name and capacity',['Asha Rao, authorised representative']]
]);

function suggestions(key){
  const k=key.toLowerCase().trim();
  if(examples.has(k))return examples.get(k);
  if(/\b(date|dated)\b/.test(k)&&!/\b(time|reference|signature details|description)\b/.test(k))
    return [new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric'}).format(new Date())];
  if(/\bdays\b/.test(k))return ['15','30','60'];
  if(/^(place|city|town|district|place of signing)$/.test(k))return ['Pune','Mumbai','Bengaluru'];
  if(/^(duration|period|confidentiality period)$/.test(k))return ['6 months','12 months','24 months'];
  if(/\b(emails?|e-mail)\b/.test(k))return [k.includes('address')&&!/^email address$/.test(k)?'12 Example Road, Pune · contact@example.com':'contact@example.com'];
  if(/\baddress(es)?\b/.test(k)){
    const parts=[];
    if(k.includes('constitution'))parts.push('Example Studio Private Limited','private limited company');
    else if(/name|party|owner|tenant|buyer|seller|client|vendor|provider|supplier/.test(k))parts.push('Asha Rao');
    if(k.includes('capacity'))parts.push('authorised representative');
    return [[...parts,'12 Example Road, Pune'].join(', ')];
  }
  if(/name.*designation/.test(k))return ['Asha Rao, Director'];
  if(/company.*name|organisation name|organization name/.test(k))return ['Example Studio Private Limited'];
  if(/^(full (legal )?name|owner|tenant|sender|recipient|party a|party b|witness \d+ name)$/.test(k))return ['Asha Rao','Ravi Shah'];
  if(/^(amount|fees|price|total amount)$/.test(k))return ['10,000','25,000'];
  return [];
}

function guidance(key){
  if(/^payment method$/i.test(key))return 'Choose the agreed way to pay, or type another method.';
  if(/^rent payment due date$/i.test(key))return 'Choose the agreed day of the month or type a different schedule.';
  if(/\b(date|dated)\b/i.test(key))return 'Check the day, month and year against your records. The example shows today’s date.';
  if(/\baddress\b/i.test(key))return 'Include the building or flat number, street, city, state and PIN code. Check the details before continuing.';
  if(/\b(days|amount|rent|deposit|price|fees)\b/i.test(key))return 'Check the agreed figure and units. The examples are for formatting only.';
  if(/\b(name|company|cin|pan|identifier|number)\b/i.test(key))return 'Use the exact details from the relevant record. Check spelling and numbers before continuing.';
  if(/\b(terms|clause|statement|responsibilities)\b/i.test(key))return 'Describe who will do what, by when, and any conditions the parties agreed to.';
  return 'Use the wording from your records or reuse a matching answer below. Check that it fits this clause.';
}

export function fieldGuide({draft,template,savedDrafts,node,button,block}){
  let closeActive;
  return (key,input,index)=>{
    const id='draft-answer-'+index;
    input.id=id;
    const title=template.id==='rent'&&key==='Monthly rent'?'Monthly rent amount (₹)':key;
    const label=node('label',title);label.htmlFor=id;
    const panel=block('answerPanel');
    panel.id=id+'-help';panel.hidden=true;
    const toggle=button('✦ NOX Guide',()=>panel.hidden?open():close(),'answerToggle');
    toggle.setAttribute('aria-controls',panel.id);
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','NOX Guide for '+title);
    const copy=button('Copy',()=>copyText(input.value,input),'answerCopy');
    copy.setAttribute('aria-label','Copy '+title);
    const status=node('small','','answerStatus');status.setAttribute('role','status');
    const controls=block('answerControls',copy,toggle);
    const wrap=block('answerWrap',block('answerHeader',label,controls),input);
    const samples=suggestions(key);
    if(template.id==='rent'&&['Rent payment due date','Payment method'].includes(key)){
      const options=node('datalist');options.id=id+'-options';
      for(const text of samples)options.append(new Option(text,text));
      input.setAttribute('list',options.id);wrap.append(options);
    }
    const hint=template.hints?.[key];
    if(typeof hint==='string')wrap.append(node('small',hint));
    wrap.append(panel,status);
    function close(){
      toggle.setAttribute('aria-expanded','false');
      panel.hidden=true;panel.replaceChildren();closeActive=null;
    }
    function sync(){
      copy.hidden=!input.value.trim();
      status.textContent='';
      for(const b of panel.querySelectorAll('.useAnswer'))b.textContent=input.value.trim()?'Replace':'Fill';
    }
    input.addEventListener('input',sync);sync();
    async function copyText(text,source){
      try{
        await navigator.clipboard.writeText(text);
        status.textContent='Copied to clipboard.';
      }catch{
        if(source===input)input.select();
        else{
          const range=document.createRange();range.selectNodeContents(source);
          const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
        }
        status.textContent='Text selected. Use your device’s Copy command.';
      }
    }
    function option(text){
      const content=node('span',text,'answerText');
      const use=button(input.value.trim()?'Replace':'Fill',()=>{
        if(input.value.trim()&&input.value!==text&&!confirm('Replace the current answer for “'+title+'”?'))return;
        input.value=text;
        input.dispatchEvent(new Event('input',{bubbles:true}));
        close();input.focus();
        status.textContent='Filled. Check the answer and edit if needed.';
      },'useAnswer');
      if(text.length>input.maxLength||input.tagName==='INPUT'&&/[\r\n]/.test(text)){
        use.disabled=true;use.title='Copy and edit this text to fit the field.';
      }
      return block('answerOption',content,block('answerControls',button('Copy',()=>copyText(text,content)),use));
    }
    function open(){
      closeActive?.();closeActive=close;
      panel.hidden=false;toggle.setAttribute('aria-expanded','true');
      status.textContent='';
      panel.append(node('small',guidance(key)));
      if(samples.length)panel.append(node('strong','Examples · check before use'),...samples.map(option));
      const other=fields(draft).filter(k=>k!==key&&Object.hasOwn(draft.values,k)&&draft.values[k].trim());
      if(other.length){
        const select=node('select');select.setAttribute('aria-label','Reuse an answer from this draft');
        select.add(new Option('Choose an answer from this draft',''));
        for(const k of other)select.add(new Option(k,k));
        const answer=block('answerSource');
        select.onchange=()=>answer.replaceChildren(...(select.value?[option(draft.values[select.value])]:[]));
        panel.append(select,answer);
      }
      const saved=button('Find in saved drafts',async()=>{
        saved.disabled=true;
        try{
          const drafts=(await savedDrafts()).filter(d=>d.id!==draft.id&&d.template===draft.template&&
            Object.hasOwn(d.values,key)&&d.values[key].trim()&&fields(d).includes(key)).sort((a,b)=>b.updated-a.updated);
          if(!saved.isConnected)return;
          if(!drafts.length){saved.replaceWith(node('small','No matching answers in other saved drafts of this template.'));return}
          const select=node('select'),answer=block('answerSource');
          select.setAttribute('aria-label','Choose a saved draft');
          select.add(new Option('Choose a saved draft',''));
          drafts.forEach((d,i)=>select.add(new Option((i+1)+'. '+d.title+' · '+new Date(d.updated).toLocaleString(),String(i))));
          select.onchange=()=>answer.replaceChildren(...(select.value?[option(drafts[select.value].values[key])]:[]));
          saved.replaceWith(select,answer);
        }catch{status.textContent='Unable to read saved drafts on this device.';saved.disabled=false}
      },'findAnswer');
      panel.append(saved);
    }
    wrap.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!panel.hidden){close();toggle.focus()}
    });
    return wrap;
  };
}
