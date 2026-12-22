import {button,h} from './dom.js';
const version=new URL(import.meta.url).search;
const {testSigner}=await import('./journey.js'+version);
const [{previewButton},{localOnly},{roles,methods,requiresAction,contact,recipient,validate,invitation,progress,act},
  {placement,fieldModel},{sandbox},{number}]=await Promise.all([
  import('./preview-pdf.js'+version),import('./output-guide.js'+version),import('./routing.js'+version),
  import('./placement.js'+version),import('./sandbox.js'+version),import('./model.js'+version)
]);
const labels=['Recipients','Placement','Review','Signing','Result'];
const row=(key,value,local=false)=>[h('dt',{},key,local?localOnly():undefined),h('dd',{},value)];
const field=(title,control,local=false)=>h('label',{class:'field-row'},h('span',{},title,local?localOnly():undefined),control);
const emailSigner=p=>p.role==='signer'&&p.channel==='email';
const sample=i=>recipient(['Asha Rao','Ravi Sen','Mira Shah','Dev Das'][i],'signer'+(i+1)+'@example.com');
const describe=p=>roles[p.role]+(p.role==='signer'?' · '+methods[p.method]:'');
const routes={single:'One action required',sequential:'One at a time',parallel:'Everyone at once'};
function select(key,options,value,change){
  const el=h('select',{name:key},Object.entries(options).map(([id,text])=>h('option',{value:id},text)));
  el.value=value;
  el.onchange=()=>change(el.value);
  return el;
}



function stampRecord(stamp){
  const {details:d,duty}=stamp.quote;
  return {ref:stamp.ref,date:stamp.date,payment:stamp.payment,jurisdiction:d.jurisdiction,
    agreement:d.type,parties:[d.first,d.second],quantity:Number(d.quantity),faceValueINR:Number(d.value),
    sampleStampValueInPaise:duty};
}

export function signing({signAnother,journey,stampSummaryButton,root,steps,headline,documentLine,download,reader}){
  const fields=fieldModel();
  let stampTest,revision,stamp,people,settings,step,run,request,timer;
  function reset(){
    fields.reset();
    clearTimeout(timer);
    stampTest=revision=stamp=run=request=undefined;
    people=[];settings={routing:'sequential',days:7,message:''};step=0;
  }
  function move(n){
    step=n;
    render();
    root.querySelector('h2').focus({preventScroll:true});
    steps.scrollIntoView({block:'start'});
  }
  function focusPerson(i,key='name'){
    render();
    root.querySelectorAll('.person')[i].querySelector('[name="'+key+'"]').focus();
  }
  function input(person,key,title,index){
    const phone=key==='phone';
    const control=h('input',{name:key,type:phone?'tel':key==='email'?'email':'text',required:true,
      maxlength:phone?10:key==='email'?180:120,pattern:phone?'[0-9]{10}':undefined,
      title:phone?'Enter 10 digits without the country code':undefined,
      autocomplete:'off',placeholder:phone?'10 digits':sample(index)[key]});
    control.value=person[key];
    control.oninput=()=>{person[key]=control.value.trim()};
    return field(title,control);
  }
  function setup(){
    const form=h('form',{class:'stamp-form people-form',autocomplete:'off'});
    const count=people.filter(requiresAction).length;
    const heading=h('div',{class:'people-line'},h('strong',{},people.length+' of 4 recipients'));
    if(stampTest)heading.replaceChildren(h('strong',{},'Virtual Sign · One email signer'),button(stampTest.series?'Change series':'Back to document',stampTest.back,'text-button'),
      ...(stampTest.localPreview?[button('Try local simulation',stampTest.localPreview,'text-button')]:[]));
    else if(!stamp)heading.append(button('Use two sample signers',()=>{
      if(people.some(p=>p.name||p.email||p.phone)&&!confirm('Replace the recipient list with two sample signers?'))return;
      people=[sample(0),sample(1)];move(0);
    },'text-button'));
    else heading.append(button('Fill missing test contacts',()=>{
      people.forEach((p,i)=>{if(!contact(p)){p.channel='email';p.email=sample(i).email}});
      move(0);
    },'text-button'));
    form.append(heading);
    const reroute=(i,destination)=>{
      const [person]=people.splice(i,1);
      people.splice(destination,0,person);
      focusPerson(destination);
    };
    people.forEach((p,i)=>{
      const tools=h('div',{class:'people-tools'});
      function tool(label,action){
        const btn=button(label,action,'text-button');
        btn.setAttribute('aria-label',label+' recipient '+(i+1));
        tools.append(btn);
      }
      if(i)tool('Move up',()=>reroute(i,i-1));
      if(i+1<people.length)tool('Move down',()=>reroute(i,i+1));
      if(people.length>1)tool('Remove',()=>{people.splice(i,1);focusPerson(Math.min(i,people.length-1))});
      const role=select('role',roles,p.role,value=>{
        p.role=value;
        if(value==='cc')p.channel='email';
        focusPerson(i,'role');
      });
      const channel=select('channel',{email:'Email',phone:'Mobile (+91)'},p.channel,value=>{
        p.channel=value;focusPerson(i,value);
      });
      channel.disabled=p.role==='cc';
      if(stampTest){role.disabled=true;channel.disabled=true}
      const fields=h('div',{class:'stamp-fields'},
        input(p,'name','Full name',i),stampTest?undefined:field('Role',role),
        input(p,p.channel,p.channel==='phone'?'Test mobile number':'Test email',i),stampTest?undefined:field('Invitation channel',channel));
      const card=h('fieldset',{class:'recipient person','data-slot':i},
        h('legend',{},'Recipient '+(i+1),stamp||!emailSigner(p)?localOnly('Leegality accepts one email signer only.'):undefined),tools,fields);
      if(!stampTest&&p.role==='signer')card.append(field('Signing method',select('method',methods,p.method,value=>{p.method=value}),true));
      form.append(card);
    });
    if(!stampTest&&people.length<4)form.append(button('+ Add recipient',()=>{people.push(recipient());focusPerson(people.length-1)},'btn add-person'));
    const order=select('routing',{sequential:'One at a time, in list order',parallel:'Everyone at once'},settings.routing,value=>{settings.routing=value});
    const days=select('expiry',{1:'24 hours',3:'3 days',7:'7 days',14:'14 days'},settings.days,value=>{settings.days=Number(value)});
    const note=h('textarea',{rows:2,maxlength:300,placeholder:'Please review the sample agreement.',name:'message'});
    note.value=settings.message;note.oninput=()=>{settings.message=note.value};
    if(!stampTest)form.append(h('fieldset',{class:'recipient'},h('legend',{},'Invitation settings'),
      h('div',{class:'stamp-fields'},count>1?field('Invitation order',order,true):undefined,field('Expires after',days,true)),
      field('Message · optional',note,true)));
    const error=h('p',{role:'alert',class:'validation',hidden:true});
    form.append(error,h('div',{class:'actions'},h('button',{type:'submit',class:'btn primary'},'Place signatures')));
    const clearError=()=>{
      error.hidden=true;
      for(const el of form.querySelectorAll('[data-error]')){el.setCustomValidity('');delete el.dataset.error}
    };
    form.oninput=clearError;
    form.onsubmit=e=>{
      e.preventDefault();
      const invalid=validate(people);
      if(invalid){
        const control=form.querySelectorAll('.person')[invalid.index].querySelector('[name="'+invalid.key+'"]');
        error.textContent=invalid.message;error.hidden=false;
        control.dataset.error='true';control.setCustomValidity(invalid.message);control.reportValidity();return;
      }
      fields.sync(people);
      move(1);
    };
    return form;
  }
  function fieldSummary(person){
    const own=fields.boxes.filter(b=>b.owner===person);
    const pages=[...new Set(own.filter(b=>b.kind==='signature').map(b=>b.page))].sort((x,y)=>x-y);
    return own.length+(own.length===1?' field':' fields')+' · Signature on '+(pages.length>10?pages.length+' pages':'page '+pages.join(', '));
  }
  function stampPanel(){
    const {details:d,duty}=stamp.quote;
    const panel=h('details',{class:'linked-stamp',open:step===2||step===4},
      h('summary',{},'Demo stamp · '+d.jurisdiction+' · '+number(duty/100)),
      h('dl',{class:'summary'},
        row('Order',stamp.ref),row('Agreement',d.type),row('Stamp parties',d.first+' / '+d.second),
        row('Sample stamps',d.quantity+' × '+number(Number(d.value))),
        row('Preview status',stamp.payment)),
      h('p',{},'No stamp issued. The original PDF is unchanged.'));
    if(step===0)panel.append(h('p',{},'The parties are suggested signers. Changing recipients leaves the stamp order unchanged.'));
    if(step===4)panel.append(h('div',{class:'actions'},stampSummaryButton(stamp,download),
      button('Download unchanged agreement',()=>download(revision.blob,revision.fields.name))));
    return panel;
  }
  function sandboxChoice(markRecipients){
    const eligible=people.filter(emailSigner);
    const panel=h('section',{class:'execution-choice provider'},
      h('h4',{},'Leegality sandbox'),
      h('span',{},'One email signer · Provider files appear when available'));
    const blocked=revision.blob.size>15000000?'Choose a PDF of 15 MB or less to use Leegality.':
      !eligible.length?'Edit recipients and give a signer an email address.':'';
    if(blocked){
      panel.append(h('strong',{class:'output-note'},blocked));
      return panel;
    }
    let chosen=eligible.length===1?eligible[0]:null;
    const mode=h('select',{'aria-label':'Signature placement'},
      h('option',{value:'custom'},'NOX positions · v2.1 test'),
      h('option',{value:'workflow'},'Saved workflow · v3.0'));
    const info=h('small',{role:'status'});
    const explain=()=>{info.textContent=mode.value==='custom'?
      'Virtual Sign uses the selected signer’s signature boxes. Other fields stay local.':
      'Leegality chooses placement and signing method. NOX fields stay local.'};
    mode.onchange=explain;explain();
    if(stampTest)panel.append(h('small',{},stampTest.series?'Signature boxes stay on the agreement. Check the stamp in the signing window before accepting.':'Review the positions on your agreement before sending.'),info);
    else panel.append(field('Signature placement',mode),info);
    const open=button('Continue to Leegality',async ()=>{
      const original=revision,selected=chosen;
      if(!selected||open.disabled)return;
      let positions=null;
      if(mode.value==='custom'){
        open.disabled=mode.disabled=true;
        try{
          const {coordinates}=await import('./coordinates.js'+new URL(import.meta.url).search);
          const boxes=fields.boxes.filter(b=>b.owner===selected&&b.kind==='signature');
          positions=await coordinates(original.blob,boxes);
        }catch(e){
          info.textContent=e.message?.startsWith('Page ')?e.message:'Cannot map the signature boxes. Review placements and use a standard PDF.';
          return;
        }finally{open.disabled=!chosen;mode.disabled=false}
        if(!open.isConnected||original!==revision||selected!==chosen)return;
      }
      if(!chosen)return;
      if(mode.value==='custom'&&!testSigner(chosen.name,chosen.email,positions)){
        info.textContent='Enter one valid email signer and place a signature box inside the agreement.';return;
      }
      headline.textContent='Leegality sandbox';
      steps.replaceChildren();
      steps.setAttribute('aria-label','Sandbox');
      root.replaceChildren(sandbox(revision,download,()=>move(2),{name:chosen.name,email:chosen.email,positions,stampSeries:stampTest?.series,stampChoice:stampTest?.series?stampTest:undefined},signAnother));
      root.querySelector('h2').focus();
    },'btn primary');
    open.disabled=!chosen;
    if(chosen)panel.append(h('strong',{},chosen.name+' · '+chosen.email));
    else{
      const picker=h('select',{},h('option',{value:''},'Choose one signer'),
        eligible.map((p,i)=>h('option',{value:i},p.name+' · '+p.email)));
      picker.onchange=()=>{
        chosen=picker.value===''?null:eligible[Number(picker.value)];
        open.disabled=!chosen;
        markRecipients(chosen);
      };
      panel.append(field('Only this signer will be invited',picker));
    }
    panel.append(h('small',{},'Admin PIN and confirmation required. Sending may use test credits.'),open);
    return panel;
  }
  function review(){
    const consent=h('input',{type:'checkbox',required:true});
    const preview=invitation(people,settings);
    const badges=people.map(()=>localOnly('This recipient will not receive a Leegality invitation.'));
    const methodBadges=people.map(()=>localOnly('NOX positions use Virtual Sign. Saved workflows use their configured method.'));
    function markRecipients(chosen){
      people.forEach((p,i)=>{
        const eligible=!stamp&&emailSigner(p)&&(!chosen||chosen===p);
        badges[i].hidden=eligible;
        methodBadges[i].hidden=!!stampTest||!eligible;
      });
    }
    markRecipients(null);
    const summary=h('div',{class:'stamp-form'},
      h('dl',{class:'summary'},row('Document',revision.fields.name),row('Revision',revision.ref),
        stamp?undefined:row('Stamp',stampTest?.series?'Sandbox series '+stampTest.series:'No stamp requested'),stampTest?undefined:row('Invitation order',routes[preview.routing],true),
        stampTest?undefined:row('Expires after',settings.days===1?'24 hours':settings.days+' days',true),
        stampTest?undefined:row('Message',preview.message||'No custom message',true),
        row('Placement',fields.boxes.length+(fields.boxes.length===1?' field':' fields'),Boolean(stamp))),
      preview.recipients.map((p,i)=>h('div',{class:'person recipient'},
        h('strong',{},(i+1)+'. '+p.name,badges[i]),h('span',{},describe(p),p.role==='signer'?methodBadges[i]:undefined),h('span',{},contact(p)),
        p.role==='signer'?h('small',{},fieldSummary(people[i])):undefined)),
      h('div',{class:'actions'},button('Edit recipients',()=>move(0)),button('Edit placements',()=>move(1))));
    const form=h('form',{class:'execution-choice'},
      h('h4',{},'Local simulation'),
      h('span',{},'Watermarked PDF · No upload or credits'),
      h('label',{class:'checkbox'},consent,'I reviewed the document and recipients.'),
      h('button',{class:'btn',type:'submit'},'Simulate invitations'));
    form.onsubmit=e=>{
      e.preventDefault();
      if(run)return;
      request='TEST-'+crypto.randomUUID().slice(0,8).toUpperCase();
      run=invitation(people,settings);
      run.placements=fields.report(people);
      run.coordinateSystem="Displayed page fractions from top left, pages start at 1, recipient indices start at 0";
      move(3);
    };
    const choices=h('div',{class:'execution-choices'},stampTest?undefined:form);
    if(stampTest)choices.append(sandboxChoice(markRecipients));
    summary.append(h('h3',{},stampTest?'Review sandbox execution':stamp?'Preview this combined request':'How would you like to proceed?'),choices);
    return summary;
  }
  function track(){
    const {status,rows,done,required}=progress(run);
    const box=h('div',{class:'stamp-content'},
      h('div',{class:'people-line'},h('strong',{},request),h('span',{},done+' of '+required+' actions complete')),
      h('progress',{class:'sign-progress',max:required,value:done,'aria-label':'Completed actions'}),
      h('p',{class:'stamp-help'},routes[run.routing]+' · '+(run.expired?'Expiry simulated':'Expiry '+new Date(run.expiresAt).toLocaleString())));
    if(run.message)box.append(h('p',{class:'recipient'},run.message));
    function record(i,action){
      act(run,i,action);
      move(progress(run).status==='pending'?3:4);
    }
    run.recipients.forEach((p,i)=>{
      const event=run.events.find(e=>e.index===i);
      const reminders=run.reminders.filter(e=>e.index===i).length;
      const item=h('div',{class:'recipient person','data-slot':i},
        h('div',{class:'people-line'},h('strong',{},(i+1)+'. '+p.name),h('span',{class:'action-state'},rows[i])),
        h('span',{},describe(p)+' · '+contact(p)));
      if(event)item.append(h('small',{},new Date(event.time).toLocaleString()));
      if(reminders)item.append(h('small',{},'Simulated reminders · '+reminders));
      if(rows[i]==='Ready')item.append(h('div',{class:'actions'},
        button(p.role==='reviewer'?'Simulate approval':'Simulate signing',()=>record(i,'accept'),'btn primary'),
        button('Simulate decline',()=>record(i,'decline')),button('Simulate reminder',()=>record(i,'remind'))));
      box.append(item);
    });
    if(status==='pending'){
      box.prepend(localOnly());
      box.append(button('Simulate expiry',()=>{run.expired=true;move(4)},'text-button'));
      timer=setTimeout(()=>{
        if(box.isConnected&&!root.closest('[hidden]'))move(progress(run).status==='pending'?3:4);
      },Math.max(0,Date.parse(run.expiresAt)-Date.now()+10));
    }else{
      const note={declined:'Simulation stopped after a decline.',expired:'Invitation expired. Start a new simulation to try again.',
        completed:'Simulation complete. Your original PDF is unchanged.'};
      box.append(h('p',{role:'status',class:'stamp-help'},note[status]),
        h('small',{},'Preview only · No digital signature.'),
        previewButton({revision,stamp,run,request,status,rows},download),
        h('div',{class:'actions'},button('Download test report (JSON)',()=>{
          const report={simulation:true,request,document:revision.fields.name,sha256:revision.fingerprint,
            stampReference:stamp?.ref||null,stamp:stamp?stampRecord(stamp):undefined,revision:revision.ref,...run,status,recipientStatuses:rows,
            signers:run.recipients.filter(p=>p.role==='signer')};
          download(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),request+'.json');
        }),button('New simulation',()=>{run=request=undefined;move(0)})));
    }
    return box;
  }
  function render(){
    clearTimeout(timer);
    reader.restore();
    if(step===3&&progress(run).status!=='pending')step=4;
    headline.textContent=stampTest?(stampTest.series?'eStamp + eSign sandbox':'eSign only · Sandbox'):stamp?'eStamp + eSign preview':'eSign';
    documentLine.textContent=revision.fields.name+' · '+revision.ref+(stampTest?.series?' · Series '+stampTest.series:stamp?' · Demo stamp '+stamp.ref:'');
    if(stamp)journey(step+2);
    else {
    steps.setAttribute('aria-label','Signing progress');
    steps.replaceChildren(...labels.map((label,index)=>h('li',{'aria-current':index===step?'step':undefined,class:index<step?'complete':''},h('span',{},String(index+1)),label)));
    }
    root.replaceChildren(h('h2',{tabindex:'-1'},stamp&&step===2?'Review stamp and invitation':['Who needs to participate?','Place signatures','Review your invitation','Track sample invitations','Local simulation result'][step]),
      ...(stamp&&step!==1?[stampPanel()]:[]),
      step===0?setup():step===1?placement(reader,fields,people,()=>move(0),()=>move(2),Boolean(stamp),Boolean(stampTest)):step===2?review():track());
  }
  return {reset,open(doc,artifact,test){
    if(doc!==revision||artifact!==stamp||Boolean(test)!==Boolean(stampTest)||test?.series!==stampTest?.series||JSON.stringify(test?.expected)!==JSON.stringify(stampTest?.expected)){
      reset();revision=doc;stamp=artifact;stampTest=test;
      people=artifact?[artifact.quote.details.first,artifact.quote.details.second].map(name=>recipient(name)):[recipient()];
    }
    stampTest=test;
    render();headline.focus();
  }};
}
