// Guidance contains only product copy and DOM targets. Never interpolate user values.
export function visible(selector,root=document){
  return Array.from(root.querySelectorAll(selector)).find(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
}
const v=visible;
const ready=s=>{const el=v(s);return el&&!el.disabled};
const step=(title,tip,target)=>({title,tip,target:typeof target==='string'?v(target):target});
const required=root=>Array.from(root?.querySelectorAll('[required]')||[]).find(el=>el.getClientRects().length&&!el.disabled&&el.validity?.valueMissing);

const result=(...args)=>({...step(...args),final:true});

function popup(dialog){
  const q=s=>v(s,dialog);
  if(dialog.id==='batch'){
    if(q('#batchLink'))return result('Download your PDFs','Save the ZIP and open it to check each document.',q('#batchLink'));
    if(q('#batchStop'))return step('Creating PDFs','Keep this tab open while the files are prepared.',q('#batchStatus'));
    if(q('#batchConsent'))return step('Check every row','Use the arrows to review each copy. Confirm only after checking the entries and shared wording.',q('#batchConsent').checked?q('#makeBatch'):q('#batchRow'));
    return step('Make several copies','Download the Excel sheet, keep the first row and add one person per row. Choose the completed file here.',q('#xlsx')||q('#batchStatus'));
  }
  if(dialog.id==='noxInspectorDialog')return q('#noxPreviewCanvas')?result('Inspect the file','Use the arrows to review pages and check the file information.',q('#noxCanvasToolbar')):step('Inspect a PDF','Choose a PDF to review its pages and file information.',q('#noxSelectFilesBtn'));
  if(dialog.id==='modal'){
    if(q('.sample'))return step('Does this look right?','Look through the sample. Choose Use this template to enter your own details.',q('button.primary'));
    if(q('#dialogBody textarea')){
      const brand=q('input[accept*="image/png"]');
      return brand?step('Set up your letterhead','Enter the company details and choose an optional logo. Save the profile to reuse it here.',q('#dialogBody input')):
        step('Create a reusable template','Enter a title, then type or import your wording. Write [Client name] wherever that answer should appear. Save when ready.',q('#dialogBody input'));
    }
    if(q('.draft'))return step('Choose a saved item','Open an item to continue, or use a copy to keep the original.',q('.draft button'));
    if(q('.choices'))return step('Review your PDF','Check the pages before downloading, editing or choosing an execution preview.',q('.choices'));
  }
  return step('Finish this window','Review the options here. Close or cancel if you are unsure. Open NOX again on the previous screen.',required(dialog)||q('[data-close],#close,button[aria-label*="Close"]'));
}
function templates(){
  if(v('#gallery'))return step('Find your document','Search for a purpose like rent, invoice or leave. Preview a card, then choose Use template. You can also create your own.',v('#query')?.value?v('.cardOpen')||v('#query'):v('#query'));
  const stage=v('#studio')?.dataset.view;
  const missing=required(document.getElementById('panel'));
  if(missing)return step('Fill the next blank','Type the requested detail once. NOX fills matching places in the document. Save a draft to switch on automatic saving.',missing);
  if(stage==='Fill details')return step('Check your details','Look at the preview. Continue to Customize to edit wording, add a clause or use your letterhead.','#navigation button:last-child');
  if(stage==='Edit')return step('Customize your document','Edit the sections or use My clauses. Leave bracketed names in place to reuse answers. Continue to Review when ready.','#navigation button:last-child');
  if(v('#panel .note')&&!v('#panel a[download]')&&v('#navigation button:last-child')?.disabled)return step('Something needs attention','Read the highlighted message. Return to Details for missing answers or Customize to fix the wording.','#panel .note');
  if(stage==='Review')return step('Review before finishing','Check names, dates, amounts and signature spaces. Choose Finish for downloads, PDF editing and execution previews.','#navigation button:last-child');
  if(v('#panel details[open] .choices button')&&!v('#panel .consent'))return step('Continue with this PDF','Pick the tool you need. Keep this tab open so you can return to the original.','#panel details[open] .choices');
  if(v('#panel .consent'))return step('Check your selection','Choose stamp, sign or both. Read the notice and confirm only after checking the PDF. Continue opens a new tab.','#panel details[open] select');
  if(!v('#panel a[download]'))return step('Check the document','Read the current message. If details are missing, return to Details and complete the highlighted fields.','#panel p');
  return result('Your next action','Download your PDF, save a copy, or expand Edit PDF, Review & verify or eStamp & eSign. Keep this tab open while the next tool loads.','#panel a[download],#panel p');
}
const stages={
  Agreement:'Check the document type and state. Follow the form instructions for your agreement.',
  Parties:'Enter each party in the correct order and check the spelling against the document.',
  Stamps:'Review the stamp details and any amounts. This is a simulated workflow.',
  Review:'Check the document, parties and amounts before continuing.',
  Payment:'This is a simulated payment. Review the summary before choosing a simulation option.',
  Result:'Check the sample result. Download the preview if you want a copy.',
  'Choose a sandbox stamp':'Choose a test series and review the stamp details before continuing.',
  'Check stamp inventory':'Check the sandbox inventory or choose the local sample preview.',
  'Ready for eSign':'Review the sample stamped PDF before moving to the signing steps.',
  'Simulate stamp issuance':'Review the details before creating a sample stamp.',
  'Who needs to participate?':'Add each person, their role and test contact. Include at least one signer, then choose Place signatures.',
  'Place signatures':'Select a signer, choose a page and place the signature field. Repeat for each signer, then review.',
  'Review your invitation':'Check recipients and field placement. Local simulation stays here. A sandbox invitation can contact a real recipient.',
  'Review stamp and invitation':'Review the stamp and each test recipient. Confirm only if you intend to send the sandbox invitation.',
  'Track sample invitations':'Review the status for each recipient and select the next sample action.',
  'Local simulation result':'Review the simulation result and save any available summary.'
};
function execution(){
  if(v('#workflow')){
    const card=v('#workflow-card'),title=card?.querySelector('h2')?.textContent.trim();
    const field=card&&required(card);
    const known=Object.hasOwn(stages,title);
    const describe=known&&['Result','Local simulation result'].includes(title)?result:step;
    return describe(known?title:'Execution preview',known?stages[title]:'Read the current status and review the available choices. Check contacts before sending a sandbox request.',field||v('#workflow-card [aria-invalid=true],#workflow-card .error')||v('#workflow-card form button[type=submit],#workflow-card .actions .primary')||card);
  }
  if(v('#entry'))return step('Start with your document','Choose upload if you already have a PDF. Otherwise create an agreement or browse Templates.','[data-start=upload]');
  if(v('#templates'))return step('Choose an agreement','Open a sample to see the wording, then choose the one that fits.','#template-grid');
  if(v('#validation')?.textContent.trim())return step('Check the message','Correct the indicated details before you continue.','#validation');
  if(v('#create-controls')){
    const field=required(v('#create-controls'));
    if(field)return step('Complete the agreement','Fill the highlighted field. Use the agreement assistant for help with clauses.',field);
    if(!ready('#review'))return step('Check required details','Open each section and complete missing answers. Look at the required field count.','#required-progress');
  }
  if(v('#browse-file:disabled')&&v('#upload-status:not(:empty)'))return step('Checking your PDF','Keep this page open while the preview loads.','#upload-status');
  if(v('#editor.ld-loaded')&&v('#ld-stamp:disabled')&&v('#ld-hint'))return step('Check the document','Read the note below the execution options. Make sure the PDF is unsigned and has a name.','#ld-hint');
  if(v('#browse-file')&&!v('#editor.ld-loaded'))return step('Choose your PDF','Select an unsigned PDF or try the sample. Review the preview before continuing.','#browse-file');
  if(ready('#continue-flow')||ready('#mobile-continue')&&v('#ld-execution [aria-pressed=true]'))return step('Review the selected route','Check the preview and your selection. Continue to enter details. Stamping is simulated and sandbox signing may send test invitations.',v('#continue-flow')||v('#mobile-continue'));
  if(ready('#ld-stamp'))return step('What do you need?','Choose eStamp for a stamp preview, eSign for signatures, or both to stamp first. Then continue.','#ld-execution');
  return step('Review your PDF','Check the preview, then open the execution choices. If you need to change the file, go back to Details.',v('#mobile-continue')||v('#review')||v('button[data-pane=details]'));
}

export function next(){
  const dialog=Array.from(document.querySelectorAll('dialog[open]:modal')).at(-1)||v('dialog[open]');
  if(dialog)return popup(dialog);
  const path=location.pathname;
  const err=v('#error:not(:empty),#sp-error:not(:empty),#org-error:not(:empty),#notice:not(:empty),#status.error,#upload-status.error');
  if(err)return step('Check this message','Read the notice before continuing. If a PDF is locked or unsupported, choose a permitted, unlocked copy.',err);
  if(path.includes('/templates/'))return templates();
  if(path.includes('/demo/'))return execution();
  if(path.includes('/e-stamp/')){
    if(v('#auth-gate'))return step('Access saved drafts','Sign in here or create an account. Enter credentials only in the sign-in form.',v('#auth-gate form:not([hidden]) input')||v('#google'));
    if(v('#drafts'))return step('Continue your draft','Open your draft, check the details and save before reviewing the estimate.',v('#drafts')||v('#save'));
    if(v('#estimate-result')?.textContent.trim())return result('Check the estimate','Review the estimate before opening your drafts.','#continue-drafts');
    return ready('#get-estimate')?step('Review the document','Check the preview and request an estimate.','#get-estimate'):step('Start a stamp preview','Choose a document for the estimate or open the eStamp preview.','#document-file');
  }
  if(path.includes('/review/')){
    const hash=v('#hashOptions');
    if(v('#answer'))return hash?result('Check the result','A match means the digests agree. Check the source separately. You can save the report below.','#outcome'):result('Review differences','Use the arrows for page pairs. Red shows the original, green the revision. You can download a report.','#jump');
    if(v('#cancel'))return step('Review in progress','Keep this tab open. Cancel if you chose the wrong files.','#status');
    if(!v('#first.loaded'))return step('Choose the first file',hash?'Choose the file you want to verify.':'Choose the original PDF first.','#first');
    if(v('#second:not(.loaded)'))return step('Choose a reference',hash?'Choose the second file to compare its checksum.':'Select the revised PDF. Check the order before comparing.','#second');
    if(v('#expected')&&!ready('#run'))return step('Add a checksum','Paste a trusted SHA-256 value, import a checksum file or select Generate only.','#expected');
    return step('Run the check',hash?'Check your reference and start verification.':'Choose automatic pairing for inserted pages or compare by page number. Then compare.','#run');
  }
  if(path.includes('/optimize/')){
    if(v('#drop'))return step('Choose your PDF','Use Choose a PDF to pick one unlocked file.','#drop');
    if(v('#result'))return result('Compare and save','Check the result against the original. Download the copy or use Save to My Documents.','#download');
    if(v('#cancel')||v('#status:not(:empty)'))return step('Check the status','Read the result. If there was no saving, keep the original or try another level.','#status');
    if(v('#picture'))return step('Use a logo','Choose a PNG, JPEG or WebP. Adjust size and placement, check the preview, then apply.','#logo');
    return v('#mark')?step('Design the watermark','Enter your text or choose a logo. Adjust opacity and pages, then preview and apply.','#word'):step('Choose compression','Try Balanced first. Smallest scan turns pages into pictures and removes text search. Choose Compress PDF to compare sizes.','#compression');
  }
  if(path.includes('/convert/')){
    if(v('.download'))return result('Download the copy','Save the converted file and check the layout.','.download');
    if(ready('#convert'))return step('Convert the file','Check the order and output format where available, then choose Convert.','#convert');
    return step('Choose your source',v('#help')?.textContent||'Choose a supported file from your device.','.pick');
  }
  if(path.includes('/split-pdf/')){
    if(v('#sp-results'))return result('Save the results','Check the page ranges and download the files or prepare a ZIP.','#sp-output-list');
    if(v('#sp-pick'))return step('Choose a PDF','Select the file you want to divide.','#sp-pick');
    if(v('#sp-review-consent:not(:checked),#sp-overlap-consent:not(:checked)'))return step('Check the warning','Read the limitations and any overlapping ranges. Decide whether to continue.','#sp-review-consent:not(:checked),#sp-overlap-consent:not(:checked)');
    return step('Choose pages','Select a method, enter ranges such as 1-3 and 4-6, then check the output plan before splitting.',ready('#sp-split')?'#sp-split':'#sp-mode');
  }
  if(path.includes('/organize/')){
    if(v('#org-results'))return result('Save the edited PDF','Preview the result and download the copy.','#org-files');
    if(v('#org-pick'))return step('Choose your PDF','Select the PDF you want to organize.','#org-pick');
    if(v('#org-review:not(:checked)'))return step('Read the limitations','Check what may change before deciding to continue.','#org-review');
    return step('Organize pages',v('#org-instructions')?.textContent.trim()||'Use the page controls. Review the order before saving.',ready('#org-save')?'#org-save':'#org-grid');
  }
  if(path.includes('/prepare/')){
    if(v('#download'))return result('Review the prepared PDF','Check page numbers and links. Download the result or return to Templates.','#download');
    if(v('#choose'))return step('Choose your PDF','Choose an unlocked PDF. Use the tabs above to change the task.','#choose');
    if(v('#bundle'))return step('Build your bundle','Add PDFs in order, label the sections, then build and review the combined file.',ready('#make')?'#make':'#more');
    if(v('#markForm'))return step('Add a bookmark','Enter a label and destination page. Add it to the list, then prepare the PDF.','#name');
    if(v('#manual'))return step('Check filing margins','Open the guides and review each page against your filing requirements.','#manual');
    return step('Prepare the pages','Choose a numbering range, check the first and last page, then prepare your PDF.',v('#enabled:not(:checked)')||v('#build'));
  }
  if(v('#noxMobileDownload'))return result('Save the merged PDF','Check the result and download it.','#noxMobileDownload');
  if(v('#noxMobilePick'))return ready('#noxMobileGenerate')?step('Check file order','Move the files into the right order, then choose Generate PDF.','#noxMobileGenerate'):step('Combine PDFs','Add at least two PDF files in the order you want.','#noxMobilePick');
  return step('Hi, I’m NOX.','What would you like to do? I can walk you through it, one step at a time.');
}
