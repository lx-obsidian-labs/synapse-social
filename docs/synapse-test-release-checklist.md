# Synapse test-release and acceptance checklist

## What is packaged

The automated extension workflow produces a Synapse AI browser extension ZIP and a separate experimental Synapse MCP companion ZIP. The Next.js dashboard is built and typechecked by the verification workflow. It is deployed separately and requires server environment configuration; it is not a self-contained desktop installer.

## Automated release gates

A test package is accepted only when web TypeScript typecheck and production build succeed; extension deterministic Node tests, build and Playwright UI tests succeed; the ZIP contains the Manifest V3 manifest and required runtime files at its root; ZIP integrity succeeds; the MCP companion passes Node syntax and ZIP integrity checks; and no NVIDIA provider key is embedded in the extension bundle.

## Required environment

Web server: SUPABASE_URL, SUPABASE_ANON_KEY (or supported public anon key), SUPABASE_SERVICE_ROLE_KEY (server-only for the shared AI quota RPC), NVIDIA_API_KEY (server-only; never prefix with NEXT_PUBLIC_). Apply the NVIDIA quota migration before enabling AI routes; these routes fail closed when quota enforcement is unavailable.

Supabase Edge Function: NVIDIA_API_KEY, SUPABASE_SERVICE_ROLE_KEY, ALLOWED_ORIGINS. Apply migrations in order, including workspace and NVIDIA proxy security migrations. Deploy NVIDIA proxy with default JWT verification enabled; never use --no-verify-jwt.

Extension: no provider credential is baked into the package. For current manual AI testing, configure an individual NVIDIA key in extension Settings. Do not enable the hosted NVIDIA proxy until short-lived authenticated extension session handoff is implemented and tested.

## Manual acceptance test

1. Install the ZIP in a clean Chromium profile.
2. Confirm installation, popup, side panel and displayed version.
3. Open a normal HTTPS page and verify page detection and extraction.
4. Open Settings and confirm provider status is clear.
5. With a test NVIDIA key, send a short prompt and verify a response.
6. Test an empty prompt and confirm a useful error.
7. Test a browser workflow on a non-sensitive page; verify the agent asks for confirmation before acting.
8. Verify the MCP companion starts locally and can list tools from a deliberately configured test server.
9. Sign in to the web workspace; sign out and verify protected routes reject unauthenticated requests.
10. Confirm chat and content generation work with the server-side NVIDIA key.
11. Confirm credentials do not appear in browser network responses, console logs or ZIP contents.
12. Confirm Document Intelligence remains disabled/planned until its connector API, vault and UI exist.

## Not covered by automated CI

Live Supabase migration/deployment; NVIDIA billing/quota/live model availability; Chrome Web Store review; production Paperless provisioning and backup restore; adversarial tenant isolation; secret-vault integration; authenticated extension-to-dashboard token handoff.

Record tester, commit SHA, browser version, OS, test account type, date, pass/fail and issue links for each manual run.
