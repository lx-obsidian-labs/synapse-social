# Synapse AI Workspace Runtime

## Purpose

This layer provides tenant-isolated persistence for the dashboard's agent registry,
workflow definitions, workflow runs and step-level outputs. It is deliberately
separate from the browser extension's local agent state and from the NVIDIA
credential proxy.

## Current state

- The dashboard still uses Zustand persistence in the browser.
- The browser extension already contains the observe → plan → execute → verify
  agent loop and MCP/browser tool execution.
- Supabase already hosts the NVIDIA proxy Edge Function.
- The migration in `supabase/migrations/` creates the database foundation.
- The dashboard does not yet authenticate users or read/write these tables.
- No browser actions or MCP calls are exposed to the dashboard by this migration.

Do not describe the dashboard as cloud-synchronised until authentication and
client persistence are implemented and verified.

## Data model

| Table | Purpose |
| --- | --- |
| `agent_profiles` | Per-user agent names, specialties, instructions and enabled state |
| `workflow_definitions` | Per-user workflow templates and ordered step definitions |
| `workflow_executions` | Auditable execution records, input brief, status and summary |
| `workflow_execution_steps` | Per-step status, assigned agent, output and timestamps |

All four tables use Supabase Auth user IDs and row-level security (RLS). Composite
foreign keys prevent an execution step or workflow reference from crossing
workspace ownership boundaries. Provider credentials are not stored in these
tables.

## Database setup

The Supabase project referenced by the existing extension documentation is
`fvfrbxyrlonmucyvzppk`.

1. Confirm the intended Supabase project and take a database backup.
2. Apply `supabase/migrations/202612130001_workspace_runtime.sql` using the
   Supabase SQL Editor, or link the Supabase CLI to the project and run the
   migration through the CLI.
3. Verify all four tables have RLS enabled and that the policies are assigned
   only to the `authenticated` role.
4. Test with two separate authenticated users: each must only be able to read,
   insert, update and delete their own rows.
5. Do not use the Supabase service-role key in the browser or extension.

The migration is committed to the repository; it has **not** been applied to the
live Supabase project from this workflow.

## Required next implementation stages

1. Add Supabase Auth to the web app (sign-in, sign-out, session refresh and
   protected routes).
2. Replace browser-only Zustand persistence for agents, workflows and execution
   history with authenticated Supabase queries. Keep UI state local.
3. Add server-side execution records and idempotency keys before enabling
   resumable or retried runs.
4. Add an extension pairing handshake. The extension must explicitly identify
   its trusted dashboard origin; never accept arbitrary external messages.
5. Expose narrowly scoped browser-agent and MCP capabilities. Read-only status
   and connection discovery can be separate from action execution.
6. Require per-action confirmation for sensitive operations, and log the
   requesting user, agent, tool, target, approval and result.
7. Add rate limits, run budgets, cancellation and audit retention.

## Security boundaries

- Agent instructions are prompts, not permission grants.
- A workflow approval is not blanket consent for every external action.
- Browser and MCP execution must validate the active user, connection ownership,
  tool scope and approval state server-side or in the trusted extension UI.
- Never proxy arbitrary URLs or accept client-supplied provider credentials.
- Never expose Supabase service-role or NVIDIA API keys to the browser.
- The current NVIDIA proxy is a separate shared-key service. It needs
  authentication, abuse controls and usage limits before being used as a
  multi-tenant production execution gateway.
