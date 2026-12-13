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

The live database has these application tables:

- `agent_profiles`
- `workflow_definitions`
- `workflow_executions`
- `workflow_execution_steps`
- `ai_usage_windows`

The migration is stored in `neon/migrations/202612130001_synapse_core.sql`. It has been applied to the live `synapse` database. User-owned records reference `neon_auth."user"`; row-level security policies use Neon Data API's verified `auth.uid()` function. AI quota enforcement is a database function that verifies the caller's JWT user ID before incrementing counters.

## Runtime environment

Set these server-side values in the deployment environment (never commit real secrets):

```dotenv
NEON_AUTH_BASE_URL=https://ep-billowing-salad-avpzehk9.neonauth.c-11.us-east-1.aws.neon.tech/synapse/auth
NEON_AUTH_COOKIE_SECRET=generate-a-random-secret-with-openssl-rand-base64-32
NEON_DATA_API_URL=https://ep-billowing-salad-avpzehk9.apirest.c-11.us-east-1.aws.neon.tech/synapse/rest/v1
NVIDIA_API_KEY=your-server-side-nvidia-key
NVIDIA_MODEL=meta/llama-3.1-8b-instruct
```

Do not put the NVIDIA key, database password, or cookie secret in browser code, extension bundles, desktop resources, Git history, or `NEXT_PUBLIC_*` variables.

## Application integration status

The Neon project, Managed Better Auth integration, Data API, tables, RLS policies, and quota function are provisioned. The current Synapse web API still contains Supabase-specific authentication and REST calls. Before production or end-to-end testing, migrate the Next.js auth routes/session handling and workspace/quota API calls to the Neon SDK/Data API, update the environment template and CI/deployment secrets, and remove the obsolete Supabase function/migration dependency. Do not enable the old Supabase proxy in the extension.
