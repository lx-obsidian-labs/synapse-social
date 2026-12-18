# Synapse Social

Social media management / automation prototype (monorepo) by **LX Obsidian Labs**.

Synapse Social explores a chat-first workflow for managing social content and browser-assisted actions, combining a web app, browser extension, shared packages, and Supabase-backed components.

> **Status:** Prototype / active development. Feature claims should be treated as implementation-in-progress unless independently verified.

## What this demonstrates

- **Monorepo engineering:** pnpm workspaces across apps/packages/docs/scripts/supabase.
- **Product surface area:** web app + browser extension workflow.
- **Automation/AI exploration:** chat-driven assistant patterns, skills/tooling concepts, and optional local extraction integration.
- **Practical guardrails:** docs call out permissions, platform-policy, privacy, and verification concerns.

## Repository structure (root manifest)

- `apps/` — application workspaces (web/extension etc.)
- `docs/` — architecture, orchestration/UI review, skills library, integration notes
- `scripts/` — project scripts
- `supabase/` — backend/schema-related assets
- `packages/` (workspace pattern)

## Local development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Root scripts (from `package.json`): `build`, `lint`, `typecheck`, `test`, `test:extension`.

> Passing results were not re-established in this review; run and capture outputs before claiming verification.

## Optional Scraping integration

The project documents an optional local companion connection to upstream Scraping/MCP for HTTP fetch, JS-rendered browsing, and structured extraction. This is an optional local integration foundation, not a hosted always-on scraping service. See [`docs/scraping-integration.md`](docs/scraping-integration.md).

## Review notes (important)

- Inspect Manifest V3 permissions, host access, and message validation before distributing the extension.
- Verify social-platform authorization/compliance boundaries; no platform endorsement implied.
- Confirm auth, data access, RLS, credential handling, and retention behavior before real use.
- Treat roadmap items as planned unless backed by code/tests/demos.

## Good next evidence to add

- Source-backed feature matrix (implemented / experimental / planned)
- Screenshots or short demo video
- Reproducible test/build results per package
- Extension install + permission rationale
- Release packaging and changelog

Maintainer: [LX Obsidian Labs](https://github.com/lx-obsidian-labs) (Nathan Vilane) · vilanenathan@gmail.com
