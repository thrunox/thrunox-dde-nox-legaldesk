import {issues, number, optionalClauses, payments} from './model.js';

export const prompts = ['Help me create an agreement','What information is missing?','Explain payment terms','Add confidentiality','Review my agreement','How does e-stamping work?'];

const clauseExplanations = {
  confidentiality:'Confidentiality describes what information the parties protect and how it can be used.',
  maintenance:'Maintenance and support states what help is included after delivery and for how long.',
  termination:'Termination explains when a party may end the agreement and any notice or cure period.',
  liability:'Limitation of liability describes how the parties intend to allocate exposure for losses.',
  intellectual:'Intellectual property explains ownership and permitted use of deliverables and pre-existing materials.',
  dispute:'Dispute resolution describes how the parties intend to handle disagreements.',
  governing:'Governing law identifies the law the parties intend the agreement to follow.',
};
const section = (label,target) => ({label,type:'navigate',target});

export function reply(input, {draft, source}) {
  const text = input.toLowerCase();
  const clause = Object.keys(clauseExplanations).find(key=>text.includes(key));
  const add = /add|suggest|insert|include|recommend/.test(text);
  if (/stamp|issu|government/.test(text)) return {
    text:'Finalize the PDF, check fictional eligibility, then review a simulated quote. The payment and issuance scenarios produce a demo summary without collecting money.',
    actions:[section('Go to document review','review')],
  };
  if (clause && /explain|purpose|mean|what/.test(text)) return {text:clauseExplanations[clause]};
  if (!draft) return {text:source==='upload'
    ? 'An uploaded PDF stays on this device. Open Document preview to check the pages, then review the file for the simulated stamping workflow.'
    : 'Choose the Service Agreement template for the guided demo, or select a sample agreement to see a completed draft.',
  };
  const v=draft.values;
  if (add && ['maintenance','confidentiality'].includes(clause)) {
    if (Object.hasOwn(draft.clauses,clause)) return {text:optionalClauses[clause].label+' is already in your draft. You can edit it under Legal clauses.',actions:[section('Open legal clauses','legal')]};
    const {label,text:proposed}=optionalClauses[clause];
    return {text:'Here is illustrative wording you can add to your draft.',actions:[{type:'clause',target:clause,label:'Add '+label,proposed}]};
  }
  if (add && /payment|advance/.test(text)) {
    const proposed = 'The remaining balance is due within 15 days after written acceptance of the agreed deliverables.';
    return {text:'Here is an optional balance-payment condition. Review it before applying.',actions:[{
      type:'field',target:'remaining',label:'Apply payment condition',proposed,previous:v.remaining || '',
    }]};
  }
  if (/payment|advance|cost|contract value|balance|remaining/.test(text)) {
    const amounts=payments(v);
    return {text:v.amount
      ? `At the current contract value of ${number(amounts.total,v.currency)}, a ${v.advance}% advance is ${number(amounts.advance,v.currency)}. The remaining balance is ${number(amounts.balance,v.currency)}.`
      : 'Enter the contract amount, currency, and advance percentage to calculate the balance.',
    actions:[section('Open commercial details','commercial')]};
  }
  if (/missing|complete|review|required|check/.test(text)) {
    const missing=issues(draft);
    return {text:missing.length ? 'Check these details first: '+missing.slice(0,5).map(item=>item.label).join(', ')+(missing.length>5 ? ', and '+(missing.length-5)+' more.' : '.')
      : 'The required fields are filled. Review the PDF and confirm that the parties, amounts, and clauses match your intended agreement.',
    actions:[missing.length ? section('Open first item',missing[0].section) : section('Go to document review','review')]};
  }
  if (/summari[sz]e|summary/.test(text)) return {
    text:`${v.title || 'Service Agreement'} covers ${v.services || 'services to be defined'} between ${v.providerName || 'the provider'} and ${v.clientName || 'the client'}${v.amount ? ' for '+number(payments(v).total,v.currency) : ''}.`,
    actions:[section('Open preview','preview')],
  };
  if (/party|parties|client|provider/.test(text)) return {text:'Record each party’s legal name and business address. Add an authorized representative when applicable.',actions:[section('Open provider details','provider'),section('Open client details','client')]};
  if (/create|agreement|template|help|start/.test(text)) return {text:'The Service Agreement supports the parties, scope, deliverables, commercial terms, legal clauses, and signature placeholders. Start with the basic details.',
    actions:[section('Open basic information','basic')]};
  if (/clause/.test(text)) return {text:'Ask me about confidentiality, payment, maintenance, termination, liability, intellectual property, dispute resolution, or governing law.'};
  return {text:'I can help with the agreement template, party details, clauses, payment amounts, missing fields, or the simulated stamping workflow.'};
}

export function applySuggestion(draft, action) {
  if (!draft) return false;
  if (action.type === 'clause' && Object.hasOwn(optionalClauses,action.target) && !Object.hasOwn(draft.clauses,action.target)) {
    draft.clauses[action.target]=action.proposed;
    return true;
  }
  if (action.type === 'field' && action.target==='remaining' && (draft.values[action.target] || '')===action.previous) {
    draft.values[action.target]=action.proposed;
    return true;
  }
  return false;
}
