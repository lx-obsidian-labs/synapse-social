# Synapse AI for Windows

## Current package

The current Electron installer bundles both the Electron runtime and the complete Next.js standalone web runtime. The last published installer was approximately 214 MB. This is a development/test package, not the intended final distribution size.

## Target package: lightweight Tauri shell

The approved direction is a Tauri 2 shell that opens the hosted Synapse application using the Windows WebView2 runtime. The installer should contain only the native shell and a minimal bootstrap page—not a second copy of the Next.js server, Node.js, browser engine, AI models or local analysis engines.

Target installer budget: **15 MB or less**, excluding WebView2 when provided by Windows. This is a design target, not a measured build result.

### Why the app must be hosted first

The current application still needs its Supabase-specific auth/data routes migrated to Neon Managed Better Auth and Neon Data API, and the hosted production/staging URLs and server-side AI routes need to be deployed and tested. The lightweight desktop shell must not ship until those services are ready.

### Migration acceptance checks

- Tauri 2 Windows x64 build completes on a clean GitHub Actions runner.
- Installer size is measured and fails CI if it exceeds the agreed budget.
- First launch reaches the configured Synapse HTTPS origin; no guessed or hardcoded production hostname.
- Authentication, sign-out, session refresh and protected routes work.
- External links open in the system browser; untrusted navigation is blocked.
- No privileged provider/database keys are present in the installer or renderer.
- Auto-update metadata and signed release checksums are verified.
- Install, upgrade, uninstall and clean reinstall are tested on Windows 10/11.

## Legacy Electron package

The Electron implementation remains available temporarily as a reference and fallback. It binds its local Next.js server to loopback only and enables context isolation, disabled Node integration, sandboxing and web security. Do not publish it as the preferred end-user package after the Tauri build passes acceptance.

## Build the legacy Electron package

From the repository root:

```bash
pnpm install --frozen-lockfile
pnpm --filter synapse-web build
npm install --prefix apps/desktop --no-audit --no-fund
npm --prefix apps/desktop run dist:win
```

The Windows x64 NSIS installer is written to `apps/desktop/dist/`.

## Security

- The legacy local server binds to `127.0.0.1` only.
- Electron renderer uses context isolation, disabled Node integration, sandboxing and web security.
- No NVIDIA API key, database password, Neon auth cookie secret or other privileged credential may be embedded in the desktop package.
- AI credentials and quota enforcement belong on the server. Short-lived user sessions are used for desktop-to-cloud requests.
