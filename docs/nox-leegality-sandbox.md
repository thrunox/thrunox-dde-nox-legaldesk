# NOX execution preview and Leegality sandbox testing

The preview runs in the browser. It does not call Leegality, issue a stamp, sign a PDF or send an invitation. Use fictional data. Reloading clears the draft. The JSON report describes simulated events only.

## Preview checks

1. Open /nox/demo/?mode=upload and select Use a sample PDF. Confirm all three options become available.
2. Choose E-Signing, load two sample signers and try a duplicate email. Correct it and review. Confirm the simulation. In sequential mode only the first signer should be actionable. Simulate signing, then decline for the second signer. Verify the report identifies the revision and both events.
3. Return to the document and choose E-Stamp & E-Sign. Fill the sample stamp details, check eligibility and review the quote. Run the payment and issuance simulations. Continue to eSign. Confirm the party names and stamp reference carry forward. Use two fictional addresses, choose parallel routing and sign in reverse order. Verify the downloaded report contains the stamp reference and both events.
4. Check standalone E-Stamping, including payment retry. Replace the PDF and verify the old request disappears. Repeat with a sample agreement from /nox/demo/?mode=create.

## Sandbox handoff

Use the [sandbox dashboard](https://sandbox-dashboard.leegality.com/) with controlled test recipients. Confirm API version and access first. The following plan assumes v4 workflows are enabled.

1. In Workflows, create a single-signer PDF workflow. Configure a separate stamped workflow with the required signing positions, invitation order and stamp settings. Confirm the account supports standalone stamping before enabling that route. Check state, denomination and unused quantity in Stamps separately from eSign credits. See [stamp series](https://knowledge.leegality.com/document-execution/api/list-stamp-series).
2. Under Workflows → V4 workflow, use the three-dot menu to [download the API payload](https://knowledge.leegality.com/document-execution/api/download-v4-api-payload) for each workflow. Map the actual document and invitee fields. Never send the simulation report as a provider payload. The local quote is fictional.
3. Under Settings → API → Manage Access Token, configure the [v4 OAuth client](https://knowledge.leegality.com/document-execution/api/v4-authentication). Use a registered staging callback. Keep credentials and token exchange on the server. Restrict pilot access to authenticated testers. Keep the current local demo isolated from the network.
4. For the first integration test, use one sample PDF and one controlled test address. Show recipients, workflow, stamp and data transfer before confirmation. Submit one [sandbox pack](https://knowledge.leegality.com/document-execution/api/create-pack-sync) using the exported configuration. Prevent double submission. Store the returned provider reference against the document revision. Check an uncertain result before retrying.
5. Verify [pack status](https://knowledge.leegality.com/document-execution/api/check-pack-details) and [retrieve files](https://knowledge.leegality.com/document-execution/api/download-files) after completion. Compare dashboard credits and inventory before and after. Test decline and expiry separately. Do not mark a document signed based on request creation.
