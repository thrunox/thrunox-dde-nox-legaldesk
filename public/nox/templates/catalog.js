import {corporate} from './corporate.js';
import {phaseOne,openInstructions} from './phase-one.js';
import {phaseTwo} from './phase-two.js';
import {phaseThree} from './phase-three.js';
import {phaseFour} from './phase-four.js';
import {phaseFive} from './phase-five.js';
// Bracketed labels become guided fields. Repeated labels share a value.
export const catalog = [];
let group;
function add(id, title, summary, type, body, signing, options = []) {
  const blocks = body.split('|');
  const fields = [...new Set([...body.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]))];
  catalog.push({id, title, group, summary, type, blocks, fields, signing, options});
}
const roles={
  rent:['Owner','Tenant'],nda:['First party','Second party'],mou:['First party','Second party'],
  vendor:['Buyer','Supplier'],services:['Client','Service provider'],employment:['Employer','Employee'],
  loan:['Lender','Borrower'],freelance:['Client','Freelancer'],creator:['Client','Creator'],
  licence:['Licensor','Licensee'],'vehicle-sale':['Seller','Buyer']
};
const contract = (id,title,summary,parties,terms,options=[]) =>
  add(id,title,summary,'Agreement',
    'Effective date: [Effective date]     Place: [Place]|'+parties+'|'+terms,
    roles[id].join('     '),options);
const letter = (id,title,summary,body,author='Sender',recipient='Recipient') =>
  add(id,title,summary,'Letter',
    'Date: [Date]|To\n['+recipient+']\n[Recipient address]|'+body+'|Contact: [Contact details]',
    'Yours sincerely,\n['+author+']');
const record = (id,title,summary,body,sign='Authorised signatory') =>
  add(id,title,summary,'Record','Date: [Date]|'+body,sign);
const statement = (id,title,summary,body) =>
  add(id,title,summary,'Declaration',
    'Place: [Place]     Date: [Date]|I, [Full name], residing at [Address], state the following.|'+body+
    '|I confirm that the information above is true to the best of my knowledge and belief.','[Full name]');
const business='[First party and address] and [Second party and address] agree to the following terms.';
const work='[Client and address] engages [Service provider and address] for the project described below.';

group='Property & rental';
add('rent','Residential Rent Agreement','Rental terms between owner and tenant.','Agreement',
  '[Owner and address] and [Tenant and address] agree as follows.|Property Details — The owner lets [Property address] to the tenant for residential use.|Agreement Period — Effective [Effective date] at [Place], occupancy runs from [Start date] through [End date].|Rent & Payment — The monthly rent is INR [Monthly rent], payable on [Rent payment due date] by [Payment method].|Security Deposit — The deposit is INR [Deposit]. Return and deduction terms: [Deposit conditions].|Maintenance — [Maintenance and utility responsibilities]|Termination & Notice — Either party may terminate this agreement by providing [Notice period (days)] days’ prior written notice to the other party. Handover: [Handover terms]',
  'Owner     Tenant',
  ['The parties will sign an inventory and record meter readings at handover.','The tenant will obtain written permission before subletting.']);
record('rent-receipt','Rent receipt','Record the period, property and rent received.',
  'Receipt no. [Receipt number]|Received from [Tenant] the sum of INR [Amount] for the premises at [Property address].|Rental period: [Rental period]|Payment method and reference: [Payment details]|Received by [Owner]','[Owner]');
record('handover','Property handover record','Document keys, inventory and meter readings.',
  'Property: [Property address]|Handed over by [Outgoing party] to [Incoming party].|Keys and access devices — [Keys returned]|Condition and inventory — [Condition notes]|Meter readings — [Meter readings]|Outstanding items — [Remaining tasks]',
  'Outgoing party                     Incoming party');
letter('vacate','Notice to vacate','Notify an owner of a planned move and request inspection.',
  'I intend to vacate [Property address] on [Move out date] under the rental agreement dated [Agreement date].|Please arrange a joint inspection, confirm the key handover and share a statement of the deposit settlement.','Tenant','Owner');
letter('repair','Repair request','Ask a landlord to arrange repairs.',
  'Please arrange repairs at [Property address]. I reported the following issue on [Report date]: [Problem description].|Access is available [Access hours]. Please confirm when you can visit and when you expect to complete the repairs.','Tenant','Property manager');
statement('owner-noc','Owner no-objection letter','Record consent to use a property for a specific purpose.',
  'I am the owner of [Property address]. I have no objection to [Person or organisation] using the premises for [Permitted purpose].|This consent is limited to [Duration and conditions].');

group='Business';
contract('nda','Mutual non-disclosure agreement','Define confidential information and permitted use.',business,
  'Purpose — [Business purpose]|Confidential information — [Information covered]|Each party will use the information only for the purpose above and share it only with people who need it and are bound by confidentiality obligations.|Exclusions — [Exceptions and required disclosures]|Protection period — [Duration]|Return or destruction of information — [Return terms]',
  ['Neither party receives a licence to the other party’s intellectual property under this agreement.']);
contract('mou','Memorandum of understanding','Outline a collaboration and each party’s commitments.',business,
  'Objective — [Shared objective]|First party responsibilities — [First party tasks]|Second party responsibilities — [Second party tasks]|Resources and expenses — [Budget arrangements]|Review date — [Review date]|Binding provisions and exit arrangements — [Agreed conditions]');
contract('vendor','Vendor supply agreement','Agree on supply, quality checks and delivery.',
  '[Buyer and address] orders goods from [Supplier and address].',
  'Goods and quantities — [Goods and quantities]|Delivery location and timing — [Delivery terms]|Quality checks and returns — [Acceptance conditions]|Price and payment — [Price and payment terms]|Cancellation — [Cancellation terms]');
contract('services','Service agreement','Describe deliverables, fees and service standards.',work,
  'Scope — [Scope of work]|Milestones — [Delivery schedule]|Review and acceptance — [Acceptance process]|Fees and payment — [Fee terms]|Rights in the work — [Ownership terms]|Ending the engagement — [Termination terms]');
record('resolution','Board resolution','Record a decision and the authority to carry it out.',
  'Company: [Company name]|Meeting held at [Venue] on [Meeting date].|Agenda — [Agenda item]|Resolved that [Decision]|[Authorised person] is authorised to [Powers granted].|Recorded by [Name and designation]');
letter('proposal','Business proposal','Present objectives, scope, timeline and price.',
  'We propose [Project name] to achieve [Client objective].|Approach — [Proposed approach]|Deliverables — [Deliverables]|Timeline — [Timeline]|Commercial proposal — [Price and payment terms]|This offer is open until [Expiry date].','Company representative','Client');

group='HR & employment';
letter('offer','Job offer letter','Offer a role with joining and compensation details.',
  'We are pleased to offer you the position of [Role] at [Employer] based in [Location], starting [Joining date].|Compensation — [Pay and benefits]|Working arrangements — [Hours and reporting manager]|Conditions of offer — [Conditions]|Please reply by [Response date] to confirm acceptance.','HR representative','Candidate');
letter('appointment','Appointment letter','Confirm employment, duties and probation.',
  'Your appointment as [Position] at [Company] takes effect on [Start date].|Your responsibilities include [Duties]. You will report to [Manager].|Pay and working hours — [Employment terms]|Probation and notice — [Probation and notice terms]','Authorised employer','Employee');
letter('resignation','Resignation letter','Give notice and propose a final working day.',
  'I resign from my position as [Role] at [Organisation]. My proposed last working day is [Last working date].|My handover plan is as follows: [Handover plan]. Please confirm the exit process and final settlement. Thank you for the opportunity.','Employee','Manager');
record('experience','Experience certificate','Confirm an employee’s role and period of service.',
  'To whom it may concern|This certifies that [Employee] worked at [Employer] as [Designation] from [Start date] to [End date].|Key responsibilities included [Responsibilities].|For verification, contact [Office contact].','[Issuing officer and title]');
letter('leave','Employee leave application','Request time off and arrange work coverage.',
  'I request [Leave type] from [Start date] through [End date] for [Reason].|[Colleague] will cover [Handover tasks]. I expect to return on [Return date].','Employee','Manager');
contract('employment','Employment agreement','Record employment conditions and obligations.',
  '[Employer and address] employs [Employee and address] as [Role].',
  'Workplace and duties — [Location and duties]|Schedule — [Working hours]|Salary and benefits — [Compensation]|Leave and probation — [Leave and probation terms]|Confidentiality — [Information handling terms]|Notice and termination — [Notice terms]');

group='Declarations';
statement('name','Name discrepancy affidavit','Identify two name variants appearing in records.',
  'My name appears as [First name variant] in [First document] and [Second name variant] in [Second document]. Both refer to me.|The reason for the difference is [Explanation]. I make this statement for [Purpose].');
statement('residence','Residence declaration','State a current address and residence period.',
  'I have lived at [Address] since [Start date].|I submit this declaration to [Organisation] for [Purpose]. My supporting document is [Address proof].');
statement('loss','Lost document affidavit','Record where and when a document went missing.',
  'I held [Document description] issued by [Issuing authority]. I discovered the loss on [Loss date] at [Location].|Circumstances — [Account of loss]|Steps taken to recover or report it — [Actions taken]|I request [Requested action].');
statement('income','Income declaration','Declare income sources for a stated period.',
  'For the period [Income period], my income from [Sources of income] totalled INR [Amount].|I provide these details to [Recipient] for [Purpose].');
statement('gap','Education gap declaration','Explain a break between courses or academic years.',
  'I completed [Previous course] at [Institution] in [Completion year].|My studies were interrupted from [Start date] to [End date] due to [Reason]. I submit this statement for admission to [New course].');

group='Personal';
letter('authority','Authorisation letter','Allow someone to complete a defined task.',
  'I authorise [Representative] to [Permitted action] on my behalf from [Start date] to [End date].|This authority is limited to [Scope and restrictions]. Please contact me if confirmation is needed.');
letter('noc','No-objection certificate','Give limited consent for a named activity.',
  'I have no objection to [Person or entity] undertaking [Activity] at [Location].|This consent is subject to [Conditions] and remains valid until [Expiry date].');
letter('correction','Record correction request','Ask an office to correct an entry in its records.',
  'My record [Reference number] lists [Incorrect entry]. Please replace it with [Correct entry].|I enclose [Supporting documents] and request confirmation after the correction.');
letter('complaint','Consumer complaint','Report a product or service issue and seek a remedy.',
  'On [Purchase date] I purchased [Product or service] under reference [Order reference].|The issue is [Problem]. I have already tried [Steps taken].|Please arrange [Requested remedy] by [Response date].','Customer','Customer care team');
letter('collection','Document collection consent','Permit a representative to collect specific documents.',
  'Please release [Documents to collect] to [Collector name] on [Collection date]. The collector will present [Proof of authority].|This permission is for one collection only.');

group='Education';
letter('bonafide','Bona fide certificate request','Ask a school or college to certify enrolment.',
  'I am enrolled in [Course and year] under student reference [Student reference]. Please issue a bona fide certificate for [Purpose] by [Required date].','Student','Principal or registrar');
letter('internship','Internship application','Introduce your skills and request an internship.',
  'I am studying [Course] at [Institution]. I would like to apply for an internship in [Department] from [Start date] to [End date].|My relevant experience includes [Skills and projects]. I would welcome an opportunity to discuss the role.','Applicant','Hiring manager');
letter('scholarship','Scholarship application','Explain achievements and the need for financial support.',
  'I wish to apply for [Scholarship] for my studies in [Course] at [Institution].|Achievements — [Academic and other achievements]|Reason for support — [Funding need]|Enclosures — [Supporting documents]','Student','Scholarship committee');
letter('student-leave','School leave request','Request leave for a child and state the return date.',
  'Please grant leave to [Student], studying in [Class and section], from [Start date] to [End date] due to [Reason].|The student will return on [Return date] and complete the missed assignments.','Parent or guardian','Class teacher');

group='Finance & banking';
contract('loan','Personal loan agreement','Describe a loan and repayment schedule.',
  '[Lender and address] agrees to lend INR [Principal amount] to [Borrower and address].',
  'Disbursement — [Disbursement method and date]|Interest — [Interest rate and calculation or interest-free terms]|Repayment schedule — [Due dates and instalments]|Early payment and missed instalments — [Agreed process]|Security arrangements — [Security details or none]');
record('payment','Payment acknowledgement','Confirm a payment and any outstanding balance.',
  'I, [Payee], acknowledge receipt of INR [Amount] from [Payer] for [Purpose].|Payment method and reference — [Payment reference]|Balance remaining — INR [Balance amount]','[Payee]');
letter('bank','Bank statement request','Request a statement for a specific date range.',
  'Please provide the statement for my account ending in [Last four digits] from [Start date] to [End date].|Please deliver it using [Delivery method].','Account holder','Branch manager');
letter('repayment','Repayment proposal','Propose revised instalments for an existing obligation.',
  'I refer to [Loan reference] with an outstanding amount of INR [Outstanding amount].|Due to [Reason], I propose [Proposed schedule]. Please confirm any revised terms in writing before the new schedule begins.','Borrower','Lender');

group='Freelancers';
contract('freelance','Freelance contract','Agree on milestones, revisions and payment.',work,
  'Project — [Project description]|Deliverables and dates — [Milestones]|Fees — [Fee and payment schedule]|Included revisions — [Revision allowance]|Ownership and portfolio rights — [Intellectual property terms]|Cancellation and outstanding fees — [Cancellation terms]',
  ['Changes to the scope require written agreement on cost and timing before work begins.']);
contract('creator','Creator collaboration agreement','Plan sponsored content, approvals and usage.',work,
  'Campaign — [Campaign name and platforms]|Content and publishing dates — [Posting schedule]|Approvals and disclosures — [Review and disclosure process]|Fee and expenses — [Payment terms]|Usage period and exclusivity — [Usage restrictions]');
contract('licence','Content licence','Specify use of creative work, duration and territory.',
  '[Licensor and address] grants [Licensee and address] permission to use [Work description].',
  'Permitted uses — [Media and purposes]|Territory and term — [Territory and duration]|Credit and modifications — [Conditions]|Licence fee — [Payment schedule]|Termination — [End conditions]');
letter('scope','Project scope proposal','Set deliverables, exclusions and a project budget.',
  'For [Project], I propose [Deliverables].|The scope excludes [Exclusions].|Delivery schedule — [Timeline]|Budget and payment milestones — [Budget]|Client inputs required — [Dependencies]|Please confirm the scope before work starts.','Freelancer','Client');

group='Court & legal';
add('case-index','Court bundle index','List a case, its documents and page ranges.','Court',
  'Before [Court or tribunal]|[Case type and number]     [Year]|[Applicant] versus [Respondent]|Index of documents|[Item numbers, descriptions, dates and page ranges]|Prepared at [Place] on [Date].','[Prepared by]');
add('adjournment','Adjournment application','Draft a request to change a hearing date.','Court',
  'Before [Court or tribunal]|[Case reference]|[Applicant] versus [Respondent]|The matter is listed on [Hearing date]. The applicant requests an adjournment on the following grounds.|[Reasons and supporting facts]|The applicant requests [Specific relief and proposed date].|[Place]     [Date]','[Applicant or representative]');
letter('notice','Payment demand notice','Set out a payment dispute and requested resolution.',
  'I write regarding [Agreement or invoice reference] dated [Agreement date].|The work or goods supplied were [Description]. The amount of INR [Outstanding amount] fell due on [Due date].|Prior communications — [Correspondence history]|Please pay or respond with details of any dispute by [Response date].','Claimant','Other party');
add('case-note','Case brief for counsel','Collect facts and questions before a consultation.','Court',
  'Prepared on [Date] for [Counsel]|Matter — [Case title and reference]|Parties and roles — [Parties]|Chronology — [Events and dates]|Documents available — [Evidence list]|Key dates — [Upcoming dates]|Advice requested — [Questions and objectives]','[Prepared by]');

group='Invoices & orders';
record('invoice','Service invoice','Bill a client for services and state the payment terms.',
  'Invoice no. — [Invoice number]|From: [Supplier and address]|Bill to: [Client and address]|Services and charges — [Itemised services and charges]|Adjustments and applicable taxes — [Adjustments and taxes]|Total payable: INR [Total amount]|Due date: [Due date]|Payment instructions: [Payment instructions]');
record('quote','Quotation','Present item prices and how long the quote is valid.',
  'Reference: [Quotation number]|Prepared by [Supplier] for [Customer].|Items, quantities and rates — [Itemised quote]|Total quoted: INR [Total amount]|Delivery and payment terms — [Terms]|Valid until [Expiry date].');
record('purchase','Purchase order','Order items with quantities, delivery and payment terms.',
  'Order no. — [Order number]|Buyer: [Buyer]|Supplier: [Supplier]|Goods, quantities and rates — [Order items]|Total order value: INR [Total amount]|Deliver to [Delivery address] by [Delivery date].|Payment terms — [Payment terms]','[Buyer representative]');
record('delivery','Delivery acknowledgement','Document the goods delivered and any exceptions.',
  'Delivery reference: [Delivery reference]|Delivered by [Supplier] to [Recipient] at [Delivery location].|Description and quantity — [Items received]|Condition and exceptions — [Condition or exceptions]','[Recipient representative]');

group='Vehicles';
contract('vehicle-sale','Vehicle sale agreement','Record a vehicle sale, price and transfer arrangements.',
  '[Seller and address] agrees to sell to [Buyer and address] the vehicle described below.',
  'Vehicle — [Make, model and registration number]|Condition and disclosures — [Condition and defects]|Price — INR [Sale amount]|Payment and delivery — [Terms and handover date]|Transfer paperwork and expenses — [Agreed responsibilities]');
record('vehicle-delivery','Vehicle handover receipt','Confirm possession, keys, mileage and documents.',
  'Vehicle: [Make and registration number]|[Person handing over] delivers the vehicle to [Person receiving] at [Location and time].|Odometer reading — [Mileage]|Keys and documents — [Items transferred]|Condition at delivery — [Condition notes]','Delivered by                         Received by');

// Preserve legacy draft IDs, saved links and compact forms as alternate editions.
const quickVersions={
  nda:'NOX-T001',mou:'NOX-T036',loss:'NOX-T075',noc:'NOX-T079',
  appointment:'NOX-T052',proposal:'NOX-T169',complaint:'NOX-T025',
  leave:'NOX-T171',employment:'NOX-T053',purchase:'NOX-T163',
  'rent-receipt':'NOX-T166',invoice:'NOX-T184','vehicle-sale':'NOX-T146',
  bank:'NOX-T178','case-index':'NOX-T182',correction:'NOX-T172',
  gap:'NOX-T076-02',income:'NOX-T076-01',internship:'NOX-T174',
  scholarship:'NOX-T175','student-leave':'NOX-T176',
  'owner-noc':'NOX-T079-01','vehicle-delivery':'NOX-T187',
  delivery:'NOX-T186',payment:'NOX-T177',repayment:'NOX-T179',
  scope:'NOX-T004-01',quote:'NOX-T185',repair:'NOX-T168',
  resignation:'NOX-T170',vacate:'NOX-T167',authority:'NOX-T016',
  loan:'NOX-T123'
};
for(const t of catalog)if(quickVersions[t.id]){
  t.quick=true;
  t.summary+=' Quick version. See '+quickVersions[t.id]+' for the Thrunox edition.';
}
for(const t of phaseOne){
  const open=t.group==='General Open Templates';
  const type=t.group==='Declarations'?'Declaration':t.id==='NOX-T044'?'Letter':t.id==='NOX-T045'||t.id==='NOX-T050'?'Record':'Agreement';
  const summary=t.id==='NOX-T000'?'Write your own contract with editable sections and additional provisions.':
    t.options.length?t.blocks[5].split('[')[1].split(']')[0]+'.':open?'Complete the guided prompts and review the terms.':t.blocks[7].split(': ')[1].replace(']','');
  const fields=[...new Set([...t.blocks.join(' ').matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]))];
  if(t.id==='NOX-T000')fields.unshift('Document title');
  catalog.push({...t,fields,type,summary,signing:'',notice:open?openInstructions:t.notice});
}
for(const t of corporate){
  const text=[t.header,...t.blocks].join(' ');
  const fields=[...new Set([...text.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]))];
  catalog.push({...t,group:'Corporate',fields,signing:'',options:[],
    notice:'Use Letterhead & logo for branding. Set your optional header and footer in Customize. Review all wording before execution.'});
}
const phaseTwoLetters=new Set(['NOX-T051','NOX-T052','NOX-T060','NOX-T129','NOX-T154','NOX-T157']);
const phaseTwoRecords=new Set(['NOX-T136','NOX-T137','NOX-T155','NOX-T163','NOX-T165']);
for(const t of phaseTwo){
  const type=phaseTwoLetters.has(t.id)?'Letter':phaseTwoRecords.has(t.id)?'Record':'Agreement';
  const summary=t.options.length?t.blocks[5].split('[')[1].split(']')[0]+'.':t.blocks[7].split(': ')[1].replace(/\]\.?$/,'');
  const fields=[...new Set([...t.blocks.join(' ').matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]))];
  catalog.push({...t,fields,type,summary,signing:''});
}
for(const t of phaseThree){
  const summary=t.summary||(t.options.length?t.blocks[5].split('[')[1].split(']')[0]+'.':t.blocks[7].split(': ')[1].replace(/\]\.?$/,''));
  const fields=[...new Set([...t.blocks.join(' ').matchAll(/\[([^\[\]\n]+)\]/g)].map(m=>m[1]))];
  catalog.push({...t,fields,summary,signing:''});
}
for(const t of phaseFour){
  const summary=t.summary||('Structured '+t.title+' template with guided fields.');
  const fields=[...new Set([...t.blocks.join(' ').matchAll(/\[([^\[\]\n]+)\]/g)].map(m=>m[1]))];
  catalog.push({...t,fields,summary,signing:''});
}
for(const t of phaseFive){
  const summary=t.summary||('Structured '+t.title+' template with guided fields.');
  const fields=[...new Set([...t.blocks.join(' ').matchAll(/\[([^\[\]\n]+)\]/g)].map(m=>m[1]))];
  catalog.push({...t,fields,summary,signing:''});
}
export const categories = [...new Set(catalog.map(t=>t.group))];
export const featured = ['rent','nda','offer','invoice','freelance','experience','resignation','name'];
