# Synapse Document Connector — API and security contract

Proposed internal contract; route implementations do not yet exist.

## Authentication and authorization

- Every route requires an authenticated Synapse session.
- Resolve user identity and workspace membership on the server.
- Require workspace roles: owner/admin for connection management; member/read for search and viewing; editor for uploads and metadata edits.
- Verify the connector belongs to the resolved workspace on every request.
- Never trust workspace, user, connector or Paperless document IDs supplied by the browser without ownership checks.
- Apply CSRF protection to cookie-authenticated mutations.
- Rate-limit by user, workspace and connector.

## Credential handling

A connector record contains only a vault reference and a non-reversible token fingerprint. Secret material is retrieved server-side at request time, scoped to the connector, and never serialized to the client. Support token rotation and immediate disable/revocation. Prefer a dedicated Paperless API token over password-based login.

## Initial request limits

- Search query: 1–500 characters.
- Page size: 1–50.
- Upload: initial maximum 25 MiB, configurable by plan.
- Initial accepted formats: PDF, PNG, JPEG, TIFF and plain text. Add Office formats only after parser and malware-scanning review.
- Connection timeout: 5 seconds.
- Search/metadata read timeout: 30 seconds.
- Initial maximum concurrency: 5 requests per connector.
- Disable redirects unless every hop is revalidated.
- Bound response size; never download document binaries for list/search calls.

These are conservative starting defaults, not capacity commitments. Enforce them server-side.

## Fixed upstream endpoint map

The adapter may call only explicitly implemented Paperless endpoints, such as:
- GET /api/ or a versioned schema endpoint for capability verification;
- GET /api/documents/ for paginated list/search;
- GET /api/documents/{id}/ for authorized metadata;
- GET /api/documents/{id}/download/ for explicitly authorized preview/download;
- POST /api/documents/post_document/ for upload when supported by the deployed API version;
- GET /api/tasks/ for bounded task status polling.

Confirm exact endpoints and API version against the deployed Paperless release. Never provide an arbitrary path proxy.

## Safe error model

Return stable codes only: CONNECTION_DISABLED, CONNECTION_UNAVAILABLE, UPSTREAM_TIMEOUT, UPSTREAM_REJECTED, DOCUMENT_NOT_FOUND, ACCESS_DENIED, INVALID_REQUEST, RATE_LIMITED and PROCESSING_FAILED. Never return upstream authorization headers, token values, internal hostnames or raw stack traces.

## Audit fields

event_id, workspace_id, connector_id, actor_user_id, action, target_type, target_ref, approval_id, request_id, outcome, error_code and created_at. Avoid full document content and credentials.

## Idempotency

Mutating requests require an idempotency key scoped to workspace, actor and operation. Persist request hash and terminal result. Reusing a key with a different body returns conflict. Do not retry non-idempotent uploads blindly; deduplicate using content hash and connector identity.

## Human approval

Require explicit confirmation for:
- changing tags, correspondent, document type or custom fields;
- bulk operations;
- exporting or sharing externally;
- deleting, trashing or permanently removing documents;
- sending documents or extracted information to third-party services;
- triggering downstream finance, legal, HR or compliance workflows.

Approval is bound to a specific action, target document set, connector, actor and expiry. It cannot be reused for a different operation.
