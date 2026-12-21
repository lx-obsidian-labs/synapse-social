# Synapse Social

**Social media automation and management tooling | LX Obsidian Labs**

**Stage:** Active development / integration hardening.  
**Verification:** Source and architecture/security documentation reviewed; production integrations and security controls still require independent verification.

## Documentation\n\n- [Documentation index](docs/DOCS_INDEX.md)\n- [Implementation status](docs/IMPLEMENTATION_STATUS.md)\n- [Studio product specification](docs/SYNAPSE_STUDIO_PRODUCT_SPEC.md)\n- [Architecture and integration audit](docs/architecture-and-integration-audit.md)\n- [NVIDIA proxy security deployment](docs/nvidia-proxy-security-deployment.md)\n- [Test and release checklist](docs/synapse-test-release-checklist.md)\n\n## Purpose and scope

Synapse Social explores a web application and browser-extension workflow for social media management, AI assistance and automation. The repository's existing product roadmap mentions Facebook Page management, analytics and content generation. **Roadmap features are not automatically implemented features.**

## Repository structure

The checked-in root manifest declares a pnpm workspace with `apps/`, `docs/`, `scripts/` and `supabase/` directories. Inspect each workspace package for actual runtime requirements and extension capabilities.

## Local development

For the 1.4 chat-first extension test build, see the [orchestration and UI review](docs/orchestration-and-ui-review.md), [Skills Library guide](docs/skills-library.md)
and [extension installation instructions](apps/extension/INSTALL.md).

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

These commands are defined in the root manifest; **passing results have not been established in this review**.

## Optional web extraction engine\n\nSynapse can connect to the upstream [Scrapling](https://github.com/D4Vinci/Scrapling) MCP server through the local companion for HTTP fetching, JavaScript-rendered browsing and structured extraction. See [Scrapling integration and security guide](docs/scrapling-integration.md). This is an optional local integration foundation; it is not yet a hosted, always-on scraping service.\n\n## Architecture and security review

- **Web:** Check authentication, data access, authorization and error states.
- **Browser extension:** Inspect Manifest V3 permissions, content scripts, message validation and host access before distribution.
- **AI integration:** Verify provider configuration, request limits, user consent and treatment of generated content.
- **Social platform access:** Confirm compliance with applicable platform policies and authorization boundaries. Never imply official platform endorsement.
- **Supabase:** Review schema migrations, row-level security and credential separation.
- **Privacy:** Document data collected from accounts/pages, retention and deletion behavior.
- **Testing:** Capture reproducible build, lint, typecheck and test results per package.

## Delivery milestones

1. Produce a source-backed feature matrix (implemented / experimental / planned).
2. Test the extension against supported browser versions using a dedicated test account.
3. Verify API permissions and social platform compliance.
4. Document screenshots, installation, release packaging and rollback.
5. Publish a case study only for demonstrated behavior and independently attributable work.

## Maintainer

**LX Obsidian Labs** · [Engineering portfolio](https://github.com/lx-obsidian-labs/lx-obsidian-labs) · [Contact](mailto:vilanenathan@gmail.com)
