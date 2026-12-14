import {button,h} from './dom.js';

const labels=['Signers','Review','Signing','Result'];
const row=(key,value)=>[h('dt',{},key),h('dd',{},value)];
const sample=i=>({name:['Asha Rao','Ravi Sen','Mira Shah','Dev Das'][i],email:'signer'+(i+1)+'@example.com'});

export function signing({root,steps,headline,documentLine,download}){
  let revision,stamp,people,ordered,step,events,request;
  function reset(){
    revision=stamp=request=undefined;
    people=[];events=[];ordered=true;step=0;
  }
  function move(n){
    step=n;
    render();
    root.querySelector('h2').focus();
  }
  function input(person,key,title,index){
    const control=h('input',{type:key==='email'?'email':'text',required:true,maxlength:key==='email'?180:80,
      autocomplete:'off',placeholder:sample(index)[key]});
    control.value=person[key];
    control.oninput=()=>{person[key]=control.value.trim();control.setCustomValidity('')};
    return h('label',{class:'field-row'},h('span',{},title),control);
  }
  function setup(){
    const form=h('form',{class:'stamp-form',autocomplete:'off'},
      h('p',{},'Use fictional signers. No email or OTP will be sent.'),
      h('div',{class:'actions'},button('Use two sample signers',()=>{people=[sample(0),sample(1)];move(0)})));
    people.forEach((person,i)=>{
      const actions=h('div',{class:'actions'});
      if(i)actions.append(button('Move up',()=>{people.splice(i-1,0,people.splice(i,1)[0]);move(0)}));
      if(people.length>1)actions.append(button('Remove',()=>{people.splice(i,1);move(0)}));
      form.append(h('fieldset',{class:'recipient'},h('legend',{},'Signer '+(i+1)),
        h('div',{class:'stamp-fields'},input(person,'name','Full name',i),input(person,'email','Test email',i)),actions));
    });
    if(people.length<4)form.append(button('+ Add signer',()=>{people.push({name:'',email:''});move(0)}));
    if(people.length===1)ordered=true;
    if(people.length>1){
      const order=h('select',{},h('option',{value:'ordered'},'One at a time, in the order above'),h('option',{value:'parallel'},'Everyone at once'));
      order.value=ordered?'ordered':'parallel';
      order.onchange=()=>{ordered=order.value==='ordered'};
      form.append(h('label',{class:'field-row'},h('span',{},'Invitation order'),order));
    }
    form.append(h('button',{type:'submit',class:'btn primary'},'Review invitation'));
    form.onsubmit=e=>{
      e.preventDefault();
      const seen=new Set();
      for(const field of form.querySelectorAll('input')){
        const value=field.value.trim().toLowerCase();
        if(!value||field.type==='email'&&seen.has(value)){
          field.setCustomValidity(value?'Each signer needs a unique email.':'Enter a name.');
          field.reportValidity();return;
        }
        if(field.type==='email')seen.add(value);
      }
      move(1);
    };
    return form;
  }
  function review(){
    const consent=h('input',{type:'checkbox',required:true});
    const form=h('form',{class:'stamp-form'},
      h('dl',{class:'summary'},row('Document',revision.fields.name),row('Revision',revision.ref),
        row('Stamp',stamp?.ref||'No stamp requested'),row('Routing',people.length===1?'Single signer':ordered?'Sequential':'Parallel'),
        ...people.map((p,i)=>row('Signer '+(i+1),p.name+' · '+p.email))),
      h('label',{class:'checkbox'},consent,'I reviewed the sample document and signers. Run this simulation locally.'),
      h('div',{class:'actions'},button('Edit signers',()=>move(0)),h('button',{class:'btn primary',type:'submit'},'Simulate invitations')));
    form.onsubmit=e=>{
      e.preventDefault();
      request='TEST-'+crypto.randomUUID().slice(0,8).toUpperCase();
      events=[];
      move(2);
    };
    return form;
  }
  function track(){
    const declined=events.some(e=>e.outcome==='Declined');
    const box=h('div',{class:'stamp-content'},h('p',{},request+' · '+events.filter(e=>e.outcome==='Signed').length+' of '+people.length+' signed in simulation'));
    people.forEach(({name,email},i)=>{
      const event=events.find(e=>e.index===i);
      const waiting=ordered&&i>events.length;
      const item=h('div',{class:'recipient'},h('strong',{},name+' · '+email),
        h('p',{},event?event.outcome+' · '+new Date(event.time).toLocaleString():declined?'Cancelled':waiting?'Waiting for the previous signer':'Ready to simulate'));
      function record(outcome){
        events.push({index:i,outcome,time:new Date().toISOString()});
        move(outcome==='Declined'||events.length===people.length?3:2);
      }
      if(!declined&&!event&&!waiting)item.append(h('div',{class:'actions'},
        button('Simulate signing',()=>record('Signed'),'btn primary'),button('Simulate decline',()=>record('Declined'))));
      box.append(item);
    });
    if(step===3){
      box.append(h('p',{role:'status'},declined?'Simulation stopped after a decline.':'Simulation complete. Your original PDF is unchanged.'),
        h('div',{class:'actions'},button('Download test report',()=>{
          const report={simulation:true,request,document:revision.fields.name,sha256:revision.fingerprint,
            stampReference:stamp?.ref||null,routing:ordered?'sequential':'parallel',signers:people,events};
          download(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),request+'.json');
        }),button('New simulation',()=>{events=[];request=undefined;move(0)})));
    }
    return box;
  }
  function render(){
    headline.textContent=stamp?'eStamp + eSign preview':'eSign preview';
    documentLine.textContent=revision.fields.name+' · '+revision.ref+(stamp?' · Demo stamp '+stamp.ref:'');
    steps.setAttribute('aria-label','Signing progress');
    steps.replaceChildren(...labels.map((label,i)=>h('li',{'aria-current':i===step?'step':undefined,class:i<step?'complete':''},h('span',{},String(i+1)),label)));
    root.replaceChildren(h('h2',{tabindex:'-1'},['Who needs to sign?','Review your invitation','Track sample invitations','Simulation result'][step]),
      step===0?setup():step===1?review():track());
  }
  return {reset,open(doc,artifact){
    if(doc!==revision||artifact!==stamp){
      reset();revision=doc;stamp=artifact;
      people=artifact?[artifact.quote.details.first,artifact.quote.details.second].map(name=>({name,email:''})):[{name:'',email:''}];
    }
    render();headline.focus();
  }};
}
