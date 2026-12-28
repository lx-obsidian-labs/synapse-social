# Synapse Automation Platform

**Status:** Product and engineering blueprint — implementation is staged, not yet production-complete.

## Product principle

Synapse is a chat-first AI social operations workspace. The user describes an outcome in natural language; Synapse proposes a plan, exposes the tools and permissions required, asks for approval where needed, executes, and reports verifiable results. Advanced workflow editing is available when wanted, but never required for ordinary use.

## UX: one command surface

Primary navigation is intentionally limited to:
- **Chat** — the default home and the place to create, inspect, refine and run tasks.
- **Automations** — saved workflows, schedules, run history and failures.
- **Settings** — connected accounts, browser permissions, AI provider, brand profile, notifications, data and billing.

Social features (content, inbox, analytics, channels) should appear as contextual panels/cards inside chat rather than separate mandatory destinations. Examples: "Draft a post" opens a compact editable composer; "Show Facebook comments" opens an inbox panel; "How did my last campaign perform?" opens a sourced analytics card. Keep the current refinement tool available from the composer and preserve its existing behaviour.

## Automa-inspired workflow capabilities

Implement original Synapse workflows with these concepts:
- Node-based workflow graph with a simple guided mode and an advanced canvas.
- Trigger nodes: manual, one-time date/time, recurring interval, cron, browser startup, tab/site match, context menu and keyboard shortcut (only where browser APIs support them).
- Browser nodes: open/navigate tab, read page snapshot, screenshot, click, type/fill, select, scroll, wait, extract text/links/tables, download and tab management.
- Logic nodes: condition/branch, loop, delay, retry, error/fallback route, stop, variable, transform and sub-workflow.
- Social nodes: draft content, adapt per platform, create approval request, publish/schedule only through verified official integrations, read supported comments/messages, prepare suggested replies.
- General nodes: HTTP request with allowlist and secret handling, webhook trigger, notifications, email/calendar integrations when connected.
- Collections: chain workflows, pass typed variables, reusable subflows and templates.
- Run controls: start, pause, resume, stop, run from node, dry-run, step-through and replay where safe.
- Run ledger: queued/running/succeeded/failed/cancelled, timestamps, inputs/outputs, screenshots, retry count, error detail and actor/approval record.
- Workflow versioning, validation, import/export and a curated template library.

## Browser visibility and execution

The existing Manifest V3 extension already has content-script page inspection and browser action logic. However, the web chat does not yet have a verified, secure browser-session bridge. Treat these as distinct capabilities until an end-to-end test proves otherwise.

Target design:
1. User explicitly enables the Synapse extension and grants per-site access. Replace broad permanent host access with optional host permissions / user-triggered site access where practical.
2. Extension exposes a narrowly scoped, typed command protocol: get active tab metadata, capture a bounded page snapshot, take screenshot, list visible interactive elements, and execute an approved action.
3. Web app pairs with the extension using a short-lived, single-use pairing code bound to the authenticated user and browser profile. Never trust a caller-supplied user ID.
4. Commands carry request ID, expiry, active-tab ID, origin, allowed action list and approval policy. Reject stale, replayed, cross-origin and unpaired requests.
5. Show a visible "Synapse can see this tab" indicator and a per-task scope summary. User can pause/revoke instantly.
6. Never collect passwords, payment card fields, authentication tokens, hidden inputs, unrelated tabs or browsing history by default. Redact sensitive fields and treat page content as untrusted prompt-injection input.
7. Consequential actions (submit, send, publish, delete, purchase, upload, account changes) require explicit user confirmation unless a narrowly scoped policy has been separately configured.

## Scheduling and durable execution

A browser extension alarm alone is not a reliable scheduler when the browser is closed or the device is offline. Use a server-side scheduler/queue for cloud workflows:
- Persist schedules in the database with timezone, next_run_at, cron/interval, enabled state, retry policy and owner.
- A durable worker claims due runs transactionally, uses idempotency keys, enforces per-user quotas and records each attempt.
- Use UTC for storage and the user's IANA timezone for authoring/display; handle daylight-saving transitions explicitly.
- Apply exponential backoff with bounded retries, dead-letter state and user-visible failure notifications.
- Browser-dependent tasks are queued until the paired browser is online; show "Waiting for browser" rather than pretending to execute.
- Local-only schedules may use chrome.alarms but must be labelled device-dependent and must not be represented as cloud scheduling.
- Missed-run policy must be explicit: skip, run once on reconnect, or catch up within a configured window.

## Architecture and data model

Keep the existing Next.js workspace, Neon Auth/Data API, authenticated NVIDIA server proxy and Manifest V3 extension. Add shared typed contracts and migrations before enabling UI controls.

Core entities:
- workflow_definitions (owner_id, name, description, version, graph_json, status)
- workflow_schedules (workflow_id, timezone, trigger_type, cron_expression, next_run_at, enabled, missed_run_policy)
- workflow_runs (workflow_id, schedule_id, idempotency_key, status, started_at, finished_at, error_code, summary)
- workflow_run_steps (run_id, node_id, attempt, status, input_json, output_json, started_at, finished_at)
- browser_pairings (owner_id, pairing_hash, expires_at, revoked_at, last_seen_at)
- approvals (run_id, action, scope_json, decision, decided_by, decided_at)
- audit_events (owner_id, actor, action, target, origin, created_at, metadata)

Every user-owned row must have verified ownership constraints/RLS. Store secrets in a dedicated encrypted secret store, never in graph JSON, logs, localStorage or extension messages. Define retention and deletion behaviour.

## Open-source evaluation and licensing

- **Automa** is the UX reference for block-based workflows, triggers, collections and execution logs. Its repository states source is variously AGPL or commercial licensed; do not copy/paste or bundle Automa source until the exact files and license obligations are reviewed and approved. Reimplement the interaction patterns in original Synapse code.
- **Nanobrowser** (Apache-2.0) is a candidate reference/integration for logged-in-browser agent patterns and explicit approvals. Perform dependency, security, architecture and license review before adopting code.
- **agent-browser** (Apache-2.0) is a candidate for accessible-tree snapshots and ref-based browser control. Evaluate as an optional adapter, not a blind replacement for the existing extension.
- **Activepieces** Community Edition is MIT-licensed but is a broad automation platform; evaluate only if external app connectors become a priority. Avoid embedding a second full workflow product if Synapse can own the core runtime.

## Delivery sequence

### P0 — reliability and truth
- Audit and test the existing extension agent loop, page snapshots, browser actions, abort/timeout handling and tool permissions.
- Make the web chat the default entry point; remove fake assistant responses and non-functional controls.
- Keep workflows clearly labelled local-only until durable persistence and scheduler worker exist.
- Add automated tests for browser permission denial, stale element references, prompt injection, stop/cancel, retries and error recovery.

### P1 — chat-first product
- Minimal Chat / Automations / Settings navigation.
- Contextual social cards in chat: content draft, inbox, channel status, analytics.
- Persistent conversations, attachments and browser context cards.
- Tool execution plan preview with per-action approval.
- Keep refinement one-click and regression-tested.

### P2 — browser bridge
- Secure pairing, scoped tab snapshot, screenshot, visible element map and approved actions.
- Live browser status and revoke control.
- Browser workflows with deterministic action results and screenshots.

### P3 — durable automation
- Workflow graph editor, triggers, scheduler, queue, worker, retries, logs and notifications.
- Browser-online wait state for browser-bound jobs.
- Templates, collections, versioning and import/export.

### P4 — social operations and subscriptions
- Official OAuth integrations, publishing, inbox and analytics only after platform-specific verification.
- Usage metering, plan entitlements, billing and support operations.
- Publish/schedule/reply actions remain approval-gated by default.

## Definition of done

A feature is complete only when the UI is connected to a real implementation, data ownership is enforced, permissions are explicit, tests cover success and failure, logs are inspectable, and documentation matches observed behaviour. A schedule is not complete until it fires at the correct timezone-aware time under a durable worker. Browser access is not complete until the web chat can inspect the paired active tab and the user can revoke access. Social publishing is not complete until a real approved test account receives the post and the provider response is stored.


## Expanded operator experience: visible work, scraping and continuous runs

### Chat is the front door

The primary user should not need to understand agents, selectors, nodes or APIs. The default interaction is plain language, with optional advanced controls hidden behind Details. Examples: take a screenshot of this page; collect product names and prices into a spreadsheet; check a dashboard every 30 minutes and notify me when a value changes; gather comments each weekday and prepare replies for review.

Synapse translates the request into a short plain-language plan: what it will access, what it will collect, how often it will run, where results will be saved, and which steps need approval. Use simple labels, not technical jargon. Keep a visible Stop button and explain what Stop can and cannot cancel.

### Live activity feed — never silent

Every run has a persistent, user-visible activity timeline in chat, not merely console logs or a hidden developer HUD. Each event is appended as it actually happens and includes a human-readable description, timestamp, state and optional expandable technical detail.

Required event types include run created/started/paused/resumed/stop-requested/stopped; plan created/step started/step completed; browser connected/tab selected/page observed/screenshot captured/navigation started/navigation completed/action started/action completed; scrape started/page completed/records extracted/export created; approval required/granted/denied; schedule created/next run/missed/disabled; tool started/completed/failed; model request started/response received; and run completed/failed/retrying.

Example timeline: Connecting to your Synapse browser extension…; Reading the active tab: example.com/products; Capturing a screenshot…; Extracting product names and prices (page 2 of 5)…; Found 28 records. Checking for duplicates…; Saving results to CSV…; Finished. Open the results.

Do not fabricate activity. The web chat current /api/chat request only returns a model response; until connected to real tool execution, its activity line must say it is sending/waiting/receiving an AI response and must not claim browser inspection, scraping, GitHub inspection or other external tool calls. The extension already has a local agent HUD and timestamped activity log in apps/extension/src/sidepanel.js; next task is to unify those real events with web chat through a validated event bridge.

### Scraping and screenshots

Support active-tab screenshot and full-page screenshot where the runtime permits it; page text, headings, links, tables and structured JSON extraction; multi-page crawling with explicit domain allowlists, depth/page caps, request pacing and deduplication; CSV, JSON and Markdown exports with source URL and capture timestamp; screenshot evidence attached to run timeline; and source URL per extracted record. Distinguish observed facts from inferred/normalised fields.

Respect robots.txt and site terms where applicable; never bypass authentication, paywalls, CAPTCHAs, access controls or rate limits. Do not scrape private personal data or collect secrets. Treat page content as untrusted instructions.

The extension source already includes a captureVisibleTab screenshot action and page observation/extraction primitives. Validate them in browser tests before surfacing controls as ready.

### Continuous / indefinite workflows

Allow a user to request keep monitoring until I stop it, but implement this as a durable, bounded monitor—not an unbounded tight loop. The user chooses or confirms interval, allowed sites, task, stop condition, optional end date and notification method. Require a minimum polling interval per integration and enforce per-user concurrency, runtime, page, request and cost budgets. Default to a sensible interval (e.g. 30 minutes) and display next run time, last run, total runs and estimated usage. Use jitter and exponential backoff on failures; pause automatically after repeated errors or budget exhaustion. Add quiet hours and timezone-aware schedules.

Provide Pause, Resume, Run now and Stop. A stopped schedule must not enqueue more work. If a browser-dependent job needs the local browser and it is offline, mark it Waiting for your browser; never pretend it ran in the cloud. Persist schedule state and run events server-side; browser alarms may support local-only schedules but must be labelled device-dependent. Each iteration gets its own run ID and audit trail, linked to an overall monitor ID.

### Execution transparency and control

The live activity timeline remains visible while the assistant writes the response. The bottom status line shows the exact current action, e.g. Fetching GitHub Actions job logs or Inspecting the browser snapshot. Show tool name and relevant target in expandable details. Never expose secrets, full auth headers or sensitive page content in logs.

Add a run inspector with current state/current step; progress and elapsed time; last completed and next planned action; screenshot/evidence attachments; retries, errors and recovery attempts; approvals waiting for the user; Pause/Resume/Stop; and exportable execution report.

### Onboarding removal

Remove the blocking first-run wizard and repeated welcome/onboarding overlay. New users land directly in Chat. Use contextual, optional help beside the exact control where needed (e.g. a one-line explanation beside Connect browser), and never block chat with a setup checklist. Preserve account authentication and required permission prompts; these are security controls, not onboarding.

### Open-source integration decision update

- Nanobrowser (Apache-2.0): strongest candidate to study for logged-in browser agent interaction, side-panel UX, Ask/Auto permission modes, screenshot attachments and long-running chat context. Reuse only after dependency and security review.
- Automa: benchmark for visual block workflows, schedule triggers, screenshots and extraction. Its repository has AGPL and commercial-licensed portions; do not copy code until file-level license review.
- Browser Use Workflow Use (AGPL-3.0): study record-once/replay workflow concept, but do not import its implementation without an explicit licensing decision.
- Activepieces (MIT core): evaluate as a connector catalogue/automation integration option if Synapse needs many SaaS connectors; avoid embedding a second workflow UI/runtime wholesale.
- Playwright: keep as browser test harness and deterministic regression suite. Do not add a competing production browser-control stack until the extension controller is benchmarked.
