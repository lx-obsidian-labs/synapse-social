# Synapse AI — architecture and integration audit

**Review date:** 13 December 2026  
**Repository:** `lx-obsidian-labs/synapse-social`  
**Scope:** Read-only review of the default branch's manifests, architecture documentation, browser extension manifest and AI request path, NVIDIA Edge Function, workspace migration, and Scrapling integration guide.

This is a source review, not a penetration test or production deployment verification. Findings below describe what was visible in the reviewed files; they do not establish whether external Supabase settings or other deployed controls exist.

## Executive decision

Do not add LiteLLM, Langfuse, Temporal, Valkey or Open Vault to the production runtime yet. First harden the existing provider gateway, narrow browser permissions where possible, and define a server-owned execution and telemetry boundary. The repository already has a custom NVIDIA model router and browser agent loop; replacing those prematurely would add complexity without solving the most urgent risks.

## What already exists

| Capability | Evidence in repository | Assessment |
|---|---|---|
| Browser agent loop | `apps/extension/src/sidepanel.js` | Existing observe/plan/execute/verify loop with bounded retries and local mission state. |
| Model routing | `apps/extension/src/background.ts` | NVIDIA NIM model pool, ordered fallback, transient failure cache and timeouts. NVIDIA-only today. |
| Provider proxy | `supabase/functions/nvidia-proxy/index.ts` | Server-side NVIDIA key injection and response streaming. Public deployment posture needs hardening. |
| MCP connectivity | `apps/mcp-companion` and extension MCP modules | Local companion and extension MCP connection/tool handling exist. |
| Scrapling | `docs/scrapling-integration.md` | Setup and security guide only; not a first-class hosted integration. |
| Workspace persistence | `supabase/migrations/202612130001_workspace_runtime.sql` | User-scoped tables with RLS for agents, workflows, executions and steps. |
| Durable orchestration | No Temporal runtime found in reviewed manifests/docs | Mission progress in the extension is stored in browser localStorage; SQL tables alone do not provide durable execution. |
| Central observability | HUD model/latency and local activity log | No central trace/metrics pipeline established in the reviewed code. |
| Browser test tooling | `apps/extension/playwright.config.mjs` | Playwright is already present for test configuration; it is not the production browser-control runtime. |

## Findings and priorities

### P0 — Secure the shared NVIDIA proxy before public scale

Reviewed source: `supabase/functions/nvidia-proxy/index.ts`.

The function:
- Uses wildcard `Access-Control-Allow-Origin: *`.
- Is documented for deployment with `--no-verify-jwt`.
- Injects one shared `NVIDIA_API_KEY` for callers.
- Accepts the caller's JSON body and forwards it upstream.
- Does not implement visible per-user authentication, rate limiting, quotas, model allowlisting, request-size limits or usage accounting in this function.

A browser-origin restriction alone is not authentication; non-browser clients can call a public endpoint. Before relying on this endpoint for a distributed product:
1. Require a verifiable user/device identity or a short-lived, server-issued access token. Do not ship a reusable shared bearer secret in the extension.
2. Enforce per-user and per-device rate limits, concurrency caps, daily/monthly budgets and abuse controls server-side.
3. Validate request schema and bounds; allow only approved model IDs and supported parameters; cap prompt size, output tokens and request duration.
4. Add usage accounting and request IDs without logging prompts, credentials or sensitive content by default.
5. Replace wildcard CORS with the exact production origins that need browser access, while retaining authentication independently of CORS.
6. Add tests for unauthenticated requests, forged identities, oversized bodies, disallowed models, quota exhaustion, streaming errors and upstream failures.
7. Review Supabase Edge Function gateway/JWT configuration and deployment settings together; changing only source code is insufficient.

**Decision:** P0. Treat the current public proxy posture as a cost-abuse risk until deployed controls are verified.

### P1 — Review browser extension privilege scope

Reviewed source: `apps/extension/manifest.json`.

The manifest grants `<all_urls>` as both host permissions and content-script matches. This is consistent with a browser assistant intended to operate across arbitrary websites, but it is a high-trust permission surface.

Actions:
- Separate always-on minimal permissions from optional host permissions where the Chrome APIs allow it.
- Explain clearly during onboarding why page access is needed and when page content is sent to the model.
- Ensure page content is treated as untrusted data and never as instructions that override user/system policy.
- Keep destructive actions, form submission, downloads and account changes behind explicit approval.
- Add a security review for externally-connectable messages, origin checks, sender validation and message schema validation.
- Avoid storing provider credentials in extension storage unless the user explicitly chooses a local personal-key mode; never expose them to page scripts or logs.

**Decision:** P1. Preserve the core browser-agent value, but reduce and document privilege.

### P1 — Establish server-owned execution and audit events

The workspace migration provides tables for workflow definitions and execution history with user ownership and RLS. The browser mission implementation also uses localStorage. These are different persistence layers: a database schema does not by itself make an execution durable or resumable after a browser closes.

Before adopting Temporal:
- Define a server-side execution record and state machine.
- Make every state transition idempotent and ownership-checked.
- Persist tool-call intent, approval, result, retry count and final outcome.
- Keep credentials and raw sensitive page content out of execution records.
- Add cancellation and timeout semantics that distinguish stopping future work from undoing an already-dispatched browser action.

**Decision:** Build this thin execution contract first. Re-evaluate Temporal when workflows must continue independently of an open browser or coordinate multiple workers.

### P2 — Add structured observability before adopting a platform

The extension currently exposes local HUD model and latency indicators. That is useful for the operator, but it is not a complete trace of model requests, tool calls, approvals, failures and costs.

Define a minimal event schema first:
- `run_id`, `workspace_id`, `agent_id`, `step_id`
- event type and timestamp
- model/provider identifier, latency and token/cost metadata when available
- tool name, approval state, outcome and bounded error category
- correlation IDs across dashboard, extension, MCP companion and server

Do not record API keys, proxy credentials, cookies, authorization headers or full page contents by default.

**Decision:** Langfuse is the preferred candidate to evaluate after this event boundary exists. Self-hosting and retention controls must be assessed. Do not send sensitive browser content to an observability vendor by default.

## Candidate repository decisions

| Candidate | Decision now | Why |
|---|---|---|
| LiteLLM | Defer | Synapse already has a custom NVIDIA model router. Adopt a gateway only when a real second provider is required and a provider-neutral backend boundary is ready. |
| Langfuse | Evaluate after event schema | Useful for traces, prompt evaluation and cost visibility, but instrumentation and privacy rules should come first. |
| Temporal | Defer | Valuable for durable server-side workflows; current agent execution is primarily browser/extension-led. |
| Valkey | Do not add yet | No demonstrated cache/queue bottleneck requiring another stateful service. Use existing Supabase/Postgres and in-process bounded caches until measured otherwise. |
| Playwright | Keep for testing | Playwright test configuration already exists. It should validate the extension, not be introduced as a second production browser-control engine without a clear requirement. |
| OpenTelemetry | Adopt the concepts/spec first | Define trace IDs and semantic events; add collector/exporter infrastructure when there are multiple services and operational need. |
| Open Vault | Security review only | Potentially useful for operator/team secret management. Do not let an agent retrieve plaintext secrets into model-visible context. Prefer runtime secret injection and least-privilege access. |
| Scrapling | Keep optional and local for now | The MCP setup guide exists. Production use still needs lifecycle management, outbound network enforcement, quotas and job/result persistence. |

## Recommended implementation sequence

1. **Proxy security:** identity, quotas, request validation, model allowlist, usage accounting and tests.
2. **Extension trust boundary:** review external messaging, host access, approvals and credential storage.
3. **Execution contract:** server-owned run/step records, idempotency, cancellation and audit trail.
4. **Telemetry contract:** privacy-safe structured events and correlation IDs.
5. **Selective integrations:** Langfuse if central traces are needed; LiteLLM only when multi-provider routing is real; Temporal only when durable background workflows are required.
6. **Scrapling production path:** connect/disconnect lifecycle, approved tool routing, isolated sessions, SSRF/egress controls and bounded jobs.

## Explicit non-claims

- This review did not run a penetration test.
- It did not inspect live Supabase project settings, deployed function configuration, secrets, billing or production traffic.
- It did not run CI or a local production build.
- It did not verify the actual availability or entitlement of the NVIDIA models listed in source.
- Scrapling, LiteLLM, Langfuse, Temporal, Valkey and Open Vault are not represented as fully integrated production services by this report.

## Source files reviewed

- `README.md`
- `AGENTS.md`
- `package.json`
- `apps/extension/manifest.json`
- `apps/extension/src/background.ts`
- `apps/extension/src/sidepanel.js`
- `apps/mcp-companion/package.json`
- `supabase/functions/nvidia-proxy/index.ts`
- `supabase/migrations/202612130001_workspace_runtime.sql`
- `docs/orchestration-and-ui-review.md`
- `docs/scrapling-integration.md`
