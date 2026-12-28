// Thrunox Phase 2 batches • 23–24 December 2026 (NDA, HR, Finance, Healthcare, Specialised Business & Legal Documents).
// Shared paragraphs are stored once. NOX-T034 clause 3 nested bracket normalized for guided field validation.
const agreements = [
  {
    "id": "NOX-T027",
    "source": "NOX-T027_Multilateral_NDA.docx",
    "title": "Multilateral NDA",
    "group": "NDA",
    "parts": [
      "This Multilateral NDA is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify each discloser and recipient and permitted sharing matrix]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Restrict onward disclosure between participants]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify accession and withdrawal without releasing accrued duties]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T028",
    "source": "NOX-T028_Employee_NDA.docx",
    "title": "Employee NDA",
    "group": "NDA",
    "parts": [
      "This Employee NDA is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Limit use to employment duties and authorised systems]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Protect trade secrets without restricting lawful reporting or future lawful employment]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require return of employer records on exit]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T029",
    "source": "NOX-T029_Freelancer_NDA.docx",
    "title": "Freelancer NDA",
    "group": "NDA",
    "parts": [
      "This Freelancer NDA is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Restrict access to project materials and approved tools]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Prohibit unauthorised subcontractor access and external AI uploads]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require deletion and handover certification]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T030",
    "source": "NOX-T030_Vendor_NDA.docx",
    "title": "Vendor NDA",
    "group": "NDA",
    "parts": [
      "This Vendor NDA is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Restrict information use to procurement evaluation or performance]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Control vendor staff and approved sub-processors]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require incident notification and secure return]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T031",
    "source": "NOX-T031_Investor_NDA.docx",
    "title": "Investor NDA",
    "group": "NDA",
    "parts": [
      "This Investor NDA is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Limit use to evaluation of proposed investment]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Allow approved advisers subject to confidentiality]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Exclude obligation to invest and address securities-law restrictions]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T032",
    "source": "NOX-T032_Technology_Development_NDA.docx",
    "title": "Technology Development NDA",
    "group": "NDA",
    "parts": [
      "This Technology Development NDA is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Protect source code, designs, prototypes and test data]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Prohibit unauthorised reverse engineering subject to law]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Separate confidentiality from IP ownership and licensing]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T033",
    "source": "NOX-T033_Data_Confidentiality_Agreement.docx",
    "title": "Data Confidentiality Agreement",
    "group": "NDA",
    "parts": [
      "This Data Confidentiality Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define data categories, authorised users and permitted purpose]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require access logs, encryption and incident escalation]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify retention, deletion and lawful disclosure]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T034",
    "source": "NOX-T034_Non_Disclosure_and_Non_Circumvention_Agreement.docx",
    "title": "Non-Disclosure and Non-Circumvention Agreement",
    "group": "NDA",
    "parts": [
      "This Non-Disclosure and Non-Circumvention Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify protected introductions and specific opportunities]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Prohibit deliberate bypass for (reasonable period) subject to law]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Exclude pre-existing relationships and lawful independent dealings]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T053",
    "source": "NOX-T053_Employment_Agreement.docx",
    "title": "Employment Agreement",
    "group": "HR",
    "parts": [
      "This Employment Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define duties, remuneration, benefits and work location]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Set confidentiality, IP and lawful conduct duties]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify termination, notice and statutory entitlements]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T054",
    "source": "NOX-T054_Internship_Agreement.docx",
    "title": "Internship Agreement",
    "group": "HR",
    "parts": [
      "This Internship Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define learning objectives, mentor, duration and hours]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify stipend or lawful unpaid arrangement and expenses]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Protect IP, confidentiality and safe working conditions]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T055",
    "source": "NOX-T055_Independent_Contractor_Agreement.docx",
    "title": "Independent Contractor Agreement",
    "group": "HR",
    "parts": [
      "This Independent Contractor Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define deliverables, autonomy and fees]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Allocate taxes, tools and IP ownership]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Avoid misclassification and unauthorised delegation]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T056",
    "source": "NOX-T056_Remote_Working_Agreement.docx",
    "title": "Remote Working Agreement",
    "group": "HR",
    "parts": [
      "This Remote Working Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define approved location, hours and availability]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify equipment, security and expense policy]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Set review and return-to-office conditions]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T057",
    "source": "NOX-T057_Employee_Confidentiality_and_IP_Agreement.docx",
    "title": "Employee Confidentiality and IP Agreement",
    "group": "HR",
    "parts": [
      "This Employee Confidentiality and IP Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify work-related inventions and pre-existing IP]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Provide lawful assignment and further assurances]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Protect confidential information and lawful disclosures]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T058",
    "source": "NOX-T058_Training_and_Service_Bond.docx",
    "title": "Training and Service Bond",
    "group": "HR",
    "parts": [
      "This Training and Service Bond is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify actual training costs and service period]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Provide reasonable proportionate recovery of proven costs]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Exclude punitive amounts and unlawful restraint]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T059",
    "source": "NOX-T059_Full_and_Final_Settlement_Agreement.docx",
    "title": "Full and Final Settlement Agreement",
    "group": "HR",
    "parts": [
      "This Full and Final Settlement Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Itemise wages, leave, reimbursements and statutory dues]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify payment date and disputed items]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Limit release to lawful waivable claims]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T121",
    "source": "NOX-T121_Accounting_Services_Agreement.docx",
    "title": "Accounting Services Agreement",
    "group": "Finance",
    "parts": [
      "This Accounting Services Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define accounting scope, records and deadlines]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify fees, client approvals and responsibility for source data]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Address confidentiality, retention and handover]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T122",
    "source": "NOX-T122_Bookkeeping_Services_Agreement.docx",
    "title": "Bookkeeping Services Agreement",
    "group": "Finance",
    "parts": [
      "This Bookkeeping Services Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define transaction volumes and reconciliation schedule]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify access controls, fees and exception reporting]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require client approval of adjustments and records return]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T123",
    "source": "NOX-T123_Loan_Agreement.docx",
    "title": "Loan Agreement",
    "group": "Finance",
    "parts": [
      "This Loan Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify principal, disbursement and interest calculation]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Set repayment, prepayment and default terms]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify security separately and verify lending and stamp rules]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T124",
    "source": "NOX-T124_Debt_Acknowledgement_Agreement.docx",
    "title": "Debt Acknowledgement Agreement",
    "group": "Finance",
    "parts": [
      "This Debt Acknowledgement Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify underlying debt and reconciled balance]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Record acknowledgement and payment commitments]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Review limitation consequences and preserve disputed items]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T125",
    "source": "NOX-T125_Payment_Settlement_Agreement.docx",
    "title": "Payment Settlement Agreement",
    "group": "Finance",
    "parts": [
      "This Payment Settlement Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify disputed or outstanding amounts]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify settlement sum, instalments and conditional release]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Address default and no unintended waiver]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T126",
    "source": "NOX-T126_Payment_Extension_Agreement.docx",
    "title": "Payment Extension Agreement",
    "group": "Finance",
    "parts": [
      "This Payment Extension Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify original debt and revised due dates]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify interest and conditions for extension]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Preserve other rights unless expressly varied]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T127",
    "source": "NOX-T127_Instalment_Payment_Agreement.docx",
    "title": "Instalment Payment Agreement",
    "group": "Finance",
    "parts": [
      "This Instalment Payment Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify balance and instalment schedule]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Allocate payments and default cure]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Provide receipts and final discharge]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T128",
    "source": "NOX-T128_Corporate_Guarantee_Agreement.docx",
    "title": "Corporate Guarantee Agreement",
    "group": "Finance",
    "parts": [
      "This Corporate Guarantee Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify creditor, debtor and guaranteed obligations]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify maximum liability, duration and demand procedure]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require corporate authority and legal review of guarantee formalities]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T130",
    "source": "NOX-T130_Debt_Recovery_Services_Agreement.docx",
    "title": "Debt Recovery Services Agreement",
    "group": "Finance",
    "parts": [
      "This Debt Recovery Services Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define authorised accounts and collection scope]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify fees, reporting and remittance]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Prohibit harassment and unlawful collection practices]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T131",
    "source": "NOX-T131_Hospital_Services_Agreement.docx",
    "title": "Hospital Services Agreement",
    "group": "Healthcare",
    "parts": [
      "This Hospital Services Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define clinical or nonclinical services and credentials]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify fees, quality and patient safety obligations]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Address records, incidents and regulatory compliance]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T132",
    "source": "NOX-T132_Medical_Equipment_Supply_Agreement.docx",
    "title": "Medical Equipment Supply Agreement",
    "group": "Healthcare",
    "parts": [
      "This Medical Equipment Supply Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify devices, specifications and regulatory approvals]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify delivery, installation, validation and training]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Address warranty, adverse events and recalls]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T133",
    "source": "NOX-T133_Diagnostic_Services_Agreement.docx",
    "title": "Diagnostic Services Agreement",
    "group": "Healthcare",
    "parts": [
      "This Diagnostic Services Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define tests, sample handling and turnaround]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify reporting, quality control and fees]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Protect patient data and critical result escalation]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T134",
    "source": "NOX-T134_Doctor_Consultancy_Agreement.docx",
    "title": "Doctor Consultancy Agreement",
    "group": "Healthcare",
    "parts": [
      "This Doctor Consultancy Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define clinical scope, credentials and availability]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify fees and independent clinical judgement]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Address indemnity, records and patient safety]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T135",
    "source": "NOX-T135_Healthcare_Outsourcing_Agreement.docx",
    "title": "Healthcare Outsourcing Agreement",
    "group": "Healthcare",
    "parts": [
      "This Healthcare Outsourcing Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define outsourced processes and service levels]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require qualified personnel, continuity and patient privacy]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Address audit, incidents and transition]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T138",
    "source": "NOX-T138_Revenue_Cycle_Management_Agreement.docx",
    "title": "Revenue Cycle Management Agreement",
    "group": "Healthcare",
    "parts": [
      "This Revenue Cycle Management Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define billing, coding, claims and reconciliation scope]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify accuracy, turnaround and fees]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require lawful data access, audit and denial handling]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T139",
    "source": "NOX-T139_Healthcare_Data_Confidentiality_Agreement.docx",
    "title": "Healthcare Data Confidentiality Agreement",
    "group": "Healthcare",
    "parts": [
      "This Healthcare Data Confidentiality Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define patient information and permitted access]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require minimum necessary use, safeguards and incident reporting]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Address retention, lawful disclosure and deletion]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T140",
    "source": "NOX-T140_Medical_Equipment_Maintenance_Agreement.docx",
    "title": "Medical Equipment Maintenance Agreement",
    "group": "Healthcare",
    "parts": [
      "This Medical Equipment Maintenance Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify devices and maintenance intervals]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require qualified technicians, calibration and service logs]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify downtime, spares and safety escalation]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T151",
    "source": "NOX-T151_AI_Tool_Usage_Agreement.docx",
    "title": "AI Tool Usage Agreement",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "This AI Tool Usage Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify approved AI tools and permitted purposes]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Prohibit confidential data uploads without approval and require human review]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Allocate output rights, incident reporting and vendor retention controls]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T152",
    "source": "NOX-T152_AI_Development_Agreement.docx",
    "title": "AI Development Agreement",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "This AI Development Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define model deliverables, datasets and evaluation criteria]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Allocate model, code and training data rights]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Require safety testing, human oversight and change control]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T153",
    "source": "NOX-T153_Data_Sharing_Agreement.docx",
    "title": "Data Sharing Agreement",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "This Data Sharing Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify datasets, lawful purpose and recipients]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify access, onward sharing and security]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define retention, deletion and breach cooperation]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T156",
    "source": "NOX-T156_Contract_Handover_Agreement.docx",
    "title": "Contract Handover Agreement",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "This Contract Handover Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify transferred responsibilities and documents]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify handover milestones and acceptance]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Record unresolved obligations and access revocation]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T158",
    "source": "NOX-T158_Nonprofit_Grant_Agreement.docx",
    "title": "Nonprofit Grant Agreement",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "This Nonprofit Grant Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define grant purpose, budget and milestones]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify reporting, permitted expenditure and audit]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Address unspent funds, suspension and compliance]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T159",
    "source": "NOX-T159_Equipment_Rental_Agreement.docx",
    "title": "Equipment Rental Agreement",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "This Equipment Rental Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify equipment, condition and rental period]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify fees, deposit and maintenance]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Allocate damage, insurance and return obligations]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T160",
    "source": "NOX-T160_Settlement_and_Release_Agreement.docx",
    "title": "Settlement and Release Agreement",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "This Settlement and Release Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify dispute and settlement consideration]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify performance and conditional release]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Preserve non-waivable rights and confidentiality exceptions]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T161",
    "source": "NOX-T161_Franchise_Agreement.docx",
    "title": "Franchise Agreement",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "This Franchise Agreement is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Define brand licence, territory and operating standards]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify fees, training and audit]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Address IP, termination and post-exit obligations]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T162",
    "source": "NOX-T162_Work_Order.docx",
    "title": "Work Order",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "This Work Order is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify master contract, scope and delivery date]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Specify price, acceptance and authorised contacts]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Set precedence and change approval]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
    ]
  },
  {
    "id": "NOX-T164",
    "source": "NOX-T164_Consent_to_Electronic_Execution.docx",
    "title": "Consent to Electronic Execution",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "This Consent to Electronic Execution is made on [Document date] at [place] between [Party A legal name, constitution, address] and [Party B legal name, constitution, address], together the Parties.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Identify document and consenting signatory]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Record voluntary consent and access to electronic records]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment.",
      "The Parties agree that the following particulars, once completed and approved, form binding terms of this Agreement: [Clarify consent does not override mandatory legal formalities]. Each Party shall perform the obligations allocated to it in these particulars within the stated time and shall promptly notify the other of any material impediment."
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
    "Party A: [Party A name / designation]   Signature: __________________   Date: [Party A signature date]",
    "Party B: [Party B name / designation]   Signature: __________________   Date: [Party B signature date]",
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
    "id": "NOX-T051",
    "source": "NOX-T051_Employment_Offer_Letter.docx",
    "title": "Employment Offer Letter",
    "group": "HR",
    "parts": [
      "1. Specify role",
      "[Insert verified particulars: Specify role, location, compensation and joining date].",
      "2. State conditions precedent",
      "[Insert verified particulars: State conditions precedent and offer validity].",
      "3. Distinguish offer from final employment terms",
      "[Insert verified particulars: Distinguish offer from final employment terms]."
    ]
  },
  {
    "id": "NOX-T052",
    "source": "NOX-T052_Appointment_Letter.docx",
    "title": "Appointment Letter",
    "group": "HR",
    "parts": [
      "1. Specify designation",
      "[Insert verified particulars: Specify designation, reporting, probation and remuneration].",
      "2. Set working hours",
      "[Insert verified particulars: Set working hours, leave and statutory benefits].",
      "3. State notice",
      "[Insert verified particulars: State notice and applicable employment policies]."
    ]
  },
  {
    "id": "NOX-T060",
    "source": "NOX-T060_Relieving_and_Experience_Letter.docx",
    "title": "Relieving and Experience Letter",
    "group": "HR",
    "parts": [
      "1. Confirm employment dates",
      "[Insert verified particulars: Confirm employment dates, designation and last working day].",
      "2. Record handover status accurately",
      "[Insert verified particulars: Record handover status accurately].",
      "3. Avoid unsupported performance or settlement assertions",
      "[Insert verified particulars: Avoid unsupported performance or settlement assertions]."
    ]
  },
  {
    "id": "NOX-T129",
    "source": "NOX-T129_Financial_Advisory_Engagement_Letter.docx",
    "title": "Financial Advisory Engagement Letter",
    "group": "Finance",
    "parts": [
      "1. Define advisory scope",
      "[Insert verified particulars: Define advisory scope and exclusions].",
      "2. Specify fees",
      "[Insert verified particulars: Specify fees, conflicts and regulatory status].",
      "3. Avoid guarantees",
      "[Insert verified particulars: Avoid guarantees and identify client decision responsibility]."
    ]
  },
  {
    "id": "NOX-T136",
    "source": "NOX-T136_Patient_Consent_Form.docx",
    "title": "Patient Consent Form",
    "group": "Healthcare",
    "parts": [
      "1. Identify patient",
      "[Insert verified particulars: Identify patient, procedure and treating professional].",
      "2. Record explained benefits",
      "[Insert verified particulars: Record explained benefits, material risks and alternatives].",
      "3. Record voluntary consent",
      "[Insert verified particulars: Record voluntary consent, questions and withdrawal subject to clinical circumstances]."
    ]
  },
  {
    "id": "NOX-T137",
    "source": "NOX-T137_Teleconsultation_Consent_Form.docx",
    "title": "Teleconsultation Consent Form",
    "group": "Healthcare",
    "parts": [
      "1. Identify patient",
      "[Insert verified particulars: Identify patient and clinician and consultation mode].",
      "2. Explain remote assessment limitations",
      "[Insert verified particulars: Explain remote assessment limitations and emergency escalation].",
      "3. Record consent",
      "[Insert verified particulars: Record consent, privacy and follow-up instructions]."
    ]
  },
  {
    "id": "NOX-T154",
    "source": "NOX-T154_Data_Breach_Notification_Letter.docx",
    "title": "Data Breach Notification Letter",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "1. Identify incident",
      "[Insert verified particulars: Identify incident, affected data and known chronology].",
      "2. Describe containment",
      "[Insert verified particulars: Describe containment and recommended protective actions].",
      "3. Specify contact",
      "[Insert verified particulars: Specify contact and update process without unsupported assurances]."
    ]
  },
  {
    "id": "NOX-T155",
    "source": "NOX-T155_Contract_Risk_Review_Checklist.docx",
    "title": "Contract Risk Review Checklist",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "1. Identify contract",
      "[Insert verified particulars: Identify contract, reviewer and risk owner].",
      "2. Record clause risks",
      "[Insert verified particulars: Record clause risks, missing approvals and execution checks].",
      "3. Record mitigation",
      "[Insert verified particulars: Record mitigation, decision and sign-off]."
    ]
  },
  {
    "id": "NOX-T157",
    "source": "NOX-T157_Distributor_Appointment_Letter.docx",
    "title": "Distributor Appointment Letter",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "1. Identify products",
      "[Insert verified particulars: Identify products, territory and appointment period].",
      "2. Specify authority",
      "[Insert verified particulars: Specify authority, targets and commercial terms].",
      "3. Require compliance",
      "[Insert verified particulars: Require compliance and termination conditions]."
    ]
  },
  {
    "id": "NOX-T163",
    "source": "NOX-T163_Purchase_Order.docx",
    "title": "Purchase Order",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "1. Identify supplier",
      "[Insert verified particulars: Identify supplier, items, quantities and delivery].",
      "2. Specify price",
      "[Insert verified particulars: Specify price, taxes and payment].",
      "3. State acceptance",
      "[Insert verified particulars: State acceptance and governing purchase terms]."
    ]
  },
  {
    "id": "NOX-T165",
    "source": "NOX-T165_Document_Review_and_Approval_Record.docx",
    "title": "Document Review and Approval Record",
    "group": "Specialised Business & Legal Documents",
    "parts": [
      "1. Identify version",
      "[Insert verified particulars: Identify version, reviewer and approval scope].",
      "2. Record changes",
      "[Insert verified particulars: Record changes, unresolved issues and conditions].",
      "3. Require final version confirmation before execution",
      "[Insert verified particulars: Require final version confirmation before execution]."
    ]
  }
].map(({parts,...form})=>{
  const blocks=[
    "Date: [date]    Place: [place]",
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
    notice:"This is a starter drafting form, not a complete transaction-specific instrument. Replace drafting prompts with operative wording and verify all legal requirements. Check state-specific stamp duty and electronic signing eligibility before enabling any execution option."};
});
export const phaseTwo=[...agreements,...statements].sort((a,b)=>a.id.localeCompare(b.id));
