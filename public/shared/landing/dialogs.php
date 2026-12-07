  <!-- Modals: Device Limits & Upcoming Availability -->
  <dialog id="ddeLimitsDialog" class="dde-dialog" aria-labelledby="ddeLimitsTitle">
    <h3 id="ddeLimitsTitle" style="margin:0 0 8px;color:var(--thx-navy);">Local Processing Limits &amp; Privacy</h3>
    <p style="margin:0;font-size:.88rem;color:var(--thx-muted);">
      Free NOX utilities run inside browser memory to protect confidential documents:
    </p>
    <table class="dde-limits-table">
      <thead>
        <tr><th>Limit (Configurable Cap)</th><th>Desktop</th><th>Mobile</th></tr>
      </thead>
      <tbody class="thx-tabular">
        <tr><td>Single PDF file</td><td>40 MB</td><td>15 MB</td></tr>
        <tr><td>Combined job size</td><td>100 MB</td><td>30 MB</td></tr>
        <tr><td>Maximum source files</td><td>20 files</td><td>10 files</td></tr>
        <tr><td>Maximum source pages</td><td>300 pages</td><td>100 pages</td></tr>
      </tbody>
    </table>
    <p style="margin:0 0 14px;font-size:.8rem;color:var(--thx-muted);">
      Note: Caps reflect browser safety limits, not guaranteed device memory or paid provider upload limits.
    </p>
    <button type="button" class="thx-btn thx-btn--navy" data-close-dialog>Close</button>
  </dialog>

  <dialog id="ddeUpcomingDialog" class="dde-dialog" aria-labelledby="ddeUpcomingTitle">
    <h3 id="ddeUpcomingTitle" style="margin:0 0 8px;color:var(--thx-navy);"><span id="ddeUpcomingName">Service</span> &mdash; Upcoming Availability</h3>
    <p style="margin:0 0 12px;font-size:.9rem;color:var(--thx-muted);">
      This workflow unlocks after provider onboarding and sandbox validation. You can explore the E-Stamp preview today or contact our Enterprise Support Desk.
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:10px;">
      <a class="thx-btn thx-btn--primary" href="/e-stamp/">Try E-Stamp Preview</a>
      <a class="thx-btn thx-btn--secondary" href="/support/">Enterprise Support Desk</a>
      <button type="button" class="thx-btn thx-btn--secondary" data-close-dialog>Close</button>
    </div>
  </dialog>
