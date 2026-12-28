# Synapse Social — Documentation Index

**Stage:** Active development / integration hardening  
**Verification:** Source review and documented CI gates exist; production security and release acceptance remain incomplete.

## Product and experience
- [Studio Product Specification](SYNAPSE_STUDIO_PRODUCT_SPEC.md) — product direction and competitive experience specification.\n- [Automation Platform](SYNAPSE_AUTOMATION_PLATFORM.md) — chat-first UX, Automa-inspired workflows, browser pairing, scheduling architecture, safety and delivery phases.
- [Orchestration and UI Review](orchestration-and-ui-review.md) — current extension orchestration and UI review.
- [Skills Library](skills-library.md) — skill system and authoring guidance.

## Architecture and integrations
- [Architecture and Integration Audit](architecture-and-integration-audit.md) — source review and prioritized findings.
- [Browser Engine Integration](browser-engine-integration.md) — browser execution integration.
- [Workspace Runtime](workspace-runtime.md) — workspace execution model.
- [Workspace and Browser Bridge Setup](workspace-and-browser-bridge-setup.md) — local bridge setup.
- [Document Connector Contract](synapse-document-connector-contract.md) — document integration contract.
- [Document Intelligence Architecture](synapse-document-intelligence-architecture.md) — planned document intelligence boundaries.
- [Scrapling Integration](scrapling-integration.md) — optional local extraction integration.
- [Paperless-ngx Operations](paperless-ngx-operations-runbook.md) — deployment/operations runbook.

## Security and release
- [NVIDIA Proxy Security Deployment](nvidia-proxy-security-deployment.md) — auth, quotas, deployment constraints and client handoff.
- [Test and Release Checklist](synapse-test-release-checklist.md) — automated gates and manual acceptance.
- [Implementation Status](IMPLEMENTATION_STATUS.md) — evidence-based capability and release state.

## Status vocabulary
- **Implemented:** source code exists.
- **Integrated:** end-to-end flow is connected.
- **Verified:** exact checks passed for a named commit/environment.
- **Released:** distributed to intended users.
- **Planned:** documented future capability only.

Do not infer deployment, security or production readiness from documentation or a successful build alone.
