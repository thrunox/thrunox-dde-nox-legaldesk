import {check,fill,layout,exportPdf,exportWord} from './document.js?v=corporate1';
import {sendPdf} from '../handoff.js';
import {sampleSeries} from '../demo/model.js';

const $=id=>document.getElementById(id);
export function languagePicker(){
  const select=document.createElement('select');
  select.setAttribute('aria-label','Interface language');
  const sync=()=>{
    const picker=$('noxLanguage');
    if(!picker)return;
    select.replaceChildren(...Array.from(picker.options,o=>new Option('Language: '+o.text,o.value,false,o.selected)));
  };
  sync();
  select.onchange=()=>{
    const picker=$('noxLanguage');
    picker.value=select.value;
    picker.dispatchEvent(new Event('change',{bubbles:true}));
  };
  document.addEventListener('nox-language-change',function refresh(){
    if(!select.isConnected)document.removeEventListener('nox-language-change',refresh);
    else sync();
  });
  return select;
}
const keys=text=>[...new Set(Array.from(text.matchAll(/\[([^\[\]\n]+)\]/g),m=>m[1]))];
const value=(d,k)=>Object.hasOwn(d.values,k)?d.values[k]:'';
const num=i=>String(i+1).padStart(2,'0');
const guided='Guided Drafting',full='Full Document Editor';

export function drafting({draft:d,template:t,node:n,button:b,tell,changed,consume,plan,sourceNote,
  save,checkpoint,status,preview,back,settings,library,download,saveCopy,privacy,actions,trace}){
  const root=$('flow');
  const state=d.drafting??={index:0,mode:guided};
  let live=true,screen='',refresh=()=>{},pdf,askedToSave=false;
  const block=(cls,...children)=>{const el=n('div',undefined,cls);el.append(...children);return el};
  const pair=(...items)=>block('pair',...items);
  const primary=(label,fn)=>b(label,fn,'solid');
  const label=(title,el)=>{const l=n('label',title);l.append(el);return l};
  function field(text='',multi=false){
    const el=n(multi?'textarea':'input');el.value=text;el.maxLength=multi?4000:500;
    if(multi)el.rows=Math.min(12,Math.max(3,Math.ceil(text.length/55)));
    return el;
  }
  function sections(){
    const list=d.sections.map((s,i)=>{
      s.original??=s.text;
      const title=s.label||(t.id==='rent'&&s.text.startsWith('[Owner and address] and')?'Owner & Tenant':
        s.text.includes(' — ')?s.text.split(' — ')[0]:keys(s.text)[0]||s.text.split('\n')[0]);
      return {s,title:title.slice(0,62)||'Clause '+num(i),text:s.text};
    });
    if(d.signature||d.notes||!list.length)list.push({s:state,title:'Signatories',text:d.signature+'\n'+d.notes,sign:true});
    const extra=[d.title,d.heading].join('\n');
    return list.map((item,i)=>{
      const text=(i===0?extra+'\n':'')+item.text;
      const fields=keys(text);
      return {...item,fields,done:!!item.s.done&&!!(item.sign||item.text.trim())&&fields.every(k=>value(d,k).trim())&&!/[[\]]/.test(text.replace(/\[[^\[\]\n]+\]/g,''))};
    });
  }
  function update(){
    if(!root.isConnected||!root.childElementCount)return;
    const list=sections(),done=list.filter(x=>x.done).length;
    const pct=Math.round(100*done/list.length);
    const meter=root.querySelector('progress');
    if(meter){
      meter.value=pct;
      $('percent').textContent=pct+'%';
      $('countDone').textContent=done+' of '+list.length+' sections completed';
      $('encourage').textContent=pct===100?'Ready for review!':pct>=70?"You're almost there!":pct?"You're making progress!":'Let’s begin';
    }
    if($('draftState'))$('draftState').textContent=status();
    refresh();
  }
  let cleanup=()=>{};
  function shell(page,title,previous,stage=0){
    cleanup();screen=page;refresh=()=>{};
    $('advanced').hidden=true;
    const bar=block('ribbon');
    if(previous)bar.append(b(previous[0],previous[1]));
    bar.append(n('strong',title));
    const saved=n('small',status());saved.id='draftState';
    if(page==='choice')bar.append(languagePicker());
    else if(page==='next'||page==='download')bar.append(n('small','✓ Draft confirmed'));
    else if(page==='add'||page==='guide')bar.append(saved);
    else bar.append(block('draftTools',saved,b('Settings',settings)));
    root.replaceChildren(bar);
    if(stage)root.append(block('stages',...['Select Template','Prepare Document','Review & Proceed'].map((x,i)=>n(i+1===stage?'b':'span',(i+1<stage?'✓ ':'')+x,i+1<stage?'green':''))));
    if(['editor','guide','add','review'].includes(page)){
      const percent=n('strong'),meter=n('progress'),count=n('small'),msg=n('small',undefined,'green');
      percent.id='percent';meter.max=100;meter.setAttribute('aria-label','Document completion');count.id='countDone';msg.id='encourage';
      root.append(block('meter',block('spread',n('b','Document Completion'),percent),meter,block('spread',count,msg)));
      update();
    }
    const content=block('surface');root.append(content);window.scrollTo(0,0);return content;
  }
  function choice(){
    const main=shell('choice',t.title,['‹ Templates',back],2);
    const cards=pair();cards.classList.add('modes');
    for(const mode of [guided,full]){
      const simple=mode===guided;
      cards.append(block('tile '+(simple?'preferred':''),n('h2',mode),
        n('h3',simple?'Your Agreement in Minutes.':'Your Document. Your Way.'),
        n('b',simple?'◷ Step-by-step preparation':'Complete Drafting Control',simple?'success':'highlight'),
        n('p',simple?'Answer a few simple questions and have your agreement automatically prepared.':'Draft and customise every aspect of your agreement with complete control and AI-assisted capabilities.'),
        n('small',simple?'Preparation time varies by template.':'On-device AI requires a compatible browser.'),
        primary(simple?'Start Guided Drafting →':'Open Document Editor →',()=>{state.mode=mode;editor()})));
    }
    main.append(n('h2','How would you like to prepare your agreement?'),cards,n('p','⇄ Switch between Guided Drafting and Full Document Editor anytime without losing your progress.','center'));
    if(t.source)main.append(sourceNote(t));
  }
  function documentText(){
    const wrap=block('sheet');
    if(d.brand?.logo){const img=n('img');img.src=d.brand.logo;img.alt='Logo';wrap.append(img)}
    for(const line of [d.brand?.name,d.brand?.contact,d.heading])if(line)wrap.append(n('p',fill(line,d.values)));
    wrap.append(n('h3',fill(d.title,d.values)));
    for(const [i,s] of d.sections.entries()){
      const p=n('p',fill(s.text,d.values),screen==='editor'&&i===state.index?'highlight':'');
      Object.assign(p.style,{fontWeight:s.bold?'bold':'',fontStyle:s.italic?'italic':'',textDecoration:s.underline?'underline':'',textAlign:s.align});
      wrap.append(p);
    }
    for(const line of [d.notes,d.signature,d.footer])if(line)wrap.append(n('p',fill(line,d.values)));
    return wrap;
  }
  function jump(i){
    state.index=i;changed();editor();
  }
  function editor(){
    const list=sections(),i=state.index=Math.min(Math.max(state.index,0),list.length-1);
    const {s,title,sign}=list[i],simple=state.mode===guided;
    const main=shell('editor',t.title,['‹ Templates',back]);
    const menu=n('details',undefined,'sections');
    const desktop=matchMedia('(min-width:901px)');
    menu.open=desktop.matches;
    desktop.onchange=()=>menu.open=desktop.matches;
    cleanup=()=>desktop.onchange=null;
    menu.append(n('summary','Document Sections · '+(i+1)+' of '+list.length));
    const nav=block('sectionList');menu.append(nav);
    const form=block('form'),previewBox=block('live');
    const toggle=b(live?'Hide ›':'Show ‹',()=>{live=!live;editor()});
    const pane=block('excerpt');
    previewBox.append(block('spread',n('b','Live Preview'),toggle),pane);
    const grid=block('columns '+(simple&&live?'triple':''),menu,form);
    if(simple&&live)grid.append(previewBox);
    main.append(grid);
    form.append(block('spread',n('strong','Section '+(i+1)+' of '+list.length,'gold'),n('small',state.mode)),
      n('h2',(simple?'':num(i)+'. ')+title));
    const fieldsBox=block('fields');
    function renderFields(){
      fieldsBox.replaceChildren();
      for(const key of sections()[i].fields){
        const el=field(value(d,key),/address|terms|details|responsibilities|description/i.test(key)||key.length>42);
        el.required=true;
        if(t.id==='rent'&&['Rent payment due date','Payment method'].includes(key)){
          const suggestions=n('datalist');suggestions.id='rent-'+(key==='Payment method'?'methods':'dates');
          const options=key==='Payment method'?['Bank Transfer','UPI','Cheque','Cash']:['1st of every month','5th of every month','10th of every month'];
          for(const opt of options)suggestions.append(new Option(opt,opt));
          el.setAttribute('list',suggestions.id);fieldsBox.append(suggestions);
        }
        el.oninput=()=>{d.values={...d.values,[key]:el.value};s.done=false;changed()};
        const wrap=label(t.id==='rent'&&key==='Monthly rent'?'Monthly rent amount (₹)':key,el);
        if(typeof t.hints?.[key]==='string')wrap.append(n('small',t.hints[key]));
        fieldsBox.append(wrap);
      }
    }
    renderFields();form.append(fieldsBox);
    const generated=n('p',undefined,'sheet');
    if(sign){
      const sig=field(d.signature,true);
      sig.oninput=()=>{d.signature=sig.value;s.done=false;changed();renderFields()};
      form.append(label('Signature names or roles',sig));
    }else if(simple){
      const details=n('details');details.open=!list[i].fields.length;
      details.append(n('summary','View Generated Clause ▾'),generated);
      form.append(pair(details,b('✦ Edit with NOX Guide',()=>guide(false))));
    }else{
      const body=field(s.text,true);
      const tools=block('format');
      for(const [key,name] of [['bold','Bold'],['italic','Italic'],['underline','Underline']]){
        const control=b(name,()=>{s[key]=!s[key];changed();editor()});
        control.setAttribute('aria-pressed',String(!!s[key]));tools.append(control);
      }
      tools.append(b('• List',()=>{s.text=s.text.startsWith('• ')?s.text.replace(/^• /gm,''):s.text.replace(/^/gm,'• ');s.done=false;changed();editor()}),
        b('Align · '+s.align,()=>{s.align=({left:'center',center:'right',right:'left'})[s.align];changed();editor()}));
      body.oninput=()=>{s.text=body.value;s.done=false;changed();renderFields()};
      body.style.cssText='font-weight:'+(s.bold?'bold':'normal')+';font-style:'+(s.italic?'italic':'normal')+';text-decoration:'+(s.underline?'underline':'none')+';text-align:'+s.align;
      form.append(tools,label('Current Clause (Editable)',body),n('small','Keep [field names] to link wording to your answers.'),generated,
        b('↻ Restore Original Clause',()=>{s.text=s.original;d.values={...d.values,...s.previousValues};delete s.previousValues;s.done=false;changed();editor()},'gold'),
        pair(b('✦ Edit Wording with NOX Guide',()=>guide(false),'preferred'),b('Remove Clause',()=>{
          if(d.sections.length===1)return tell('Keep at least one clause.');
          if(confirm('Remove this clause from the draft?')){d.sections.splice(i,1);jump(Math.max(0,i-1))}
        },'danger')));
    }
    if(!simple)form.append(b('+ Add New Clause',()=>guide(true)));
    const proceed=()=>{
      const missing=[...fieldsBox.querySelectorAll('input,textarea')].find(el=>!el.value.trim());
      if(missing){missing.focus();return tell('Complete the required field before continuing.')}
      if(!sign&&!s.text.trim())return tell('Enter clause text or remove the clause.');
      s.done=true;changed();
      if(!sections()[i].done)return tell('Fix unmatched brackets before continuing.');
      if(i+1<list.length)jump(i+1);
      else review();
      if(d.id||!askedToSave){askedToSave=true;checkpoint()}
    };
    form.append(pair(b('← Previous',()=>i?jump(i-1):choice()),primary(i===list.length-1?'Review Draft →':'Save & Continue →',proceed)));
    if(simple&&!live)form.append(b('Show Live Preview',toggle.onclick));
    const mode=b((simple?full:guided)+' ⇄',()=>{state.mode=simple?full:guided;changed();editor()});
    root.append(block('bottom three',b('Save Draft',save),mode,b('Preview Document',preview)),
      block('extras',b('Document Settings',settings),b('Review & Proceed',review),b('Bulk PDF',()=>$('bulkOpen').click())));
    refresh=()=>{
      const current=sections();
      nav.replaceChildren(...current.map((item,j)=>b((item.done?'✓ ':i===j?'◐ ':'○ ')+item.title,()=>jump(j),i===j?'selected':item.done?'green':'')));
      if(!simple)nav.append(b('+ Add New Clause',()=>guide(true)));
      generated.textContent=fill(s.text||'',d.values);
      if(simple&&live){pane.replaceChildren(documentText());const marked=pane.querySelector('.highlight');if(marked)pane.scrollTop=marked.offsetTop-48}
    };
    update();
  }

  async function guide(add){
    const index=state.index,s=d.sections[index];
    const main=shell(add?'add':'guide',add?'Prepare Document / Add Clause':t.title,['← Back to draft',editor]);
    const title=field(),position=n('select'),method=block('three'),librarySelect=n('select');
    const current=field(add?'':s.text,true),request=field('',true),suggestion=field('',true);
    const history=n('select'),versions=[],changes=block('fields');
    let mode='NOX Guide',pending={},accepted={},busy=false;
    const proposed=n('p',undefined,'sheet');
    const result=block('success',label('Suggested Wording · Editable',suggestion),proposed,label('Previous suggestions',history),changes);
    const showProposed=()=>proposed.textContent=fill(suggestion.value,{...d.values,...pending});
    result.hidden=true;
    const info=n('small','AI runs on compatible devices. Review all suggestions. '+(plan?'AI generation costs 2 credits.':''));
    info.setAttribute('role','status');
    const assistant=block('tile preferred',n('h2','✦ NOX Guide'),label(add?'Describe Your Requirement':'How would you like to modify this clause?',request),info);
    const left=block('tile',label(add?'Clause text':'Current Clause (Editable)',current));
    if(!add){
      left.append(n('p',fill(s.text,d.values),'sheet'));
      left.append(b('↻ Restore Original Clause',()=>{current.value=s.original;accepted={...s.previousValues};result.hidden=true}));
      main.append(n('h2',num(index)+'. '+sections()[index].title),pair(left,assistant));
    }else{
      position.add(new Option('At the beginning','0'));
      d.sections.forEach((item,j)=>position.add(new Option(sections()[j].title,String(j+1),false,j===Math.min(index,d.sections.length-1))));
      main.append(n('h2','Choose how to add a clause'),method,pair(label('Clause Heading',title),label('Insert After',position)),librarySelect,assistant,left);
      librarySelect.setAttribute('aria-label','Clause Library');
      librarySelect.add(new Option('Select a clause…',''));
      for(const text of [...(t.options||[]),'Notices — Notices must be delivered to [Notice addresses] by [Delivery method].','Parking Facility — [Parking arrangement]'])
        librarySelect.add(new Option(text,text));
      library().then(items=>items.forEach(item=>librarySelect.add(new Option(item.title,item.text)))).catch(()=>tell('Saved clauses unavailable.'));
      librarySelect.onchange=()=>{current.value=librarySelect.value;title.value=librarySelect.selectedOptions[0].text.split(' — ')[0].slice(0,80)};
      function choose(name){
        mode=name;assistant.hidden=name!=='NOX Guide';librarySelect.hidden=name!=='Clause Library';
        result.hidden=assistant.hidden||!versions.length;
        [...method.children].forEach(el=>el.setAttribute('aria-pressed',String(el.textContent===name)));
      }
      for(const name of ['Clause Library','NOX Guide','Write Your Own'])method.append(b(name,()=>choose(name)));
      choose(mode);
    }
    function selectVersion(){
      const v=versions[history.selectedIndex];suggestion.value=v.text;pending={...v.fields};
      changes.replaceChildren();
      for(const k of keys(current.value)){
        const input=field(pending[k]??value(d,k));
        input.oninput=()=>{pending[k]=input.value;v.fields[k]=input.value;showProposed()};
        changes.append(label(k,input));
      }
      showProposed();result.hidden=false;
    }
    history.onchange=selectVersion;
    suggestion.oninput=()=>{versions[history.selectedIndex].text=suggestion.value;showProposed()};
    async function generate(){
      if(busy)return;
      const brief=request.value.trim();
      if(!brief)return tell('Describe the change first.');
      busy=true;info.textContent='Preparing wording…';
      let session;
      try{
        const notice=brief.match(/\b(\d{1,4})\s*days?\b/i);
        let text,fields={};
        if(!add&&notice&&current.value.includes('[Notice period (days)]')&&/^(?:change|set|update|increase|reduce|extend)?\s*(?:the )?notice(?: period)? (?:to )?\d{1,4} days?\.?$/i.test(brief)){
          fields['Notice period (days)']=notice[1];
          text=current.value;
          if(versions.length%2)text=text.replace('Either party may terminate this agreement by providing','This agreement may be terminated by either party by giving');
          info.textContent='Local field update · Check the proposed notice period. No AI charge.';
        }else{
          if(!globalThis.LanguageModel||await LanguageModel.availability()!=='available')throw Error();
          session=await LanguageModel.create();
          const prompt=['Draft one short contract clause in English for human review. Return JSON only with text and fields. Preserve [field names] in text. Put new field values in fields keyed by the exact names without brackets. Do not invent facts.',
            current.value,brief,'Avoid repeating these alternatives:',...versions.slice(-3).map(v=>v.text)].join('\n');
          const answer=JSON.parse((await session.prompt(prompt)).replace(/^\s*\x60{3}(json)?|\x60{3}\s*$/g,''));
          if(typeof answer.text!=='string'||!answer.text.trim()||answer.text.length>4000)throw Error();
          text=answer.text;
          if(keys(current.value).some(k=>!keys(text).includes(k))){
            info.textContent='The suggestion omitted a linked field. Try another wording or edit manually. No credits used.';
            return;
          }
          for(const k of keys(current.value))if(typeof answer.fields?.[k]==='string'&&keys(text).includes(k))fields={...fields,[k]:answer.fields[k]};
          if(!assistant.isConnected)return;
          if(!await consume('ai')){info.textContent='Check your wallet to continue.';return}
          info.textContent='Check the wording and linked fields before accepting.';
        }
        versions.push({text,fields});history.add(new Option('Suggestion '+versions.length,String(versions.length)));
        history.selectedIndex=versions.length-1;selectVersion();
      }catch{
        info.textContent='On-device AI could not generate a suggestion. Edit the clause manually below or retry on a compatible device. No credits used.';
      }finally{session?.destroy();busy=false}
    }
    assistant.append(primary(add?'Generate Clause':'✦ Generate Suggested Wording',generate));
    const discard=b('Discard suggestion',()=>{result.hidden=true;info.textContent='Suggestion discarded. Your current wording is unchanged.'});
    const use=b('✓ Use This Wording',()=>{
      if(!suggestion.value.trim())return tell('Enter wording first.');
      current.value=suggestion.value;
      accepted=Object.fromEntries(Object.entries(pending).filter(([key])=>keys(current.value).includes(key)));
      info.textContent='Wording selected. Save to apply it to the draft.';result.hidden=true;
      left.scrollIntoView({block:'nearest'});
    },'accept');
    result.append(pair(b('↻ Try Different Wording',generate),use),discard);
    main.append(result);
    root.append(block('bottom pair',b(add?'Cancel':'← Back Without Changes',editor),primary(add?'+ Add to Document':'Save Clause',()=>{
      if(busy)return tell('Wait for generation to finish.');
      if(!result.hidden)return tell('Select Use This Wording or discard the suggestion before saving.');
      const text=current.value.trim();
      if(!text)return tell('Enter clause wording first.');
      if(add){
        if(!title.value.trim())return tell('Enter a clause heading.');
        if(d.sections.length>=50)return tell('Use up to 50 sections.');
        const heading=title.value.trim();
        const body=text.startsWith(heading)?text:heading+' — '+text;
        d.sections.splice(+position.value,0,{text:body,label:heading,original:body,align:'left',bold:false,done:true});
        state.index=+position.value;
      }else{
        s.text=text;s.done=false;
        s.previousValues??={};
        for(const k of Object.keys(accepted)){
          if(!keys(text).includes(k)){delete accepted[k];continue}
          if(!Object.hasOwn(s.previousValues,k))s.previousValues={...s.previousValues,[k]:value(d,k)};
        }
        d.values={...d.values,...accepted};
      }
      changed();editor();
    })));
  }
  function review(){
    const main=shell('review',t.title,null,3);
    const list=sections(),missing=list.filter(item=>!item.done);
    let error=check(d);
    try{layout(d)}catch(e){error=e.message}
    const warning=error||(missing.length?'Finish '+missing.length+' remaining section(s).':'');
    const links=pair(...list.map((item,i)=>b((item.done?'✓ ':'○ ')+item.title,()=>jump(i),item.done?'green':'gold')));
    const consent=n('input');consent.type='checkbox';
    const proceed=primary('Confirm & Proceed →',async()=>{
      if(!consent.checked||warning||proceed.disabled)return;
      proceed.disabled=true;
      try{
        const blob=await exportPdf(layout(d));
        if(!proceed.isConnected||!consent.checked)return;
        pdf=blob;next();
      }catch(e){tell(e.message)}finally{proceed.disabled=!consent.checked}
    });
    proceed.disabled=true;consent.disabled=!!warning;
    consent.onchange=()=>proceed.disabled=!consent.checked;
    main.append(n('b',warning||'✓ All included sections have been completed.',warning?'highlight':'success'),
      pair(block('form',n('h2','Review your document'),links,pair(b('Preview Full Document',preview),b('Document Settings',settings))),block('excerpt',documentText())),
      n('p','Review all terms and mandatory information before execution. Draft completion does not constitute legal verification.','highlight'),
      block('consent',label('I have reviewed the agreement and confirm the draft is ready to proceed.',consent)));
    root.append(block('bottom pair',b('← Back to Editing',editor),proceed));
  }
  const fileName=()=>t.source?.replace(/\.docx?$/i,'')||fill(d.title,d.values).replace(/[^\p{L}\p{N} _-]/gu,'').slice(0,90).trim()||'Document';
  function next(){
    const main=shell('next',t.title+' / Next Step',['‹ Review',review]);
    const cards=block('three');
    for(const [id,tag,title,desc,cta] of [
      ['stamp','E-Stamp','Digital Stamping','Apply e-stamping in accordance with applicable stamp duty and requirements.','Proceed to E-Stamping'],
      ['sign','E-Sign','Digital Signing','Request eligible electronic signing from the required signatories.','Proceed to E-Signing'],
      ['both','E-Stamp + E-Sign','End-to-End Execution','Complete stamping followed by signing in one connected workflow.','E-Stamp & E-Sign']
    ])cards.append(block('tile '+(id==='both'?'preferred':''),n('strong',tag,'gold'),n('h2',title),n('p',desc),
      b(cta+' →',()=>sendPdf(pdf,fileName()+'.pdf',id),id==='both'?'solid':'preferred')));
    main.append(n('b','✓ Your agreement is ready!','success'),n('h2','Choose how you want to proceed'),cards,
      n('p','Test services only · No real payment. Stamping preview supports unsigned INR samples in '+Object.keys(sampleSeries).join(', ')+'. Check eligibility and the simulated quote before payment. Signing uses a sandbox and does not replace applicable stamping requirements.'));
    root.append(block('bottom pair',block('',n('b','Prefer to execute later?'),n('p','Download your prepared, unexecuted document.')),b('↓ Download Document',downloads)));
  }
  function downloads(){
    const main=shell('download','Download Document',['‹ Next Step',next]);
    const name=fileName();
    main.append(n('h2','Download '+fill(d.title,d.values)),
      block('tile pair',block('',n('strong','PDF','gold'),n('h3','PDF Document'),n('p','Ready to print or share.')),b('↓ Download PDF',()=>{trace();download(pdf,name+'.pdf')})),
      block('tile pair',block('',n('strong','DOCX','gold'),n('h3','Editable Word Document'),n('p','Continue editing elsewhere.')),b('↓ Download Word',()=>{try{download(exportWord(d),name+'.docx')}catch(e){tell(e.message)}})),
      n('p','This document has not been e-stamped or e-signed. Complete applicable execution requirements separately or return to NOX LegalDesk.','highlight'),
      b('Save PDF to My Documents',async()=>{if(confirm(privacy+' Save the PDF here?'))try{await saveCopy(pdf,name+'.pdf');tell('Saved on this device.')}catch{tell('Storage unavailable. Download instead.')}}));
    actions(main,pdf,name+'.pdf',false);
    root.append(block('bottom pair',b('← Back to Draft',editor),primary('Explore E-Stamp / E-Sign →',next)));
  }
  return {start:()=>d.id?editor():choice(),update,review,resume:editor,dispose:()=>cleanup()};
}

