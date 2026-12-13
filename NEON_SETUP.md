# Synapse AI — Neon backend

Synapse's dedicated Neon project is provisioned under the LX Obsidian Labs organization.

## Infrastructure

- Project: `synapse-ai`
- Project ID: `bold-firefly-57824336`
- Region: `aws-us-east-1`
- PostgreSQL: 17
- Database: `synapse`
- Default branch: `main`
- Branch ID: `br-spring-dream-avznjeqw`
- Managed Auth: Neon Managed Better Auth
- Auth URL: `https://ep-billowing-salad-avpzehk9.neonauth.c-11.us-east-1.aws.neon.tech/synapse/auth`
- JWKS URL: `https://ep-billowing-salad-avpzehk9.neonauth.c-11.us-east-1.aws.neon.tech/synapse/auth/.well-known/jwks.json`
- Data API: `https://ep-billowing-salad-avpzehk9.apirest.c-11.us-east-1.aws.neon.tech/synapse/rest/v1`

## Schema

The live database contains:

- `agent_profiles`
- `workflow_definitions`
- `workflow_executions`
- `workflow_execution_steps`
- `ai_usage_windows`

The schema is versioned in `neon/migrations/202612130001_synapse_core.sql`. User-owned records reference `neon_auth."user"`; RLS policies use the JWT identity exposed by `auth.uid()`. The `consume_ai_quota(uuid)` function verifies the authenticated subject before incrementing the 20-per-minute and 500-per-day counters.

## Runtime environment

Configure these values in the server-side deployment environment. Never commit real secrets or expose provider credentials in client bundles.

```dotenv
NEON_AUTH_BASE_URL=https://ep-billowing-salad-avpzehk9.neonauth.c-11.us-east-1.aws.neon.tech/synapse/auth
NEON_DATA_API_URL=https://ep-billowing-salad-avpzehk9.apirest.c-11.us-east-1.aws.neon.tech/synapse/rest/v1
NVIDIA_API_KEY=your-server-side-nvidia-key
NVIDIA_MODEL=meta/llama-3.1-8b-instruct
```

The web API does not need a database owner password: it obtains a short-lived JWT from Neon Managed Auth and uses that token with the Neon Data API. The NVIDIA key remains server-side.

## Application integration

The Next.js server routes now use Neon:

- `/api/auth` proxies email sign-in, sign-up, session validation and sign-out to Neon Managed Better Auth. The opaque session cookie is kept HttpOnly on the Synapse origin.
- `/api/workspace` reads and writes agent profiles, workflow definitions and execution history through the Neon Data API using the user's short-lived Auth JWT. RLS remains the final ownership boundary.
- `/api/chat` and `/api/generate` consume the per-user Neon quota before calling NVIDIA. Provider credentials are not sent to the browser.
- `src/lib/server-session.ts` obtains the current user's JWT from Neon Auth for protected server operations.

The auth proxy forwards the current Synapse origin to Neon Auth. Localhost is enabled on the Neon branch for development. Before production sign-in, add the exact deployed HTTPS application origin to Neon Auth's trusted origins and set the corresponding environment variables in the hosting platform. Do not use wildcard origins.

## Release gates still outstanding

1. Set the server environment variables above in the actual hosting environment.
2. Add the deployed HTTPS origin to Neon Auth's trusted origins.
3. Run sign-up, sign-in, session refresh, sign-out, workspace CRUD, cross-account isolation, quota-limit and NVIDIA integration tests against the deployed application.
4. Verify the current GitHub Actions typecheck and production build.
5. Configure the repository variable `SYNAPSE_APP_URL` with that same HTTPS deployment URL before building the Tauri Windows installer.

The Neon project and schema are provisioned, and the Next.js API code has been migrated. The migration is not considered production-complete until the environment is configured and the end-to-end tests above pass.
