# NVIDIA proxy security deployment

## What changed

The NVIDIA proxy now requires a real Supabase Auth access token in `Authorization: Bearer <user-access-token>`. It independently validates the token against Supabase Auth and derives the user ID from the validated response; it never trusts a user ID supplied by the client.

The proxy also:
- restricts requests to an explicit model allowlist;
- caps JSON request size at 64 KB, messages at 40 and output tokens at 4,096;
- validates generation parameters and accepted request fields;
- applies per-user fixed-window quotas (20 requests/minute and 500/day);
- fails closed if authentication or quota enforcement is unavailable;
- returns generic upstream errors rather than echoing provider response bodies or internal exception text;
- uses an explicit origin allowlist for browser CORS.

## Required deployment steps

1. Back up the Supabase project.
2. Apply `supabase/migrations/202612130002_nvidia_proxy_security.sql`.
3. Set Supabase Function secrets:
   - `NVIDIA_API_KEY` — NVIDIA provider key.
   - `SUPABASE_SERVICE_ROLE_KEY` — service-role key used only by this Edge Function for the quota RPC. Never put it in the web app, extension, or source control.
   - `ALLOWED_ORIGINS` — comma-separated exact dashboard origins, for example `https://lxobsidianportal.co.za,https://www.lxobsidianportal.co.za`.
4. Deploy with the default JWT verification enabled:
   `supabase functions deploy nvidia-proxy`
5. Do **not** deploy with `--no-verify-jwt`.
6. Test unauthenticated, expired-token, disallowed-origin, malformed JSON, unknown model, oversized body, invalid parameters, rate-limit and valid streaming requests.

## Client integration requirement

The Edge Function now rejects requests without a Supabase user access JWT. The existing browser extension's shared-proxy call path currently sends no user JWT. Therefore, do not switch public extension builds to this proxy until the authenticated extension-session handoff is implemented and tested. Until then, users can use their own NVIDIA key locally; the key must not be baked into the extension build.

The web app currently stores its Supabase access token in an HttpOnly cookie. Do not weaken that cookie or expose the token through a public endpoint just to make the extension work. The correct next implementation is a short-lived, origin-checked extension handoff initiated by the authenticated dashboard, with explicit user approval and no long-lived token persisted in extension storage.

## Quota semantics and limitations

The database RPC atomically enforces request counts per authenticated user. These are request-count limits, not token-spend budgets. They do not guarantee a monetary ceiling because request sizes and provider model prices vary. Add provider-reported token usage and cost accounting before enabling paid shared access.

The quota table should be pruned periodically. The SQL comment describes a daily maintenance option; no scheduler is installed by this migration.
