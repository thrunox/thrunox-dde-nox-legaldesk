# NOX and Leegality capability review

## What reaches the provider

The local eSign, eStamp and combined previews send no execution request. At final eSign review, users can choose local simulation or Leegality. Only the final sandbox confirmation submits a PDF after admin unlock. The server builds the request in `server/signing.php` using a workflow ID, an internal reference, the PDF and one invitee's name and email. One email signer carries over automatically. If several are eligible the user must select one before unlocking.

| Setting | Current NOX result | Provider capability and integration work |
| --- | --- | --- |
| Uploaded PDF or generated agreement | The selected PDF revision goes to the sandbox after consent. The size limit is 15 MB. | Content already rendered into the PDF goes with the file. The preview controls are separate. |
| Signers, mobile numbers, reviewers and CC | Only the selected email signer carries over. Reviewers, CC recipients, phone contacts and other signers stay local. | Leegality documents invitee and CC lists. Reviewers depend on account settings. Verify the workflow's invitee structure before mapping roles. |
| Order, message and expiry | Affect only the local simulation. NOX sends no overrides. | The v2.1 reference describes invitation and expiry options. Verify each setting against the v3 workflow before enabling overrides. |
| Signing method and verification | NOX sends no method selection. The configured workflow determines what the signer sees. | Confirm enabled methods and verification requirements in the sandbox account. |
| Signature position, resizing and page copies | Watermarked preview PDF and optional JSON report only. | The v3 workflow defines placement. The v2.1 API describes appearances and Leegality 4.0 documents runtime positioning. NOX has not integrated those options. Test page numbering, rotation and crop boxes before mapping coordinates. |
| Initials, name, date, free text, seal and checkbox | Drawn on the local preview PDF only for participants with a simulated Signed event. They are neither embedded in the submitted PDF nor included in the request. | Equivalent editable fields in this PDF workflow remain unverified. |
| Stamp duty, inventory, parties, purchaser and payment | Sample stamp details are appended to the preview PDF. No reservation, payment or issuance. Combined signing also runs locally. | Leegality documents stamp series from available inventory. Connect and verify a sandbox series and supported party data before promising a stamped output. |
| Reminders, rejection and expiry buttons | Local events only. | No provider action is called by the preview. |
| Tracking and completion | Sandbox uses manual refresh. Signing links depend on provider responses. PDF and audit downloads require completion and available files. | Validate a completed transaction before claiming end-to-end coverage. The local preview PDF includes an execution summary. The optional JSON is a technical report. |

## Sources and scope

- [Leegality API reference](https://leegality.apidocumentation.com/) covers v2.1 invitees, stamp series, coordinates, expiry and document retrieval.
- [Runtime eSign coordinates](https://www.leegality.com/v4/change-esign-coordinates) explains the difference between workflow placement and runtime placement.
- [Leegality product updates](https://www.leegality.com/productupdate?3742c697_page=2) cover reviewer support and account availability.

Features documented for other API versions do not establish availability in this account. Update the UI guidance whenever the payload or workflow changes.
