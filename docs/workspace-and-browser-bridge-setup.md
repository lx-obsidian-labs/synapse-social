# Synapse AI workspace and browser bridge setup

## 1. Configure Supabase Auth and workspace persistence

The web app reads these server environment variables:

```env
SUPABASE_URL=https://fvfrbxyrlonmucyvzppk.supabase.co
SUPABASE_ANON_KEY=your-project-anon-or-publishable-key
```

Use the project's public anon/publishable key only. Never set the service-role key in the web app, browser, extension, or client build.

Configure the same project referenced by the existing extension. In Supabase:

1. Open the SQL Editor and review `supabase/migrations/202612130001_workspace_runtime.sql`.
2. Apply the migration to the intended project.
3. Confirm RLS is enabled on all four tables and policies target the authenticated role.
4. Configure email sign-up / confirmation in Authentication settings.
5. Add the deployed dashboard URL to Supabase Auth's allowed redirect/site URL settings if required by the project configuration.

The dashboard sign-in screen uses Supabase Auth password sign-in and sign-up. Agent profiles, workflow definitions and workflow history are synced through the authenticated user's JWT; database RLS remains the tenant boundary.

The migration has been committed but is not automatically applied to Supabase by GitHub Actions. Back up the project before applying it.

## 2. Pair the browser extension

The extension manifest and background worker currently permit dashboard requests only from:

- `https://lxobsidianportal.co.za`
- `https://www.lxobsidianportal.co.za`
- `http://localhost:3000`

If Synapse is hosted on another origin, add that exact origin to both `externally_connectable.matches` in `apps/extension/manifest.json` and `DASHBOARD_ORIGINS` in `apps/extension/src/background.ts`. Rebuild and reload the extension after changing either file. Do not use wildcard origins.

1. Build and load the extension from `apps/extension/dist`.
2. Open `chrome://extensions` and copy the Synapse AI extension ID.
3. Open the authenticated Synapse dashboard in Chrome or Edge.
4. Open Workflow Studio, paste the extension ID into Browser agent handoff, enter the task brief, and approve the workflow.
5. Keep the Synapse side panel open. Select **Send to browser agent**.
6. Review and confirm the mission in the Synapse side panel. Declining there prevents the browser agent from starting.

The extension ID is not a secret. The bridge validates the dashboard origin and request shape, and the extension asks for a second, local confirmation before starting the existing browser-agent loop.

## 3. Current boundaries

- The dashboard's AI-only workflow runner still generates text through the web AI endpoint.
- Browser-agent handoff sends the workflow instructions and brief to the existing extension's agent loop. It is a single browser mission, not a server-side distributed workflow scheduler.
- Browser actions and MCP calls remain governed by the extension's existing UI and confirmation logic.
- The bridge does not silently click, submit, post, send messages, or perform other irreversible actions. The agent may still request confirmation at the point of action.
- Workspace cloud sync stores agent definitions, workflow templates and execution summaries. It does not store provider credentials.
- The extension-to-dashboard connection currently requires the extension ID to be entered on each browser profile.
- Session refresh and production deployment configuration must be verified before broad rollout.

## 4. Validation checklist

- Sign up with a test account and confirm the email if enabled.
- Sign in, create an agent and workflow, then reload the dashboard.
- Confirm the records appear in Supabase under the authenticated user.
- Sign in as a second test user and verify the first user's rows are not visible.
- Pair the extension and test a harmless read-only browser task first.
- Confirm that a dashboard request is rejected from an origin not on the allowlist.
- Confirm that declining the side-panel prompt does not start the agent.
