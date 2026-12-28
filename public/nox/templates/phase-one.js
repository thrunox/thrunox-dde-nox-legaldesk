// Thrunox Phase 1A • 21 December 2026. Source filenames and internal serials are independent.
// Shared paragraphs are stored once. Each document gets its own editable sections.
export const openInstructions = 'Reviewer instructions — remove before execution\nComplete all placeholders; select compatible alternatives; verify applicable state stamp duty, electronic execution eligibility and any mandatory formalities. Obtain legal approval before use.';
const openForms = [
  {
    "id": "NOX-T000",
    "source": "NOX-T00_Open Template- Make Any Contract.docx",
    "title": "Open Template – Make Any Contract",
    "group": "General Open Templates",
    "blocks": [
      "[Effective date]",
      "[Party details and capacities]",
      "[Recitals or purpose — optional]",
      "[Start writing here. Insert clauses from the approved library or AI suggestions.]",
      "[Optional schedules and annexures]",
      "[Signature blocks — configure parties, authority, witnesses if required]"
    ],
    "options": [],
    "hints": {},
    "notice": ""
  },
  {
    "id": "NOX-T001",
    "source": "NOX-T001_Mutual_Non_Disclosure_Agreement.docx",
    "title": "Mutual Non-Disclosure Agreement",
    "group": "General Open Templates",
    "blocks": [
      "Effective date: [date]",
      "Between [Party A legal name, constitution, registered address] and [Party B legal name, constitution, registered address] (each a Party). Each may act as Discloser or Recipient.",
      "1. Purpose. The Parties may exchange information solely to evaluate or perform [defined project]. Neither Party is obliged to proceed with any transaction.",
      "2. Confidential information. Information disclosed in writing, orally, electronically or by inspection that is identified as confidential or reasonably understood to be confidential, including technical designs, source code, commercial terms, customer data and derived analyses, is protected. Oral disclosures may be confirmed in writing within [Oral disclosure confirmation days]; failure to confirm does not remove protection for obviously confidential information.",
      "3. Exclusions. Information is excluded to the extent the Recipient demonstrates it was lawfully known without restriction, independently developed without use of the disclosure, lawfully received without duty of confidence, or publicly available without breach.",
      "4. Use and access. The Recipient shall use information only for the Purpose, restrict access to representatives with a need to know and enforce confidentiality duties at least as protective as these terms. The Recipient is responsible for its representatives' breaches to the extent permitted by law.",
      "5. Security. Apply reasonable technical and organisational safeguards appropriate to the information, including access controls and secure storage. Notify the Discloser without undue delay of unauthorised access and cooperate in containment.",
      "6. Compelled disclosure. Where disclosure is legally required, give advance notice where lawful, cooperate with protective measures and disclose only what is required.",
      "7. Ownership. All rights remain with the Discloser or its licensors. No licence, assignment or right to commercialise is implied. Information is supplied without warranty of accuracy except as expressly agreed.",
      "8. Return and destruction. On request or termination, return or securely delete information and certify completion on request, except legally required retention and inaccessible routine backups subject to continuing confidentiality.",
      "9. Duration. This agreement lasts [term]. Confidentiality survives for [Confidentiality period] after termination; trade secrets remain protected while legally qualifying as such. Termination does not affect accrued claims.",
      "10. Personal data. No personal data shall be exchanged unless lawful and necessary. Where processing is undertaken on behalf of another Party, execute appropriate data-processing terms before transfer.",
      "11. Remedies. A Party may seek lawful injunctive relief and damages. [Optional: negotiated liability cap and express exceptions; review enforceability.]",
      "12. Publicity. Neither Party may use the other's name or logo publicly without written consent.",
      "13. Notices. Deliver notices to [addresses and emails] by [agreed methods], effective on [receipt rule].",
      "14. Governing law and disputes. Indian law applies. Parties shall attempt resolution for [Dispute resolution days]. [Dispute resolution terms]",
      "15. General. No assignment without consent except [agreed exception]. Amendments must be agreed in writing. Invalid provisions are severable to the extent lawful. No delay constitutes waiver. This agreement supersedes prior confidentiality arrangements for the Purpose except [exceptions].",
      "16. Execution. Counterparts and electronic signatures may be used only where legally permitted. Allocate applicable stamp duty to [party].",
      "Party A: [Party A signature details]",
      "Party B: [Party B signature details]"
    ],
    "options": [],
    "hints": {
      "Oral disclosure confirmation days": "days",
      "Confidentiality period": "period",
      "Dispute resolution days": "days",
      "Dispute resolution terms": "Choose either competent courts at city with jurisdiction, or arbitration under the Arbitration and Conciliation Act, 1996, seat, language and appointment mechanism; preserve interim relief.",
      "Party A signature details": "name, designation, signature, date",
      "Party B signature details": "name, designation, signature, date"
    },
    "notice": ""
  },
  {
    "id": "NOX-T002",
    "source": "NOX-T002_Unilateral_Non_Disclosure_Agreement.docx",
    "title": "Unilateral Non-Disclosure Agreement",
    "group": "General Open Templates",
    "blocks": [
      "[Date]; [Discloser name, constitution, address]; [Recipient name, constitution, address].",
      "1. Purpose. Discloser may provide information solely for [purpose]. Recipient shall not use it for any other purpose or for competitive exploitation.",
      "2. Protected information. Non-public technical, commercial, financial, operational and personal information disclosed in any medium, including copies and analyses, reasonably understood to be confidential, is protected.",
      "3. Exclusions. Recipient may establish by records that information was previously lawfully known, independently developed, publicly available without breach, or received lawfully without confidentiality obligations.",
      "4. Disclosure restrictions. Recipient shall limit access to authorised personnel and advisers who need the information and are bound by appropriate confidentiality duties; Recipient remains responsible for their compliance.",
      "5. Safeguards. Recipient shall maintain reasonable security, prevent unauthorised copying and notify Discloser promptly of suspected or actual compromise.",
      "6. Mandatory disclosure. Recipient shall notify Discloser where lawful and limit disclosure to what law requires.",
      "7. Ownership and no licence. Disclosure transfers no intellectual property rights and creates no commitment to transact. No warranty is given except as expressly stated.",
      "8. Return. On request, Recipient shall return or destroy protected material, subject to mandatory retention and protected backups, and certify compliance if requested.",
      "9. Term. Agreement continues for [term]; confidentiality survives [Confidentiality period], with trade secrets protected while legally qualifying.",
      "10. Data protection. Recipient shall not process personal data beyond lawful authorised purposes; additional processing terms shall be agreed if necessary.",
      "11. Remedies. Discloser may seek available injunctive relief and damages. [Optional negotiated liability allocation.]",
      "12. Notices. [Addresses, delivery methods and receipt rule.]",
      "13. Disputes. Indian law; [choose competent courts or specify arbitration seat, language, appointment and interim relief].",
      "14. General. Written amendments only; no waiver by delay; severability; assignment only with written consent; entire agreement for this Purpose.",
      "15. Execution. [Stamp duty allocation and permitted signing method.]",
      "Discloser: [Discloser signature details]",
      "Recipient: [Recipient signature details]"
    ],
    "options": [],
    "hints": {
      "Confidentiality period": "period",
      "Discloser signature details": "signature, name, designation, date",
      "Recipient signature details": "signature, name, designation, date"
    },
    "notice": ""
  },
  {
    "id": "NOX-T003",
    "source": "NOX-T003_Master_Services_Agreement.docx",
    "title": "Master Services Agreement",
    "group": "General Open Templates",
    "blocks": [
      "[Effective date]; [Customer legal details]; [Provider legal details].",
      "1. Scope. Provider shall perform services described in mutually signed Statements of Work (SOWs). No minimum purchase commitment arises unless expressly agreed.",
      "2. Precedence. This agreement prevails unless an SOW expressly identifies a provision it overrides; data protection terms prevail for processing matters.",
      "3. Performance. Provider shall use appropriately qualified personnel, reasonable skill and care, and meet agreed milestones and service levels. Customer shall provide dependencies listed in the SOW.",
      "4. Acceptance. Customer shall test deliverables against agreed criteria within [Acceptance days] and notify specific defects. Provider shall remedy and resubmit within [Remedy days]. [Choose express or deemed acceptance rule, with latent defect protection.]",
      "5. Change control. Neither Party shall change scope, fees or schedule without an approved written change order describing impacts.",
      "6. Fees. Customer shall pay [rates/milestones] against valid invoices within [Invoice payment days]. GST, withholding, reimbursable expenses and disputed invoice handling shall follow [schedule] and applicable law.",
      "7. Personnel and subcontracting. Provider remains responsible for approved subcontractors and personnel. Access shall be revoked promptly on departure.",
      "8. Confidentiality. Each Party shall protect non-public information, use it solely for performance and restrict disclosure to authorised recipients; standard lawful disclosure and public-information exclusions apply. Obligations survive [Confidentiality period].",
      "9. Intellectual property. Each Party retains pre-existing IP. [Ownership or licence terms] Provider shall identify third-party components and licence restrictions before delivery.",
      "10. Data and security. Process personal data only on lawful documented instructions where applicable; agree security controls, incident notice, retention, deletion and subprocessors in a data schedule.",
      "11. Warranties. Each Party warrants authority to contract. Provider warrants conformity to agreed specifications for [Warranty period] and shall correct defects. No exclusion limits non-excludable statutory rights.",
      "12. Indemnity. [Covered claims and procedure]",
      "13. Liability. [Liability cap and exceptions]",
      "14. Term and termination. Term [Contract term]; renewal [Renewal rule]. Either Party may terminate for material breach not cured within [Breach cure days], or other lawful grounds specified. [Optional convenience termination with notice and charges.]",
      "15. Exit. Provider shall deliver paid-for work, return data, revoke access and provide agreed transition assistance. Accrued payments and surviving clauses remain effective.",
      "16. Force majeure. Affected Party shall notify, mitigate and resume performance; either may terminate after [Disruption days] of continuing material disruption. Accrued payment obligations remain due.",
      "17. Compliance. Parties shall comply with applicable law, anti-bribery requirements and agreed policies. No employment, agency or partnership is created.",
      "18. Notices and disputes. [Notice details]; Indian law; [competent courts or complete arbitration mechanism].",
      "19. General. Assignment [Assignment rule]; written amendments; severability; waiver; entire agreement; counterparts where permitted.",
      "20. Execution. [Stamp duty allocation, authorised signatories and execution route.]",
      "Schedules: SOW; pricing; SLA; security and data processing; acceptance criteria; exit plan.",
      "Customer: [Customer signature block]",
      "Provider: [Provider signature block]"
    ],
    "options": [],
    "hints": {
      "Acceptance days": "days",
      "Remedy days": "days",
      "Invoice payment days": "days",
      "Confidentiality period": "period",
      "Ownership or licence terms": "Choose assignment of bespoke deliverables on payment or defined licence; specify territory, duration, rights and consideration.",
      "Warranty period": "period",
      "Covered claims and procedure": "Specify covered third-party IP, injury, data or other claims, notice, defence control, settlement consent and exclusions.",
      "Liability cap and exceptions": "Specify aggregate cap, excluded loss categories and negotiated exceptions for fraud, wilful misconduct, confidentiality, IP and other risks; review under applicable law.",
      "Contract term": "period",
      "Renewal rule": "rule",
      "Breach cure days": "days",
      "Disruption days": "days",
      "Assignment rule": "rule",
      "Customer signature block": "signature block",
      "Provider signature block": "signature block"
    },
    "notice": ""
  },
  {
    "id": "NOX-T004",
    "source": "NOX-T004_Statement_of_Work.docx",
    "title": "Statement of Work",
    "group": "General Open Templates",
    "blocks": [
      "SOW [ID] under Master Services Agreement (MSA) [ID/date]; Customer [Customer name]; Provider [Provider name]; start [date].",
      "1. Objective. Deliver [business outcome] for [project].",
      "2. Scope. Provider shall perform [activities] and deliver [deliverables, formats and quantities]. Exclusions: [out-of-scope work].",
      "3. Milestones. [Milestone, owner, due date, dependency, deliverable, acceptance criterion].",
      "4. Responsibilities. Customer shall provide [access, data, approvals] by [dates]. Provider shall provide [resources, tools, reports]. Delays shall be notified and addressed through change control.",
      "5. Acceptance. Customer shall assess against [objective tests] within [Dispute resolution days], give specific rejection reasons and permit correction and retesting. Acceptance shall follow the Master Services Agreement (MSA).",
      "6. Commercial terms. [Fixed fee or time-and-materials rates, currency, tax, expenses, invoice milestones, payment terms]. No additional work without approved change order.",
      "7. Governance. [Project leads, reporting cadence, escalation contacts, meeting schedule].",
      "8. Security and IP. Apply Master Services Agreement (MSA) terms and [project-specific data, access, licensing and deliverable ownership requirements].",
      "9. Support. [Warranty period, response times, handover documentation, training and support exclusions].",
      "10. Changes and termination. Apply Master Services Agreement (MSA) change and termination provisions; specify [transition deliverables and charges].",
      "11. Precedence. Master Services Agreement (MSA) governs except expressly agreed overrides: [clause number and replacement wording].",
      "12. Execution. Confirm signing authority and applicable stamp duty before execution.",
      "Customer: [Customer signature block]",
      "Provider: [Provider signature block]"
    ],
    "options": [],
    "hints": {
      "Customer name": "name",
      "Provider name": "name",
      "Dispute resolution days": "days",
      "Customer signature block": "signature block",
      "Provider signature block": "signature block"
    },
    "notice": ""
  },
  {
    "id": "NOX-T005",
    "source": "NOX-T005_Contract_Amendment_Agreement.docx",
    "title": "Contract Amendment Agreement",
    "group": "General Open Templates",
    "blocks": [
      "[Amendment date]; between [original parties and any authorised successors].",
      "1. Background. Parties entered into [original agreement title, date, ID] and amendments [list]. They agree to modify it as follows.",
      "2. Effective date. This amendment takes effect on [Effective date], subject to [conditions].",
      "3. Replacement provisions. Clause [number/title] is deleted and replaced in full with: [exact replacement text].",
      "4. Additional provisions. Insert after clause [Insert after clause number]: [exact new text]. Delete clause [Clause number to delete] only if expressly specified. Update affected cross-references in Schedule A.",
      "5. Commercial and operational effects. [Revised fees, tax, milestones, deliverables, dependencies and transition arrangements]. Accrued amounts and obligations remain unaffected except as expressly stated.",
      "6. Prior claims. No release or waiver of accrued claims is implied. [Optional express settlement of specified claims, if intended.]",
      "7. Continuing effect. All unmodified terms remain in force. This amendment prevails only to the extent of conflict concerning its subject matter.",
      "8. Authority and consents. Each Party confirms authority and shall obtain required third-party or regulatory consents before effectiveness.",
      "9. Disputes. The original agreement's governing law and dispute provisions apply unless expressly amended.",
      "10. Execution. [Stamp duty allocation, permitted signing route, counterparts].",
      "Schedule A: consolidated changes and affected references.",
      "Party A: [Party A signature block]",
      "Party B: [Party B signature block]"
    ],
    "options": [],
    "hints": {
      "Insert after clause number": "number",
      "Clause number to delete": "number",
      "Party A signature block": "signature block",
      "Party B signature block": "signature block"
    },
    "notice": ""
  },
  {
    "id": "NOX-T006",
    "source": "NOX-T006_Contract_Renewal_Agreement.docx",
    "title": "Contract Renewal Agreement",
    "group": "General Open Templates",
    "blocks": [
      "[Renewal date]; [Party A]; [Party B].",
      "1. Existing agreement. This renewal relates to [title, ID, date, amendments and existing expiry date].",
      "2. Renewal term. The agreement is renewed from [start] to [end]. [Specify whether any gap is covered and on what terms.]",
      "3. Scope. Existing scope continues except [specified changes and updated schedule].",
      "4. Fees. From [fee start date], fees shall be [amount/rate], with [tax, escalation, billing and payment rules]. Existing unpaid amounts remain payable.",
      "5. Service levels. [Confirm or replace service levels, milestones and reporting obligations].",
      "6. Security and compliance. Parties shall confirm current licences, insurance, security obligations, data- processing arrangements and authorisations required for the renewal.",
      "7. Renewal and exit. Further renewal requires [written agreement or defined automatic renewal and notice period]. Termination and transition provisions of the original agreement continue except [changes].",
      "8. Continuing terms. Except as expressly modified, all original terms remain in force. No accrued rights or claims are waived.",
      "9. Precedence and disputes. This renewal controls conflicts concerning the renewal; original dispute and governing law clauses otherwise apply.",
      "10. Execution. [Applicable stamp duty, signatory authority and permitted execution method].",
      "Party A: [Party A signature block]",
      "Party B: [Party B signature block]"
    ],
    "options": [],
    "hints": {
      "Party A signature block": "signature block",
      "Party B signature block": "signature block"
    },
    "notice": ""
  }
];
const agreements = [
  {
    "id": "NOX-T035",
    "source": "NOX-T035_Service_Level_Agreement.docx",
    "title": "Service Level Agreement",
    "group": "Commercial",
    "parts": [
      "This Service Level Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define service availability, measurement window and exclusions]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Set response and resolution targets by severity]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify service credits, reporting and chronic failure remedies]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T036",
    "source": "NOX-T036_Memorandum_of_Understanding.docx",
    "title": "Memorandum of Understanding",
    "group": "Commercial",
    "parts": [
      "This Memorandum of Understanding is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Describe shared objectives and contributions]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify binding clauses separately from non-binding intentions]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [State no obligation to conclude definitive agreement]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T037",
    "source": "NOX-T037_Business_Collaboration_Agreement.docx",
    "title": "Business Collaboration Agreement",
    "group": "Commercial",
    "parts": [
      "This Business Collaboration Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Allocate workstreams, costs and customer ownership]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define joint marketing approvals and revenue allocation]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Exclude authority to bind the other party]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T038",
    "source": "NOX-T038_Consultancy_Agreement.docx",
    "title": "Consultancy Agreement",
    "group": "Commercial",
    "parts": [
      "This Consultancy Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define advisory deliverables and time commitment]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify fees, expenses and acceptance]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Preserve independent status and conflict disclosure]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T039",
    "source": "NOX-T039_Professional_Services_Agreement.docx",
    "title": "Professional Services Agreement",
    "group": "Commercial",
    "parts": [
      "This Professional Services Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define professional scope, standard of care and exclusions]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify deliverables, fees and client cooperation]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require professional licences where applicable]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T040",
    "source": "NOX-T040_Outsourcing_Agreement.docx",
    "title": "Outsourcing Agreement",
    "group": "Commercial",
    "parts": [
      "This Outsourcing Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define transferred processes, volumes and service levels]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require continuity, audit and transition assistance]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Control subcontracting and data access]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T041",
    "source": "NOX-T041_Agency_Agreement.docx",
    "title": "Agency Agreement",
    "group": "Commercial",
    "parts": [
      "This Agency Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define territory, authority and prohibited commitments]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify commission triggers, reversals and reporting]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require return of credentials and customer records on exit]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T042",
    "source": "NOX-T042_Business_Referral_Agreement.docx",
    "title": "Business Referral Agreement",
    "group": "Commercial",
    "parts": [
      "This Business Referral Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define qualifying lead and attribution window]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify commission on realised revenue and exclusions]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Prohibit unauthorised representations and unlawful inducements]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T043",
    "source": "NOX-T043_Contract_Addendum.docx",
    "title": "Contract Addendum",
    "group": "Contract Life Cycle Management (CLM)",
    "parts": [
      "This Contract Addendum is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify original agreement and supplemental terms]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify effective date and precedence for conflicts]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Preserve unmodified provisions]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T046",
    "source": "NOX-T046_Mutual_Termination_Agreement.docx",
    "title": "Mutual Termination Agreement",
    "group": "Contract Life Cycle Management (CLM)",
    "parts": [
      "This Mutual Termination Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Agree termination date and outstanding obligations]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify settlement, release scope and exceptions]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Preserve confidentiality and accrued rights as agreed]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T047",
    "source": "NOX-T047_Contract_Change_Order.docx",
    "title": "Contract Change Order",
    "group": "Contract Life Cycle Management (CLM)",
    "parts": [
      "This Contract Change Order is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify baseline scope and requested change]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Quantify price, schedule and resource impact]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require authorised approval before implementation]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T048",
    "source": "NOX-T048_Contract_Novation_Agreement.docx",
    "title": "Contract Novation Agreement",
    "group": "Contract Life Cycle Management (CLM)",
    "parts": [
      "This Contract Novation Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify outgoing, incoming and continuing parties]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify assumption and release of obligations from effective date]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Obtain all parties consent and address accrued liabilities]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T049",
    "source": "NOX-T049_Contract_Assignment_Agreement.docx",
    "title": "Contract Assignment Agreement",
    "group": "Contract Life Cycle Management (CLM)",
    "parts": [
      "This Contract Assignment Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify rights assigned and excluded obligations]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Obtain required consents and notify counterparty]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify consideration and effective date]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  }
].map(({parts,...form})=>{
  const blocks=[
  null,
  "The Parties wish to record their agreement concerning [specific transaction or relationship] and agree as follows.",
  "1. Purpose and scope",
  "The Parties shall perform only the obligations expressly set out in this Agreement and its approved schedules. The scope, exclusions, responsible persons and effective date shall be as specified in Schedule A.",
  "2. Transaction-specific provision",
  null,
  "3. Transaction-specific provision",
  null,
  "4. Transaction-specific provision",
  null,
  "5. Term and performance",
  "This Agreement takes effect on [effective date] and continues until [expiry or completion event], unless terminated in accordance with its terms. Each Party shall perform its allocated obligations with reasonable care and comply with applicable law.",
  "6. Authority",
  "Each party represents that it has capacity and authority to enter into and perform this instrument. Each signatory shall provide evidence of authority on reasonable request.",
  "7. Confidentiality",
  "Each party shall use non-public information received under this arrangement only for its stated purpose, restrict access to persons who need it, and protect it with reasonable safeguards. This does not prevent disclosures required by law.",
  "8. Records and cooperation",
  "Each party shall maintain accurate records of its performance and provide information reasonably necessary to verify compliance, subject to lawful confidentiality and privacy restrictions.",
  "9. Changes",
  "No change to the agreed obligations shall take effect unless recorded in writing and approved by the persons authorised to agree that change.",
  "10. Notices",
  "Notices shall be sent to [postal and email addresses] by [agreed method]. Receipt shall be determined by [receipt rule], subject to mandatory legal requirements.",
  "11. Disputes",
  "The parties shall attempt good-faith resolution within [Dispute resolution days] of written notice. Indian law governs. Select competent courts at [place with jurisdiction] OR a separately agreed arbitration clause specifying seat, appointment procedure and language.",
  "12. Execution",
  "The parties shall comply with applicable stamp duty and execution formalities. Electronic signatures and counterparts may be used only where legally permitted. Stamp duty and execution costs shall be borne by [party].",
  "Signatures",
  "Party A: [Party A name / designation] Signature: __________________ Date: [Party A signature date]",
  "Party B: [Party B name / designation] Signature: __________________ Date: [Party B signature date]",
  "Additional parties / witnesses: [insert if applicable]",
  "Schedule A — editable transaction particulars",
  "[Insert relevant facts, scope, amounts, dates, schedules, evidence and annexures. Remove unused fields.]"
];
  blocks[0]=parts[0];
  blocks[5]=parts[1];
  blocks[7]=parts[2];
  blocks[9]=parts[3];
  return {...form,blocks,hints:{"Document date":"date","Dispute resolution days":"days","Breach cure days":"days","Party A name / designation":"name / designation","Party A signature date":"date","Party B name / designation":"name / designation","Party B signature date":"date"},options:["Payment: [payer] shall pay [amount and currency] to [payee] by [due date or milestone], against [invoice or other evidence]. Applicable taxes and deductions shall be handled in accordance with law.","Termination: Either Party may terminate for material breach not remedied within [Breach cure days] after written notice, subject to mandatory law and any transaction-specific restrictions. Accrued obligations and provisions intended to survive remain effective.","Liability: Subject to applicable law, the Parties agree to [cap, excluded losses and exceptions]. No limitation shall apply to liability that cannot lawfully be limited.","Force majeure: A Party prevented from performing by an event beyond its reasonable control shall promptly notify the other, mitigate the effects and resume performance when reasonably possible. [Specify long-stop termination and payment treatment.]"],
    notice:"This is a starter drafting form, not a complete transaction-specific instrument. Replace drafting prompts with operative wording and verify all legal requirements. Check state-specific stamp duty and electronic signing eligibility before enabling any execution option."};
});
const statements = [
  {
    "id": "NOX-T044",
    "source": "NOX-T044_Contract_Extension_Letter.docx",
    "title": "Contract Extension Letter",
    "group": "Contract Life Cycle Management (CLM)",
    "parts": [
      "1. Identify original expiry",
      "[Insert verified particulars: Identify original expiry and revised end date].",
      "2. Specify whether pricing or milestones change",
      "[Insert verified particulars: Specify whether pricing or milestones change].",
      "3. Require acceptance before extension takes effect",
      "[Insert verified particulars: Require acceptance before extension takes effect]."
    ]
  },
  {
    "id": "NOX-T045",
    "source": "NOX-T045_Contract_Termination_Notice.docx",
    "title": "Contract Termination Notice",
    "group": "Contract Life Cycle Management (CLM)",
    "parts": [
      "1. Identify termination clause",
      "[Insert verified particulars: Identify termination clause and grounds].",
      "2. Specify notice period",
      "[Insert verified particulars: Specify notice period, effective date and cure rights].",
      "3. Request handover",
      "[Insert verified particulars: Request handover, final account and return of property]."
    ]
  },
  {
    "id": "NOX-T050",
    "source": "NOX-T050_Contract_Closure_and_Acceptance_Certificate.docx",
    "title": "Contract Closure and Acceptance Certificate",
    "group": "Contract Life Cycle Management (CLM)",
    "parts": [
      "1. Identify contract",
      "[Insert verified particulars: Identify contract and accepted deliverables].",
      "2. Record defects",
      "[Insert verified particulars: Record defects, reservations and outstanding payments].",
      "3. Clarify warranty",
      "[Insert verified particulars: Clarify warranty and surviving obligations]."
    ]
  },
  {
    "id": "NOX-T071",
    "source": "NOX-T071_General_Affidavit.docx",
    "title": "General Affidavit",
    "group": "Declarations",
    "parts": [
      "1. Identify deponent",
      "[Insert verified particulars: Identify deponent and personal knowledge].",
      "2. State numbered facts",
      "[Insert verified particulars: State numbered facts and sources of information].",
      "3. Verify truth",
      "[Insert verified particulars: Verify truth and obtain required oath or attestation]."
    ]
  },
  {
    "id": "NOX-T072",
    "source": "NOX-T072_Name_Correction_Affidavit.docx",
    "title": "Name Correction Affidavit",
    "group": "Declarations",
    "parts": [
      "1. State former",
      "[Insert verified particulars: State former and correct name and identity evidence].",
      "2. Explain discrepancy",
      "[Insert verified particulars: Explain discrepancy and confirm same person].",
      "3. Verify authority-specific publication",
      "[Insert verified particulars: Verify authority-specific publication and attestation requirements]."
    ]
  },
  {
    "id": "NOX-T073",
    "source": "NOX-T073_Address_Declaration.docx",
    "title": "Address Declaration",
    "group": "Declarations",
    "parts": [
      "1. State current",
      "[Insert verified particulars: State current and previous address and occupancy basis].",
      "2. Identify supporting address evidence",
      "[Insert verified particulars: Identify supporting address evidence].",
      "3. Declare accuracy",
      "[Insert verified particulars: Declare accuracy and notify changes]."
    ]
  },
  {
    "id": "NOX-T074",
    "source": "NOX-T074_Date_of_Birth_Affidavit.docx",
    "title": "Date of Birth Affidavit",
    "group": "Declarations",
    "parts": [
      "1. State claimed date",
      "[Insert verified particulars: State claimed date and place of birth].",
      "2. Identify supporting records",
      "[Insert verified particulars: Identify supporting records and discrepancy].",
      "3. Verify authority requirements",
      "[Insert verified particulars: Verify authority requirements and swear before competent officer]."
    ]
  },
  {
    "id": "NOX-T075",
    "source": "NOX-T075_Lost_Document_Affidavit.docx",
    "title": "Lost Document Affidavit",
    "group": "Declarations",
    "parts": [
      "1. Identify missing document",
      "[Insert verified particulars: Identify missing document and last known custody].",
      "2. Describe loss",
      "[Insert verified particulars: Describe loss, search and police report if applicable].",
      "3. Undertake to report recovery",
      "[Insert verified particulars: Undertake to report recovery and prevent misuse]."
    ]
  },
  {
    "id": "NOX-T076",
    "source": "NOX-T076_Self_Declaration.docx",
    "title": "Self-Declaration",
    "group": "Declarations",
    "parts": [
      "1. Identify declarant",
      "[Insert verified particulars: Identify declarant and purpose].",
      "2. State specific facts",
      "[Insert verified particulars: State specific facts and supporting evidence].",
      "3. Confirm truth",
      "[Insert verified particulars: Confirm truth and responsibility for corrections]."
    ]
  },
  {
    "id": "NOX-T077",
    "source": "NOX-T077_Financial_Undertaking.docx",
    "title": "Financial Undertaking",
    "group": "Declarations",
    "parts": [
      "1. Identify financial obligation",
      "[Insert verified particulars: Identify financial obligation and beneficiary].",
      "2. Specify amount",
      "[Insert verified particulars: Specify amount, due date and payment conditions].",
      "3. State consequences of non-performance subject to law",
      "[Insert verified particulars: State consequences of non-performance subject to law]."
    ]
  },
  {
    "id": "NOX-T078",
    "source": "NOX-T078_Indemnity_Bond.docx",
    "title": "Indemnity Bond",
    "group": "Declarations",
    "parts": [
      "1. Identify protected party",
      "[Insert verified particulars: Identify protected party and specified loss event].",
      "2. Define indemnified losses",
      "[Insert verified particulars: Define indemnified losses, exclusions and claim procedure].",
      "3. Specify cap",
      "[Insert verified particulars: Specify cap, duration and applicable formalities]."
    ]
  },
  {
    "id": "NOX-T079",
    "source": "NOX-T079_No_Objection_Certificate.docx",
    "title": "No Objection Certificate",
    "group": "Declarations",
    "parts": [
      "1. Identify issuer",
      "[Insert verified particulars: Identify issuer, beneficiary and proposed activity].",
      "2. Express limited no objection subject to conditions",
      "[Insert verified particulars: Express limited no objection subject to conditions].",
      "3. Specify validity",
      "[Insert verified particulars: Specify validity and exclude unrelated permissions]."
    ]
  },
  {
    "id": "NOX-T080",
    "source": "NOX-T080_General_Undertaking.docx",
    "title": "General Undertaking",
    "group": "Declarations",
    "parts": [
      "1. Identify undertaking giver",
      "[Insert verified particulars: Identify undertaking giver and beneficiary].",
      "2. Specify promised acts",
      "[Insert verified particulars: Specify promised acts and deadline].",
      "3. State reporting",
      "[Insert verified particulars: State reporting and lawful consequences of breach]."
    ]
  }
].map(({parts,...form})=>{
  const blocks=[
  "Date: [date] Place: [place]",
  "Issued / made by: [full legal name, capacity, address]",
  "To / before: [recipient, authority or court, address]",
  "Reference: [matter, agreement, case or transaction identifier]",
  "Statement and purpose",
  "I/We, [name and capacity], make this document in relation to [specific matter]. The facts, requests and commitments set out below are limited to that matter and are subject to applicable law.",
  null,
  null,
  "The particulars stated in this section are [Section 1 statement].",
  null,
  null,
  "The particulars stated in this section are [Section 2 statement].",
  null,
  null,
  "The particulars stated in this section are [Section 3 statement].",
  "Supporting records",
  "The documents relied upon are listed in Annexure A: [description, date and reference].",
  "Authentication",
  "Signed by [name and capacity] on [signing date] at [place]. Signature: ____________________",
  "[Add prescribed verification, witness, oath, certification or authority endorsement where required.]",
  "Schedule A — editable transaction particulars",
  "[Insert relevant facts, scope, amounts, dates, schedules, evidence and annexures. Remove unused fields.]"
];
  blocks[6]=parts[0];
  blocks[7]=parts[1];
  blocks[9]=parts[2];
  blocks[10]=parts[3];
  blocks[12]=parts[4];
  blocks[13]=parts[5];
  return {...form,blocks,hints:{"Section 1 statement":"complete factual statement, request, decision or undertaking appropriate to this document","Section 2 statement":"complete factual statement, request, decision or undertaking appropriate to this document","Section 3 statement":"complete factual statement, request, decision or undertaking appropriate to this document"},options:[],
    notice:form.group==='Declarations'?"This is a starter drafting form, not a complete transaction-specific instrument. Replace drafting prompts with operative wording and verify all legal requirements. Do not enable ordinary electronic execution by default; obtain specialist review of prescribed forms, registration, witnessing, oath or other formalities.":"This is a starter drafting form, not a complete transaction-specific instrument. Replace drafting prompts with operative wording and verify all legal requirements. Check state-specific stamp duty and electronic signing eligibility before enabling any execution option."};
});
export const phaseOne=[...openForms,...agreements,...statements].sort((a,b)=>a.id.localeCompare(b.id));
