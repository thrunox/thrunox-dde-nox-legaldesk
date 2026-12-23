import {visible} from './guide-steps.js';

// Only use product labels and available controls. Never echo document or form values.
const groups={
  Organize:['Want to rearrange your PDF?','Organize pages','Merge, split, rotate or remove pages'],
  Legal:['Getting a document ready to file?','Prepare a document','Number pages, add bookmarks or build an index'],
  Convert:['Want to change a file format?','Convert files','Move between PDF, Word and images'],
  'OCR & Search':['Working with a scanned document?','OCR & searchable PDF','Make scans searchable or extract text'],
  Security:['Want to lock or unlock a PDF?','Protect & unlock','Add or remove a PDF password locally'],
  'Edit & Optimize':['Want to edit your PDF?','Edit & optimize','Compress a PDF or add a watermark'],
  'Review & Verify':['Want to check a file?','Review & verify','Compare versions or check a file hash']
};
const usable=el=>el&&!el.disabled&&el.getAttribute('aria-disabled')!=='true';
function contextToolkit(){
  const buckets=[];
  for(const section of document.querySelectorAll('[data-nox-group]')){
    const cards=[];
    for(const a of section.querySelectorAll('a.noxm-tool')){
      if(!a.getClientRects().length||!usable(a)||getComputedStyle(a).visibility==='hidden')continue;
      const label=a.querySelector('span')?.textContent.trim();
      if(label)cards.push({label,detail:a.querySelector('small')?.textContent.trim(),url:a.getAttribute('href')==='#tool-merge'?'/nox/#tool-merge':a.getAttribute('href')});
    }
    if(!cards.length)continue;
    const name=section.dataset.noxGroup;
    const [question,label,detail]=groups[name]||['Need help choosing a tool?',name,'See available tools'];
    buckets.push({label,detail,question,cards});
  }
  const count=buckets.reduce((n,b)=>n+b.cards.length,0);
  const filtered=!!visible('#noxMobileReset');
  if(!count)return {question:'Can’t find the tool you need?',tip:'There are no available tools in this view. Clear the filters or try another search.',choices:[]};
  const question=count===1?'Want help with '+buckets[0].cards[0].label+'?':
    buckets.length===1?buckets[0].question:filtered?'Which of these tools fits your task?':'Hey, want to edit a PDF?';
  const choices=buckets.length===1||count<=5?buckets.flatMap(b=>b.cards):buckets;
  return {question,tip:filtered?'Here’s what you can use with these filters.':'Choose what you want to do. I’ll walk you through it.',choices};
}

const questions={
  'Choose the first file':'Want to compare two PDFs?',
  'Choose a reference':'Ready to add the other file?',
  'Run the check':'Ready to check your files?',
  'Add a checksum':'Have a checksum to compare?',
  'Review differences':'Want to see what changed?',
  'Check the result':'Want to check the result together?',
  'Choose compression':'How small do you need your PDF?',
  'Design the watermark':'What should your watermark say?',
  'Use a logo':'Want to use your logo?',
  'Compare and save':'Ready to save your new copy?',
  'Combine PDFs':'Want to join PDFs into one file?',
  'Check file order':'Are your files in the right order?',
  'Choose pages':'Which pages do you want to split?',
  'Convert the file':'Ready to convert your file?',
  'Download the copy':'Ready to check your converted file?',
  'Fill the next blank':'Shall we fill this in together?',
  'Check your details':'Ready to customize your document?',
  'Customize your document':'Want to fine-tune the wording?',
  'Review before finishing':'Ready for one last check?',
  'Your next action':'What would you like to do with your PDF?',
  'Make several copies':'Creating a PDF for each person?',
  'Start with your document':'Have a PDF or starting fresh?',
  'Review the selected route':'Ready to review your selection?',
  'What do you need?':'Would you like to stamp, sign or both?',
  'Check the estimate':'Want to review your estimate?',
  'Start a stamp preview':'Need a stamp estimate?',
  'Access saved drafts':'Looking for your saved drafts?',
  'Check this message':'Something in the way?',
  'Check the message':'Need help with this notice?'
};

export function pageGuide(step){
  const path=location.pathname;
  const choices=[];
  const add=(selector,label,symbol='aim',detail='')=>{
    const target=visible(selector);
    if(usable(target))choices.push({label,symbol,detail,target});
  };
  const card=(question,tip)=>({question,tip,choices,local:true});
  const dialog=visible('dialog[open]');
  if(!dialog&&!step.target&&!step.final){
    if(visible('[data-nox-screen="toolkit"]')){
      const kit=contextToolkit();
      if(visible('#noxMobileReset'))add('#noxMobileReset','Show me how to clear filters');
      return {...kit,local:true,choices:[...kit.choices,...choices]};
    }
    if(visible('[data-nox-screen="manage"]')){
      add('.ld-action[href="/nox/templates/#drafts"]','Find my template drafts','folder','Saved in this browser');
      add('.ld-action[href="/e-stamp/drafts/"]','Find my stamp drafts','folder','Sign in to your account');
      return card('Picking up where you left off?','Choose what you saved and I’ll show you where to find it.');
    }
    if(visible('[data-nox-screen="home"]')||visible('#noxDesktopHero')){
      const hero=document.getElementById('noxDesktopHero')?.dataset?.heroMode;
      if(hero==='explore'||location.hash==='#services')return {question:'Hey, which service would you like to try?',tip:'Choose a service to open it in one tap.'};
      if(hero==='workflow'||location.hash==='#execute')return {...card('Thinking of stamping or signing?','Choose a preview or a sandbox signing workflow.'),execution:true};
      return {question:'Hey, what are you working on today?',tip:'Start with a template or bring your own PDF.'};
    }
  }
  if(!dialog&&step.title==='Find your document'){
    const found=visible('#cards .cardOpen');
    const filtered=!!visible('#query')?.value||!!visible('#category')?.value||!!visible('#tabs button[aria-pressed=true]:not(:first-child)');
    if(filtered&&found)add('#cards .cardOpen','Preview the first match','template');
    add('#category','Browse by category','template');
    add('#query',filtered?'Change my search':'Find a template','aim','Search by purpose, like rent or a job offer');
    add('#createTemplate','Create my own template','pdf');
    add('#myDrafts','Open My Documents','folder');
    add('#brandProfile','Set up company branding','template');
    return card(!found?'Can’t find a match?':filtered?'Want to preview a template?':'Hey, looking for the right template?',
      !found?'Try another category or create your own.':filtered?'Preview the wording before filling in your details.':'Browse by category, search for a purpose or create your own.');
  }
  if(!dialog&&step.title==='Start with your document'){
    add('[data-start=upload]','Use my PDF','pdf');
    add('[data-start=create]','Start with an agreement','template');
    return card(questions[step.title],step.tip);
  }
  let question=questions[step.title];
  const params=new URLSearchParams(location.search);
  if(!dialog&&['Choose your PDF','Choose a PDF','Choose your source'].includes(step.title)){
    if(path.includes('/optimize/'))question=visible('#watermark[aria-pressed=true]')?'Want to add a watermark?':'Want to shrink your PDF?';
    if(path.includes('/split-pdf/'))question='Want to split a PDF into smaller files?';
    if(path.includes('/demo/')){
      question='Have a PDF ready to stamp or sign?';
      add('#sample-file','Try a sample first','template');
    }
    if(path.includes('/convert/'))question=({
      'image-to-pdf':'Want to turn photos into a PDF?','pdf-to-image':'Need images of your PDF pages?',
      'doc-to-pdf':'Want to turn Word into PDF?','pdf-to-doc':'Need a Word copy of your PDF?'
    })[params.get('tool')];
    if(path.includes('/organize/'))question=({rotate:'Need to turn a page around?',delete:'Want to remove pages?',extract:'Want to save just a few pages?',rearrange:'Want to change the page order?'})[params.get('mode')];
    if(path.includes('/prepare/'))question=({pagination:'Need page numbers?',bookmarks:'Want to bookmark important pages?',index:'Want to create an index?',annexures:'Putting together a bundle?',court:'Want to check your filing layout?',rebuild:'Need to update an index?'})[params.get('tool')];
  }
  if(!dialog&&path.includes('/review/')&&step.title==='Choose the first file'&&visible('#hashOptions'))question='Want to verify a file’s checksum?';
  if(!dialog&&step.title==='Compare and save'){
    add('#save','Save to My Documents','folder');
    add('#sign','Explore stamp & sign','sign');
  }
  if(!dialog&&step.title==='What do you need?'){
    add('#ld-stamp','Preview a stamp','template');
    add('#ld-sign','Try sandbox signing','sign');
    add('#ld-both','Stamp then sign','sign');
  }
  if(!dialog&&step.title==='Choose compression'){
    add('#compression input[value="lossless"]','Keep original quality','pdf','Leave image quality unchanged');
    add('#compression input[value="balanced"]','Balance size and quality','pdf','Reduce large images and keep text selectable');
    add('#compression input[value="small"]','Make a smaller scan','pdf','Turns pages into images and removes searchable text and links');
    add('#run','Show the compression button');
  }
  if(!dialog&&['Design the watermark','Use a logo'].includes(step.title)){
    add('#kind','Choose text or a logo','pdf');
    add('#position','Position the watermark');
    add('#range','Choose which pages to mark');
    add('#run','Show the apply button');
  }
  if(!dialog&&step.title==='Convert the file')add('#options select','Choose an output format','pdf');
  if(!dialog&&step.title==='Review differences')add('#filter','Show changed pages only');
  if(!dialog&&['Add a checksum','Choose a reference','Run the check'].includes(step.title)){
    add('#method','Choose a verification method');
    add('#pair','Choose how pages are matched');
    add('#swap','Find the swap button');
  }
  return {question:question||step.title,tip:step.tip,choices};
}
