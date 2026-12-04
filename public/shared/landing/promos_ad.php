<?php
$isNoxPage = ($routeKey ?? 'dde') === 'nox';
$freeToolsHref = $isNoxPage ? '#nox-tools' : '/nox/';
?>
    <!-- Promotion A — Connected Execution (ProductFeatureShowcase §6A) -->
    <section id="showcase-connected" class="dde-promo-band" aria-labelledby="promo-a-title">
      <div class="thx-container dde-promo-row">
        <div class="dde-promo-copy">
          <span class="dde-kicker">Connected Execution</span>
          <h2 id="promo-a-title">One document. One connected journey.</h2>
          <p>
            Reduce unnecessary switching between disconnected document tools. Prepare agreements cleanly, authorize transfer explicitly, verify test payment quotes, and review stamping and signing in one structured pipeline.
          </p>
          <div>
            <a class="thx-btn thx-btn--navy" href="#services">Explore Digital Execution &rarr;</a>
          </div>
        </div>

        <div class="dde-promo-visual">
          <div class="dde-promo-card dde-promo-card--dark">
            <div class="dde-promo-card-head">
              <span>CONNECTED EXECUTION PIPELINE</span>
              <span>SAMPLE DATA &bull; REF SAMPLE-001</span>
            </div>
            <div class="dde-pipe-grid">
              <div class="dde-pipe-node is-highlight">
                <small>01 &middot; Local</small>
                <strong>NOX Preparation</strong>
                <span>Merge &amp; inspect pages on-device</span>
              </div>
              <div class="dde-pipe-node">
                <small>02 &middot; Gate</small>
                <strong>Explicit Consent</strong>
                <span>Unchecked user confirmation</span>
              </div>
              <div class="dde-pipe-node">
                <small>03 &middot; Billing</small>
                <strong>Verified Payment</strong>
                <span>Server quote &amp; GST receipt</span>
              </div>
              <div class="dde-pipe-node">
                <small>04 &middot; Duty</small>
                <strong>E-Stamp Preview</strong>
                <span>Page-1 placement fixture</span>
              </div>
              <div class="dde-pipe-node">
                <small>05 &middot; Sign</small>
                <strong>E-Sign Routing</strong>
                <span>Sequential / parallel anchors</span>
              </div>
              <div class="dde-pipe-node">
                <small>06 &middot; Archive</small>
                <strong>Completed Record</strong>
                <span>Signed PDF &amp; portal log</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Promotion B — NOX LegalDesk Ownership (ProductFeatureShowcase §6B) -->
    <section id="showcase-nox" class="dde-promo-band dde-promo-band--light" aria-labelledby="promo-b-title">
      <div class="thx-container dde-promo-row dde-promo-row--flip">
        <div class="dde-promo-copy">
          <span class="dde-kicker">NOX LegalDesk Privacy</span>
          <h2 id="promo-b-title">Your documents belong to you.</h2>
          <p>
            Browser-local PDF preparation without mandatory sign-in or document upload. Keep sensitive drafts, court applications, and commercial schedules strictly inside your own device memory.
          </p>
          <div>
            <a class="thx-btn thx-btn--primary" href="<?= $freeToolsHref ?>">Explore Free PDF Tools &rarr;</a>
          </div>
        </div>

        <div class="dde-promo-visual">
          <div class="dde-promo-card" style="padding:0;overflow:hidden;">
            <div class="dde-browser-bar">
              <span>LOCAL BROWSER MEMORY BOUNDARY</span>
              <span class="thx-badge thx-badge--local">0 Bytes Uploaded</span>
            </div>
            <div class="dde-browser-body">
              <div class="dde-file-row">
                <strong>01_Agreement_Main_SAMPLE.pdf</strong>
                <span class="thx-mono" style="color:var(--thx-teal);">Pages 01&ndash;12 &bull; Verified Locally</span>
              </div>
              <div class="dde-file-row">
                <strong>02_Annexure_A_Schedule_SAMPLE.pdf</strong>
                <span class="thx-mono" style="color:var(--thx-teal);">Pages 13&ndash;20 &bull; Paginated</span>
              </div>
              <div class="dde-file-row">
                <strong>03_Party_Execution_Sheet_SAMPLE.pdf</strong>
                <span class="thx-mono" style="color:var(--thx-teal);">Pages 21&ndash;24 &bull; Indexed</span>
              </div>
              <p style="margin:2px 0 0;font-size:.78rem;color:var(--thx-muted);">
                Zero ads, zero external scripts, and zero server uploads inside NOX free tools.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Promotion C — Contract Management (ContractLifecyclePreview §6C) -->
    <section id="showcase-clm" class="dde-promo-band" aria-labelledby="promo-c-title">
      <div class="thx-container dde-promo-row">
        <div class="dde-promo-copy">
          <span class="dde-kicker">Contract Management &bull; Upcoming</span>
          <h2 id="promo-c-title">Stay in control of every agreement.</h2>
          <p>
            Keep contract information organized and execution progress visible. Track party details, expiry windows, and pending stamping or signature tasks cleanly in one sample register.
          </p>
          <div>
            <button type="button" class="thx-btn thx-btn--navy" data-open-tour="clm">Discover Contract Management &rarr;</button>
          </div>
        </div>

        <div class="dde-promo-visual">
          <div class="dde-promo-card">
            <div class="dde-promo-card-head">
              <span>CONTRACT LIFECYCLE REGISTER</span>
              <span>SAMPLE DATA &bull; UPCOMING</span>
            </div>
            <div class="dde-clm-wrap">
              <table class="dde-clm-table thx-tabular">
                <thead>
                  <tr><th>Ref</th><th>Agreement (Sample)</th><th>Expiry Target</th><th>Status</th></tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="thx-mono">SAMPLE-001</td>
                    <td>Master Services Agreement (Sample Co.)</td>
                    <td>15 Nov 2027</td>
                    <td><span class="thx-badge thx-badge--local">Preview Ready</span></td>
                  </tr>
                  <tr>
                    <td class="thx-mono">SAMPLE-002</td>
                    <td>Commercial Office Lease (Demo LLP)</td>
                    <td>01 Mar 2027</td>
                    <td><span class="thx-badge dde-badge-preview">Renewal Window</span></td>
                  </tr>
                  <tr>
                    <td class="thx-mono">SAMPLE-003</td>
                    <td>Mutual Confidentiality NDA (Sample)</td>
                    <td>30 Aug 2026</td>
                    <td><span class="thx-badge thx-badge--upcoming">Upcoming Sign</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Promotion D — Transaction Tracking (WorkflowTimeline §6D) -->
    <section id="showcase-tracking" class="dde-promo-band dde-promo-band--light" aria-labelledby="promo-d-title">
      <div class="thx-container dde-promo-row dde-promo-row--flip">
        <div class="dde-promo-copy">
          <span class="dde-kicker">Transaction Tracking</span>
          <h2 id="promo-d-title">Know where your document stands.</h2>
          <p>
            Access verified order updates and secure document delivery. Every execution transition logs cleanly in your customer drafts workspace, backed by optional notification alerts.
          </p>
          <div>
            <a class="thx-btn thx-btn--primary" href="/e-stamp/drafts/">Explore Order Tracking &rarr;</a>
          </div>
        </div>

        <div class="dde-promo-visual">
          <div class="dde-promo-card">
            <div class="dde-promo-card-head">
              <span>ORDER EXECUTION TIMELINE</span>
              <span>REF SAMPLE-001</span>
            </div>
            <ol class="dde-timeline">
              <li class="dde-timeline-item">
                <span class="dde-tl-dot">01</span>
                <div><strong style="display:block;font-size:.86rem;color:var(--thx-navy);">Consent &amp; SHA-256 Confirmed</strong><span style="font-size:.76rem;color:var(--thx-muted);">Document hash verified prior to vault transfer</span></div>
                <span class="thx-mono" style="font-size:.72rem;color:var(--thx-teal);">VERIFIED</span>
              </li>
              <li class="dde-timeline-item">
                <span class="dde-tl-dot">02</span>
                <div><strong style="display:block;font-size:.86rem;color:var(--thx-navy);">Test Sandbox Quote Recorded</strong><span style="font-size:.76rem;color:var(--thx-muted);">Itemized duty &amp; service breakdown fixture</span></div>
                <span class="thx-mono" style="font-size:.72rem;color:var(--thx-teal);">TEST FIXTURE</span>
              </li>
              <li class="dde-timeline-item">
                <span class="dde-tl-dot dde-tl-dot--sample">03</span>
                <div><strong style="display:block;font-size:.86rem;color:var(--thx-navy);">Sample Placement &amp; Alert Ready</strong><span style="font-size:.76rem;color:var(--thx-muted);">Sample completion ready in portal &amp; notification preview</span></div>
                <span class="thx-mono" style="font-size:.72rem;color:var(--thx-gold-deep);">SAMPLE ONLY</span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
