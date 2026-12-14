import {demoOrder, eligibility, makeQuote, number, paymentNote} from './model.js';
import {exportPdf, summaryPages} from './document.js';
import {h, button} from './dom.js';

const stepLabels=['Eligibility','Stamp details','Review order','Payment','Issuance'];
const jurisdictions=['Karnataka','Delhi','Maharashtra','Other'];
const agreementTypes=['Service Agreement','Non-Disclosure Agreement','Rental Agreement','Other'];
const partyChoices=[['first','First party'],['second','Second party']];
const choices = items => items.map(item=>[item,item]);
const dt = (label,value) => [h('dt',{},label),h('dd',{},value)];

export function stamping({root,steps,headline,documentLine,download}) {
  let onSign;
  let revision, details, quote, order, current=0, error='', exporting=false;

  const totals = () => h('dl',{class:'summary'},
    dt('Simulated stamp duty',number(quote.duty/100)),dt('Demonstration service fee',number(quote.fee/100)),
    dt('Illustrative tax',number(quote.tax/100)),dt('Total simulated amount',number(quote.total/100)));

  function field(id,label,type='text',options=[]) {
    const control=type==='select'
      ? h('select',{name:id,id:'stamp-'+id,required:true},h('option',{value:''},'Choose…'),options.map(([value,text])=>h('option',{value},text)))
      : h('input',{name:id,id:'stamp-'+id,type,required:true,maxlength:type==='text'?120:undefined,min:type==='number'?0:undefined,max:type==='number'?100000000:undefined,step:type==='number'?'0.01':undefined});
    control.value=details[id] || '';
    control.addEventListener('input',()=>{details[id]=control.value;});
    return h('div',{class:'field-row'},h('label',{for:'stamp-'+id},label),control);
  }

  function next(label, action) {
    const submit=h('button',{type:'submit',class:'btn primary'},label);
    const form=h('form',{class:'stamp-form'});
    form.addEventListener('submit',event=>{event.preventDefault();action();});
    return {form,submit};
  }

  function setStep(step, message='') {
    current=step;
    error=message;
    render();
    root.querySelector('h2')?.focus();
  }

  function pane() {
    switch (current) {
      case 0: {
        const {form,submit}=next('Check eligibility',()=>{
          const message=eligibility(details);
          if (message) setStep(0,message);
          else setStep(1);
        });
        form.append(h('p',{},'This fictional scenario covers unsigned Service Agreements in Karnataka with consideration entered in INR.'),
          button('Fill sample stamp details',()=>{
            Object.assign(details,{jurisdiction:'Karnataka',type:'Service Agreement',signed:'no',currency:'INR',
              first:details.first||'Asha Rao',second:details.second||'Ravi Sen',purchaser:'first',payer:'first',amount:details.amount||'12500'});
            setStep(0);
          }),
          h('div',{class:'stamp-fields'}, field('jurisdiction','State or jurisdiction','select',choices(jurisdictions)),
            field('type','Agreement type','select',choices(agreementTypes)),field('signed','Already signed?','select',[['no','No'],['yes','Yes']]),
            field('currency','Consideration currency','select',choices(['INR','USD','EUR','GBP']))),submit);
        return form;
      }
      case 1: {
        const {form,submit}=next('Generate simulated quote',()=>{
          quote=makeQuote(revision,details);
          if (!quote) setStep(1,'Complete the party, purchaser, payer, and consideration details.');
          else setStep(2);
        });
        form.append(h('div',{class:'stamp-fields'},
          field('first','First party'),field('second','Second party'),field('purchaser','Purchaser','select',partyChoices),
          field('payer','Stamp duty payer','select',[...partyChoices,['shared','Shared']]),field('amount','Consideration (INR)','number')),
          h('div',{class:'actions'},button('Back to eligibility',()=>setStep(0)),submit));
        return form;
      }
      case 2:
        return h('div',{class:'stamp-content'},h('dl',{class:'summary'},
          dt('Selected document',revision.fields.name),dt('Revision',revision.ref),dt('Agreement type',details.type),dt('Jurisdiction',details.jurisdiction),
          dt('First party',details.first),dt('Second party',details.second),dt('Purchaser',details.purchaser==='first'?details.first:details.second),
          dt('Duty payer',details.payer==='shared'?'Shared':details.payer==='first'?details.first:details.second),dt('Consideration',number(Number(details.amount)))),
          totals(),h('p',{class:'warning'},'Fictional amounts. No money will be collected.'),
          h('div',{class:'actions'},button('Edit stamp details',()=>{quote=undefined;setStep(1);}),button('Continue to payment simulation',()=>{
            order ||= demoOrder(quote,'NOX-DEMO-'+crypto.randomUUID().slice(0,8).toUpperCase(),()=>new Date().toISOString().slice(0,10));
            setStep(3);
          },'btn primary')));
      case 3: {
        const payment = outcome=> {
          if (!order.confirmPayment(outcome)) return;
          if (outcome==='success') setStep(4);
          else setStep(3,outcome==='failure'?'Simulated payment failed. Retry the same demo order.':'Payment simulation cancelled. No money was collected.');
        };
        return h('div',{class:'stamp-content'},h('p',{},`Demo order ${order.ref}. No bank or card details are required.`),totals(),
          order.status==='cancelled' ? button('Start payment again',()=>{order=undefined;setStep(2);},'btn primary') :
            h('div',{class:'actions'},button(order.status==='payment-failed'?'Retry with simulated success':'Simulate successful payment',()=>payment('success'),'btn primary'),
              button('Simulate failed payment',()=>payment('failure')),button('Cancel simulation',()=>payment('cancel'))),
        );
      }
      case 4:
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
      setStep(4,message);
    };
    if (order.artifact) {
      if(onSign)controls.append(button('Continue to eSign',()=>onSign(order.artifact),'btn primary'));
      controls.append(button('Download demo stamp summary',async event=>{
        if (exporting) return;
        exporting=true;
        const issuing=order;
        const button=event.currentTarget;
        button.disabled=true;
        button.textContent='Preparing PDF…';
        try {
          const blob=await exportPdf(summaryPages(issuing.artifact));
          if (order===issuing) download(blob,issuing.ref+'-workflow-summary.pdf');
        } catch {
          if (order===issuing) setStep(4,'Could not prepare the summary. Try downloading again.');
        } finally {
          if (order===issuing) exporting=false;
          button.disabled=false;
          button.textContent='Download demo stamp summary';
        }
      },'btn primary'),button('Download agreement PDF',()=>download(revision.blob,revision.fields.name)));
      content.append(h('p',{class:'warning'},paymentNote));
    } else {
      controls.append(button(order.status==='provider-delayed'?'Resume mock provider':order.status==='provider-failed'?'Retry mock provider':'Simulate successful issuance',()=>issue('success'),'btn primary'));
      if (order.status!=='provider-delayed') controls.append(button('Simulate delayed response',()=>issue('delay')));
      controls.append(button('Simulate provider failure',()=>issue('failure')));
    }
    return content;
  }

  function render() {
    steps.replaceChildren(...stepLabels.map((label,index)=>h('li',{'aria-current':index===current?'step':undefined,class:index<current?'complete':''},h('span',{},String(index+1)),label)));
    const children=[h('h2',{tabindex:'-1'},stepLabels[current])];
    if (error) children.push(h('p',{class:'validation',role:'alert'},error));
    root.replaceChildren(...children,pane());
  }

  function reset() {
    onSign=undefined;
    revision=undefined;details=undefined;quote=undefined;order=undefined;current=0;error='';exporting=false;
    root.replaceChildren();steps.replaceChildren();documentLine.textContent='';
  }

  return {open(nextRevision,continueSigning) {
    if (revision!==nextRevision) {
      reset();
      revision=nextRevision;
      details={jurisdiction:revision.fields.jurisdiction || '',type:revision.fields.type || '',signed:revision.fields.signed || '',
        currency:revision.fields.currency || 'INR',first:revision.fields.first || '',second:revision.fields.second || '',
        purchaser:'',payer:'',amount:revision.fields.amount || ''};
    }
    onSign=continueSigning;
    headline.textContent=onSign?'eStamp + eSign preview':'eStamp preview';
    steps.setAttribute('aria-label','Stamping progress');
    documentLine.textContent=(onSign?'Stamp first, then add signers · ':'')+revision.fields.name+' · Revision '+revision.ref;
    render();
    headline.focus();
  },reset};
}
