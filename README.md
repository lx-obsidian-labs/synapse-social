# Synapse Social

**A social media planning, content creation and audience workflow workspace by LX Obsidian Labs.**

**Stage:** Active development / integration hardening.  
**Release posture:** Not yet represented as a production-ready subscription service. Live platform connections, publishing, billing and security controls require verification.

## Product direction

Synapse Social is being focused on the practical work of running social channels:

- **Brand workspace** — define the brand, niche, audience and voice.
- **Content studio** — create and refine captions, campaign concepts and platform-aware content with AI assistance.
- **Planning** — organise repeatable content and campaign workflows.
- **Audience inbox** — prepare and manage audience conversations when supported account integrations are connected.
- **Insights** — understand performance using verified platform data.
- **Channel connections** — manage authorised platform connections and permissions.

The dashboard must distinguish local/demo content from live account data. A generated draft is not a published post; a planned workflow is not a scheduled post; and sample analytics are not customer metrics.

## Current implementation boundaries

The repository contains a Next.js web workspace, a Manifest V3 browser extension, an MCP companion and NVIDIA model-routing code. The current web navigation includes content creation, inbox, analytics, AI, settings, network, workflows and agents.

The following are **not considered production-verified** based on the current implementation review:

- Live social account OAuth and permission scopes.
- Reliable publishing and scheduled publishing across supported platforms.
- Live inbox ingestion and reply delivery.
- Analytics ingestion and attribution.
- Subscription checkout, entitlement enforcement, metering and billing webhooks.
- Production security configuration, tenant isolation and end-to-end release acceptance.

Do not market these as working features until they pass documented tests against approved test accounts and live deployments.

## Subscription readiness gates

Before accepting recurring payments, complete and verify:

1. User authentication, account recovery and tenant isolation.
2. Secure platform OAuth, token encryption, revocation and least-privilege scopes.
3. Server-side AI identity, model allowlisting, request limits, per-user quotas and usage accounting.
4. Subscription checkout, signed webhook handling, entitlement checks and cancellation/dunning behavior.
5. Usage visibility, plan limits and predictable AI cost controls.
6. Privacy notice, data retention/deletion process, support route and terms.
7. Automated checks plus manual production acceptance with commit, environment and test evidence.

## Repository documentation

- [Documentation index](docs/DOCS_INDEX.md)
- [Implementation status](docs/IMPLEMENTATION_STATUS.md)
- [Studio product specification](docs/SYNAPSE_STUDIO_PRODUCT_SPEC.md)\n- [Automation platform blueprint](docs/SYNAPSE_AUTOMATION_PLATFORM.md)
- [Architecture and integration audit](docs/architecture-and-integration-audit.md)
- [NVIDIA proxy security deployment](docs/nvidia-proxy-security-deployment.md)
- [Test and release checklist](docs/synapse-test-release-checklist.md)

## Local development

Install a compatible Node.js runtime and pnpm, then run:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Root scripts available for verification:

```bash
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm test:extension
```

These commands are defined in the root manifest. A command being present does not mean it has passed; record results against the exact commit and environment.

## Security and platform integrity

- Use only official platform APIs and authorised account connections.
- Respect platform terms, rate limits, user consent and permission scopes.
- Treat page content, messages and generated output as untrusted data.
- Keep provider and platform credentials server-side or in an appropriately protected credential store.
- Require user approval for publishing, sending messages and other consequential actions.
- Do not claim official platform endorsement.

## Maintainer

**LX Obsidian Labs** · [GitHub](https://github.com/lx-obsidian-labs) · [Website](https://www.lxobsidianportal.co.za) · [Contact](mailto:nathan@lxobsidianportal.co.za)

## License

Licensed under the [MIT License](LICENSE).
