# Synapse AI — lightweight desktop shell

This is the Tauri 2 replacement path for the legacy Electron package. It deliberately contains no bundled Next.js server, Node runtime, model weights, provider keys, or browser engine. The application loads the authenticated Synapse web workspace in the system WebView2 runtime.

## Configure the hosted workspace

Set the GitHub Actions repository variable `SYNAPSE_APP_URL` to the HTTPS origin and path of the deployed Synapse web app before running the Windows packaging workflow. The same value is embedded at build time. At runtime, an explicit `SYNAPSE_APP_URL` environment variable can override it for managed deployments.

For local development only, the shell falls back to `http://localhost:3000`. Non-local HTTP URLs are rejected. Navigation is restricted to the configured application origin.

## Build

From this directory on a machine with the Tauri v2 prerequisites installed:

```powershell
$env:SYNAPSE_APP_URL = "https://your-deployed-synapse-host"
cd src-tauri
cargo tauri build --bundles nsis
```

The GitHub Actions workflow `.github/workflows/desktop-tauri-windows.yml` builds the installer on a Windows runner and publishes it as a workflow artifact. It is manual-only and refuses to build a release without the configured hosted app URL.

## Size and release policy

The objective is a small installer that relies on WebView2 rather than bundling Electron and a local Next.js runtime. No installer-size claim is made until the first Windows artifact is built and measured. WebView2 installation is handled by the Tauri bootstrapper and is not included in the application installer size.

The Electron build remains the fallback until the Tauri artifact passes manual Windows acceptance: launch, sign-in, workspace sync, chat, sign-out, external-link handling, and clean uninstall.
