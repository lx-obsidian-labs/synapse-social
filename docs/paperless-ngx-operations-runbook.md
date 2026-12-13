# Paperless-ngx deployment and operations runbook

This is the target operational design, not evidence of a running service.

## Topology

For each LX-hosted customer workspace, provision one isolated Paperless-ngx stack:
- Paperless web/API on a private network;
- PostgreSQL database;
- protected Redis-compatible broker (Valkey is supported upstream);
- tenant-specific media, data, consume and export volumes;
- private Synapse connector;
- TLS reverse proxy only for explicitly approved administration access.

Do not expose database, broker, consume directory or internal API ports publicly. For customer-managed instances, connect through a server-side adapter with strict URL and egress validation.

## Configuration baseline

- Pin an explicit Paperless release tag or immutable image digest.
- Set tenant timezone and OCR languages deliberately.
- Use PostgreSQL for hosted multi-user/high-throughput deployments.
- Protect Valkey/Redis with authentication and private network rules.
- Use strong unique database, broker and admin credentials.
- Create a dedicated least-privilege Paperless API account for Synapse; do not use the superuser for normal connector operations.
- Store API tokens only in the Synapse server-side credential vault.
- Configure trusted hosts, CSRF and allowed origins for exact domains.
- Keep admin UI and API private; CORS is not authentication.

## Storage and backups

Back up database and media together, plus required Paperless data/configuration. Use tenant-specific encryption keys and backup destinations. Keep an immutable/offsite copy. Define retention, RPO and RTO contractually. Complete a restore drill before production onboarding and after major upgrades.

## Upgrade procedure

1. Review upstream release notes and breaking changes.
2. Verify backup freshness and restore readiness.
3. Pin and pull the target image in staging.
4. Run migrations and OCR/consumer smoke tests.
5. Verify API authentication, upload, search, download and task processing.
6. Upgrade one canary tenant before fleet rollout.
7. Monitor worker failures, queue depth, latency and disk growth.
8. Roll back using a version-compatible backup procedure if integrity checks fail.

## Monitoring

Track web/API health, database and broker availability, queue depth, OCR duration/failure rate, API latency/error rate, disk capacity, backup age, restore-test age and certificate expiry. Do not log document text or secrets.

## Incident response

For suspected cross-tenant access or credential exposure: disable the connector, revoke its Paperless API token, preserve audit metadata, assess affected workspaces and document references, rotate credentials, verify isolation and notify affected customers under the incident policy. Preserve evidence during investigation.

## Upstream references

- Installation: https://docs.paperless-ngx.com/setup/
- Configuration: https://docs.paperless-ngx.com/configuration/
- REST API and object permissions: https://docs.paperless-ngx.com/api/
