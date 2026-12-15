import {h} from './dom.js';

export function guide(title,reason,tone='local'){
  return h('aside',{class:'output-guide '+tone},h('strong',{},title),h('span',{},reason));
}

const stampNotes=[
  ['Local estimate only','NOX uses sample stamp data. The state, article and amount do not start a Leegality order or add a stamp to the PDF.'],
  ['Party details stay here','NOX uses these details for the sample order. It does not submit the parties, purchaser or payer to a stamp provider.'],
  ['Sample inventory','Value and quantity change the estimate only. NOX has no connected Leegality stamp series for this order.'],
  ['No stamp on the final PDF','This order uses sample inventory. NOX will only generate a summary. It will not charge you, reserve a stamp or merge one into the agreement.'],
  ['Payment simulation','These buttons test payment outcomes locally. No payment service or stamp provider receives this order.'],
  ['Sample output','The summary records the simulated order. The agreement stays unchanged because NOX never requests a stamp.']
];
export function stampGuide(step,combined){
  const [title,reason]=stampNotes[step];
  return guide(title,reason+(combined&&[0,3,5].includes(step)?' The signing step in this combined preview also runs locally.':''));
}

export function reviewGuide(people,settings,boxes,kinds,combined){
  const names=[...new Set(boxes.map(b=>kinds[b.kind]))];
  const items=[
    combined?'All recipients and signing methods stay in this local preview.':'Only one selected signer’s name and email go to Leegality. Its workflow sets the signing method. Other recipients stay local.',
    'Leegality uses its saved signature position. NOX does not send the page numbers, sizes or positions you chose.',
    'Local fields excluded from the PDF — '+names.join(', ')+'.',
    'NOX does not submit the selected expiry'+(settings.message.trim()?', custom message':'')+
      (people.filter(p=>p.role!=='cc').length>1?' or signing order':'')+'.'
  ];
  if(combined)items.push('The stamp is a sample. No stamp series was reserved or attached.');
  return h('aside',{class:'output-guide local'},h('strong',{},combined?'This simulation produces a JSON report only':'What changes if you choose Leegality?'),
    h('ul',{},items.map(text=>h('li',{},text))));
}
