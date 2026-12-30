# Admin activity

Open /admin/ with the configured STAGING_ADMIN_PIN. The two site tabs share the same admin access log. Use Inquiries & health to open the older diagnostics dashboard. The evidence archive preserves the original December snapshot and exports.

## Visitor journeys

In Activity, choose Visitor journeys or open any user activity row. Active now also links to each browser. A journey reads the latest 2,000 recorded steps from the last 24 hours across both sites. Heartbeats are excluded. Select a feature and then a public template or tool. Public template names come from the current catalog. A missing catalog entry retains its recorded ID.

A named row initially shows only events attributed to that demo sign-in on this browser. Whole browser includes guest steps and other sign-ins. Never assume the same person performed every step. The site reads the existing NOX demo session at event time and does not assign earlier guest actions retroactively.

Signed-in visitors can optionally share a city from their account dashboard. Stopping sharing or signing out ends that association for future events. Previous entries remain in the private audit history. An optional server GEOIP_CITY value is labeled approximate. Neither source proves a physical address. Opening a journey is recorded in the admin audit.

## Daily review

Choose NOX LegalDesk or Thrunox Systems. Today compares the rolling last 24 hours with the preceding 24 hours. Counts use browser references, so a customer can appear on more than one device. Only the latest 500 events are visible in the activity list. The full windows supply the overview.

- LegalDesk counts browsers that started a public template and then saved the same template in the same window. It does not measure a completed legal transaction.
- Thrunox counts browsers opening Contact or the quick inquiry form and subsequently sending an inquiry confirmed by the server. Enterprise support is separate.
- The review flags one or more declined demo logins, three clicks on the same named control within five seconds, or fewer than 70% matching finishes after ten or more starts. These are initial heuristics. Review the evidence before assigning work.
- Data Trust Centre reports collection status, storage, skipped records and possible duplicates. Different event IDs identify separate actions, even within one second. The time-based duplicate warning remains for legacy actions without IDs. A clean check cannot establish that unobserved events were delivered.
- Improvements are stored in a private append-only file alongside the audit logs. Assign an owner and choose a measure. Mark a release when the change goes live. The baseline covers the prior day. The result covers the last 24 hours when you save your review, at least a day later. These figures describe an association and do not establish causation.
- All rules and reports run locally. AI is off and no AI integration is required.

## Operations

- Set THRUNOX_ACTIVITY_DIR to a private, writable, persistent directory outside public/ before deploying. The default temporary directory is suitable for local testing only. Replacing a container can erase its temporary files. Use one PHP instance or shared storage with working file locks. Include the directory in restricted backups.
- Run python server/update-history.py from a full checkout before building a release. This refreshes public/admin/recent.php with the commits after the archived baseline through HEAD. It needs the archived commit 9807b5f. The panel groups changes by file paths. Shared files can appear in both tabs. The grouping does not prove a particular feature was modified.
- Open a commit and select Add evidence or record push. Enter a source reference with the original date and optionally a verified IP and PNG. Use separate records for pushes and commits. Git history alone cannot establish a push, its origin address, or the appearance of the page. The displayed push time is the time the admin saved the entry. Uploaded images are restricted to the admin session. Review evidence for sensitive content before adding or sharing it.
- The server records the connection peer for browser and server actions. This can be a reverse proxy. Admin-supplied evidence is separate. The panel does not infer developer IPs from admin or website traffic.
- Browser activity uses a session cookie and random reference. Visible tabs send a heartbeat each minute. A browser seen in the previous five minutes counts once per site. Browser events are client reports and can be missing or inaccurate. Tracking respects Do Not Track and Global Privacy Control. The pause control applies to both sites and leaves server audit logging enabled.
- The dashboard counts events over 24 hours, excluding heartbeats. It shows the latest 500 per site and the latest 500 admin records. Filters and reports work within those lists. Browser logging stops once a daily file exceeds 16 MiB. Daily files older than seven UTC calendar days are periodically removed on write. Admin and evidence logs have no automatic expiry. Configure access, retention and storage monitoring before production.
- Website load shows tracked page views in the last 15 minutes. Open it for one-minute buckets and host load where available. Host load can include other workloads.
- Create PDF applies current filters. IP addresses, file paths and screenshots are optional. Review free-text evidence separately for personal information. Reports use the preview page images, so text is not selectable.

## Local verification

Run php tests/review.php for the journey, duplicate, comparison and improvement lifecycle checks.

With PHP 8.3, Chrome, Node and Playwright available, run node tests/admin-browser.cjs from the repository root with STAGING_ADMIN_PIN set to a disposable test value. PLAYWRIGHT_MODULE can point to playwright-core. The test starts a loopback server on port 18773 and uses a new temporary directory for test records.

## Staging storage

The PHP service uses THRUNOX_AUDIT_KEY to call the staging-audit Edge Function. Keep this random credential in the Render staging environment only. The matching digest is in the function. Never commit the key. Supabase service credentials stay in the function. Login and demo wallet sessions are unchanged.

The staging_records table accepts writes and reads through the server only. Row level security and revoked browser grants block public access. The private thrunox-staging-private bucket stores the audit archive, additional walkthroughs, screenshots and saved PDFs. File chunks are verified against SHA-256 before serving. Legacy screenshot IDs resolve to the same private archive. Retain the offline backup independently. Removing tracked files does not remove them from old Git revisions.

The dashboard reads a rolling 48 hours, bounded at 10,000 recent records. Journey details read up to 3,000 records before removing heartbeats and showing the latest 2,000 steps within 24 hours. The activity list displays 500 per site. Dashboard CSV summaries read the latest 10,000 rows per stream. View limits do not delete older staging data. Agree a retention policy before using personal data outside the demo.

For a cold-start test use a fresh THRUNOX_ACTIVITY_DIR with the same staging key. Verify the dashboard storage label, reopen a journey by browser ID and compare the downloaded PDF to its index hash. The local file backend remains available without a key outside Render staging. Public telemetry and activity endpoints still require request rate limits at the hosting edge before production traffic. Monitor function errors, object storage usage, database latency and PHP concurrency before increasing traffic. Test capacity with synthetic events in an isolated project.

## Browser activity retries

The shared tracker sends a fresh random eventId and matching Idempotency-Key for every browser action. It retries a network error, HTTP 408 or server error once with the same request. The staging API derives the database ID from that key, browser cookie, feature, action and tool. Supabase applies the unique event_id constraint atomically. A retry returns success without adding another journey step. Do not reuse a key for a different click. Requests without a key remain compatible but cannot be deduplicated reliably. A browser that closes before delivery can still lose an event.

This mechanism only retries the tracking POST. It does not repeat orders, sign-ins, document operations or other business requests. No historical activity is rewritten. Local preview uses a locked daily log. Run node tests/activity-retry.cjs with Chrome and Playwright to verify lost acknowledgments, concurrent deliveries and distinct repeated actions on the map.
