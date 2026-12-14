// Local simulation only. Provider profiles will determine permitted roles and methods.
export const roles={signer:'Signer',reviewer:'Reviewer',cc:'Copy recipient'};
export const methods={virtual:'Virtual Signature',aadhaar:'Aadhaar eSign',dsc:'DSC token',cloud:'Cloud DSC'};
export const requiresAction=p=>p.role!=='cc';
export const contact=p=>p.channel==='email'?p.email:p.phone;
export function recipient(name='',email=''){
  return {name,email,phone:'',role:'signer',channel:'email',method:'virtual'};
}
export function validate(people){
  const seen=new Set();
  for(const [index,p] of people.entries()){
    if(!p.name.trim())return {index,key:'name',message:'Enter a recipient name.'};
    const address=contact(p).trim().toLowerCase();
    if(!address||seen.has(address))return {index,key:p.channel,message:address?'Use a different contact for each recipient.':'Enter a test contact.'};
    seen.add(address);
  }
  if(!people.some(p=>p.role==='signer'))return {index:0,key:'role',message:'Choose at least one signer.'};
}
export function invitation(people,settings,now=Date.now()){
  return {
    recipients:people.map(p=>({name:p.name,role:p.role,channel:p.channel,[p.channel]:contact(p),
      ...(p.role==='signer'?{method:p.method}:{})})),
    routing:people.filter(requiresAction).length>1?settings.routing:'single',
    message:settings.message.trim(),createdAt:new Date(now).toISOString(),
    expiresAt:new Date(now+settings.days*86400000).toISOString(),events:[],reminders:[],expired:false
  };
}
export function progress(run,now=Date.now()){
  const required=run.recipients.filter(requiresAction).length;
  const done=run.events.filter(e=>e.outcome!=='Declined').length;
  const status=run.events.some(e=>e.outcome==='Declined')?'declined':done===required?'completed':
    run.expired||now>=Date.parse(run.expiresAt)?'expired':'pending';
  let blocked=false;
  const rows=run.recipients.map((person,index)=>{
    const event=run.events.find(e=>e.index===index);
    if(event)return event.outcome;
    if(!requiresAction(person))return status==='completed'?'Copy simulated':status==='pending'?'Copy on completion':'No copy';
    if(status!=='pending')return status==='expired'?'Expired':'Cancelled';
    if(blocked)return 'Waiting';
    blocked=run.routing==='sequential';
    return 'Ready';
  });
  return {status,rows,done,required};
}
export function act(run,index,action,now=Date.now()){
  if(progress(run,now).rows[index]!=='Ready')return false;
  const time=new Date(now).toISOString();
  if(action==='remind')run.reminders.push({index,time});
  else if(action==='accept'||action==='decline'){
    const outcome=action==='decline'?'Declined':run.recipients[index].role==='reviewer'?'Approved':'Signed';
    run.events.push({index,time,outcome});
  }else return false;
  return true;
}
