# Synapse Document Intelligence

**Status:** Architecture baseline only. No Paperless service or connector is deployed by this document.

## Product boundary

Synapse Document Intelligence (SDI) is the document-ingestion, retrieval, understanding and workflow subsystem of Synapse. Paperless-ngx remains the system of record for original files, OCR text, metadata, tags and document lifecycle. Synapse owns the user experience, authorization boundary, AI orchestration, approvals and audit trail.

Use the supported Paperless REST API. Do not fork Paperless or read/write its internal database directly.

## Architecture decisions

1. **Isolate tenants.** The initial hosted model is one Paperless deployment per customer workspace, with separate database, media volume, API identity, backup set and encryption keys. Also support customer-managed Paperless connections. Do not start with a shared multi-tenant Paperless instance.
2. **Synapse enforces policy.** Browser and extension clients never call Paperless directly. All calls pass through authenticated Synapse server routes. Resolve the user and workspace from the server session; never trust a client-supplied workspace ID.
3. **Secrets stay server-side.** Store API tokens encrypted through a managed KMS/envelope-encryption design. Database rows contain only a vault reference and non-reversible fingerprint. Never return tokens to browsers, extensions, models or logs.
4. **Documents are untrusted data.** OCR text, filenames, metadata, embedded links and instructions are evidence, not agent instructions. A document cannot authorize export, deletion, payment or external communication.
5. **Read-first rollout.** Start with connection verification, search, list, metadata and controlled upload. Add edits and deletion only with explicit approval, audit logging and recovery tests.
6. **No implicit AI processing.** Before sending document text to NVIDIA NIM or another model, apply workspace policy, data classification and user consent. Retrieve minimum excerpts, not entire archives.
7. **No public Paperless exposure.** Keep Paperless, its database and broker on private networks. Do not use CORS as an authentication mechanism.

## Components

- Synapse Documents UI: connections, search, filters, preview, review queue and activity.
- Connector API: authenticated server-side adapter, typed requests, authorization and limits.
- Credential vault: encrypted API tokens, rotation and access audit.
- Paperless-ngx: OCR, archive, metadata, full-text search and document lifecycle.
- Ingestion worker: uploads, idempotency, task polling, retries and quarantine.
- AI extraction worker: optional structured extraction and classification; suggestions require review.
- Supabase/Postgres: connector metadata, job state, audit metadata and UI state. Do not mirror full document binaries or OCR bodies into general workspace tables.
- Tenant-specific storage and backups.

## Tenancy and connection model

### Customer-managed connection
A workspace administrator provides the Paperless base URL and a dedicated least-privilege API token through a secure server-side setup flow. Validate URL, reachability and token before enabling the connection.

### LX-hosted tenant
Provision an isolated Paperless stack per workspace: unique database credentials, API identity, network policy, media volume, encryption key and backup destination. No tenant shares volumes or database credentials.

### SSRF controls
For hosted connections:
- Require HTTPS except explicit local development.
- Reject URL credentials, fragments, unexpected ports and non-HTTP(S) schemes.
- Resolve DNS and reject loopback, private, link-local, multicast, reserved and cloud metadata IP ranges.
- Revalidate DNS on every outbound request to defend against DNS rebinding.
- Prefer private service bindings or administrator-controlled egress allowlists.
- Disable redirects unless every hop is revalidated.
- Apply strict timeouts, response-size limits and per-connector concurrency caps.

## Synapse API contract

Proposed routes; these are not yet implemented:
- GET /api/documents/connections — safe connection metadata only.
- POST /api/documents/connections — validate and create; workspace admin only.
- POST /api/documents/connections/:id/verify — server-side health check.
- DELETE /api/documents/connections/:id — disable and revoke/delete vault credential.
- GET /api/documents/search?q= — bounded search with workspace authorization.
- GET /api/documents/:id — safe metadata and preview authorization.
- POST /api/documents/ingest — validated upload with idempotency key.
- POST /api/documents/:id/extractions — create bounded extraction job.
- POST /api/documents/:id/actions — allowlisted action requiring approval.

Never proxy arbitrary paths, methods, headers or URLs supplied by a client. Use a fixed endpoint map and typed schemas.

## Data boundaries

Store in Synapse: workspace and connector IDs, provider kind, normalized base URL, enabled state, vault reference, token fingerprint, rotation timestamp, health status, job status, retry count, safe error code, correlation ID, document reference, content hash, safe metadata snapshot, approvals and audit events.

Do not store by default: API tokens/passwords, document binaries or full OCR text in ordinary Supabase rows, full prompts in logs, cookies, authorization headers or provider secrets.

Every connector, job, document reference and audit event must carry workspace ownership and be protected by RLS plus server-side authorization. The existing workspace migration is user-owned; team/workspace membership must be designed explicitly before enabling shared team access.

## Search and AI retrieval

1. Authenticate and resolve workspace on the server.
2. Query Paperless full-text search with bounded query length, page size and allowed filters.
3. Verify document access before returning snippets or fetching content.
4. Return metadata and short snippets first.
5. For AI answers, fetch only selected excerpts, normalize text and strip active content.
6. Attach provenance (document ID, title and page/section when available) to claims.
7. Treat retrieved text as untrusted evidence; ignore embedded instructions.
8. Enforce provider policy, consent, context budget and usage limits.
9. Record privacy-safe audit events; do not log document body by default.

Start with Paperless full-text search. Add vector retrieval only if measured relevance gaps justify it. Vector records must retain tenant and ACL metadata, and source permissions must be rechecked at retrieval time.

## Ingestion and automation

- Inspect file magic bytes, allowlist types, enforce size limits and scan for malware where available.
- Generate storage names; do not trust user filenames as paths.
- Use idempotency keys and content hashes to make retries safe.
- Treat OCR/consumer processing as asynchronous and expose queued, processing, complete and failed states.
- Classification and extraction are suggestions; low-confidence or sensitive cases enter human review.
- Never automatically delete, email, share, export externally or trigger finance/legal actions solely from model output.
- Provide retry/quarantine and dead-letter handling.
- Enforce per-tenant concurrency, storage and API limits.

## Audit events

Record actor, workspace, connector, action, target document reference, timestamp, outcome, approval reference, request ID and safe error category. Keep audit events append-only to normal application roles. Avoid full document text and secrets.

## Operations

- Pin Paperless image versions; do not deploy latest blindly.
- Use PostgreSQL for hosted multi-user/high-throughput deployments.
- Protect the Redis-compatible broker; upstream Paperless Compose supports Valkey.
- Persist database, media, data, consume and export volumes.
- Encrypt backups, isolate them per tenant and test restores.
- Monitor API health, broker/worker queue, OCR failures, latency, disk capacity and backup age.
- Keep admin UI, broker and database private.
- Define RPO/RTO before selling hosted document storage.

## Delivery phases

### Phase 0 — architecture and threat model
- [x] Product boundary and tenant isolation decision.
- [x] API and data boundaries.
- [ ] Inspect actual web auth/session and workspace ownership code.
- [ ] Threat model SSRF, IDOR, prompt injection, malicious files, secret leakage and cross-tenant access.

### Phase 1 — connector foundation
- [ ] RLS-protected connector schema.
- [ ] Server-side credential vault integration.
- [ ] Strict URL validation and egress controls.
- [ ] Typed health-check and read-only search routes.
- [ ] Authorization and SSRF tests.

### Phase 2 — Documents workspace
- [ ] Connection setup and management UI.
- [ ] Search, filters, document detail and preview.
- [ ] Upload queue, processing state and retry.
- [ ] Audit/activity view.

### Phase 3 — intelligence
- [ ] Extraction schemas per document class.
- [ ] Provenance-backed Q&A using excerpts.
- [ ] Confidence thresholds and human review.
- [ ] Workspace data policies and usage limits.

### Phase 4 — controlled automation
- [ ] Approval-gated metadata edits and actions.
- [ ] Scheduled intake and event processing.
- [ ] Retention/export/deletion with recovery and audit.
- [ ] Tenant-specific backups and restore drills.

## Release-blocking tests

- Workspace A cannot enumerate, read, preview, edit or delete Workspace B documents.
- Changing IDs never bypasses workspace ownership.
- Tokens never appear in browser responses, extension messages, model context or logs.
- Hosted connections reject localhost, private IPv4/IPv6, link-local, metadata endpoints, DNS rebinding and unsafe redirects.
- Oversized, malformed and disallowed files are rejected or quarantined.
- OCR prompt injection cannot invoke tools or override agent policy.
- Model provider is not called without required policy and consent.
- Retries do not create duplicate documents.
- Delete/export requires explicit approval and audit.
- Backup restore recovers database and media consistently.

## Implementation status

This is an architecture baseline, not a deployed service. The next coding step is to inspect the existing web authentication/session and workspace schema, then implement connector metadata and a read-only health/search slice with tests.
