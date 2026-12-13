# Synapse AI for Windows

The desktop client wraps the existing Synapse Next.js application in a hardened Electron shell and runs the Next.js standalone server locally. It does not require a separately hosted dashboard URL.

## Build

From the repository root:

```bash
pnpm install --frozen-lockfile
pnpm --filter synapse-web build
pnpm --filter synapse-desktop dist:win
```

The Windows x64 NSIS installer is written to `apps/desktop/dist/`.

## Runtime security

- The Next.js server binds to loopback only (`127.0.0.1`).
- Electron renderer has context isolation enabled, Node integration disabled, sandbox enabled, and web security enabled.
- Navigation is restricted to the local Synapse origin; external HTTPS windows are handed to the operating system.
- No NVIDIA, Supabase service-role, or other provider secrets are embedded in the desktop package.
- AI features still require the deployed server-side environment and Supabase quota migration described in the main deployment checklist.

## Current scope

This is the first desktop packaging milestone. It packages the existing web workspace; it does not yet add native Windows notifications, system-tray controls, auto-updates, or a native credential vault.
