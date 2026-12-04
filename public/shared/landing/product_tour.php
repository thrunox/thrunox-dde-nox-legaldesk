    <!-- InteractiveProductTour (5 Selectable Interactive Journeys §5) -->
    <section id="product-tour" class="dde-tour-section" aria-labelledby="dde-tour-heading">
      <div class="thx-container">
        <div class="dde-section-head">
          <div>
            <h2 id="dde-tour-heading" class="dde-section-title">Interactive Product Tour</h2>
            <p class="dde-section-sub">Step through our guided execution &amp; NOX workflows using fictional sample data &mdash; zero files sent or money collected.</p>
          </div>
          <span class="thx-badge thx-badge--local">Sample Demonstration Only</span>
        </div>

        <div class="dde-tour-tabs" role="tablist" aria-label="Select workflow demonstration">
          <button type="button" role="tab" class="dde-tour-tab" data-tour-journey="estamp" aria-selected="true">
            <span>E-Stamp</span>
            <span class="thx-badge dde-badge-preview">Interactive Demo</span>
          </button>
          <button type="button" role="tab" class="dde-tour-tab" data-tour-journey="esign" aria-selected="false">
            <span>E-Sign</span>
            <span class="thx-badge thx-badge--upcoming">Upcoming</span>
          </button>
          <button type="button" role="tab" class="dde-tour-tab" data-tour-journey="combined" aria-selected="false">
            <span>Combined Execution</span>
            <span class="thx-badge thx-badge--upcoming">Upcoming</span>
          </button>
          <button type="button" role="tab" class="dde-tour-tab" data-tour-journey="nox" aria-selected="false">
            <span>NOX LegalDesk</span>
            <span class="thx-badge thx-badge--local">Workspace Ready</span>
          </button>
          <button type="button" role="tab" class="dde-tour-tab" data-tour-journey="clm" aria-selected="false">
            <span>Contract Management</span>
            <span class="thx-badge thx-badge--upcoming">Upcoming</span>
          </button>
        </div>

        <div id="ddeTourPanel" class="dde-tour-shell">
          <div class="dde-tour-left">
            <div>
              <span id="ddeTourStepBadge" class="dde-tour-step-pill">E-Stamp Demo &middot; Step 1 of 5</span>
              <h3 id="ddeTourStepTitle">Select PDF locally in your browser</h3>
              <p id="ddeTourStepDesc">
                Pick an agreement PDF on your device. Thrunox inspects page count and computes a SHA-256 fingerprint locally with zero bytes uploaded.
              </p>

              <div id="ddeTourDots" class="dde-tour-step-dots" aria-label="Demonstration steps">
                <button type="button" class="dde-tour-dot" aria-current="step">01</button>
                <button type="button" class="dde-tour-dot">02</button>
                <button type="button" class="dde-tour-dot">03</button>
                <button type="button" class="dde-tour-dot">04</button>
                <button type="button" class="dde-tour-dot">05</button>
              </div>
            </div>

            <div style="display:grid;gap:12px;">
              <div class="dde-tour-controls">
                <button type="button" id="ddeTourPrev" class="thx-btn thx-btn--secondary" disabled>Previous</button>
                <button type="button" id="ddeTourNext" class="thx-btn thx-btn--navy">Next Step</button>
                <button type="button" id="ddeTourToggle" class="thx-btn thx-btn--secondary">Auto-Play</button>
                <button type="button" id="ddeTourReplay" class="thx-btn thx-btn--secondary">Replay</button>
              </div>
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
                <a id="ddeTourPrimaryCta" class="thx-btn thx-btn--primary" href="/e-stamp/">Try Real Local E-Stamp Preview &rarr;</a>
                <p class="dde-tour-notice">Demo stays isolated from production state.</p>
              </div>
            </div>
          </div>

          <div class="dde-tour-preview" aria-label="Interactive product UI preview">
            <div class="dde-mock-bar">
              <span id="ddeTourMockTitle">THRUNOX DDE &middot; E-STAMP SAMPLE PREVIEW</span>
              <span id="ddeTourMockRef">SAMPLE-001</span>
            </div>
            <div id="ddeTourMockBody" class="dde-mock-body"></div>
          </div>
        </div>
      </div>
    </section>
