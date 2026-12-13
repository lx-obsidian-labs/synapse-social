# Synapse AI — lightweight desktop shell

This is the Tauri 2 replacement path for the legacy Electron package. It deliberately contains no bundled Next.js server, Node runtime, model weights, provider keys, or browser engine. The application loads the authenticated Synapse web workspace in the system WebView2 runtime.

## Workspace destination

The current official workspace destination is:

`https://www.lxobsidianportal.co.za/synapse/web/`

This is the existing Synapse Web beta route linked from the LX Obsidian Labs product page at `/synapse`. The product page remains unchanged. The Tauri shell uses this workspace route by default so the desktop app and website share one canonical entry point.

The current public route is the lightweight Synapse Web beta experience, not yet the full Next.js workspace runtime in this repository. When the full app is deployed behind the same route or a dedicated HTTPS origin, set the GitHub repository variable `SYNAPSE_APP_URL` to that production URL; the workflow automatically prefers that override.

## Build

From this directory on a machine with the Tauri v2 prerequisites installed:

```powershell
$env:SYNAPSE_APP_URL = "https://www.lxobsidianportal.co.za/synapse/web/"
cd src-tauri
cargo tauri build --bundles nsis
```

The GitHub Actions workflow `.github/workflows/desktop-tauri-windows.yml` builds the installer on a Windows runner and publishes it as a workflow artifact. It defaults to the existing public workspace route and can be overridden with the repository variable `SYNAPSE_APP_URL`.

## Security and navigation

The desktop shell requires HTTPS for hosted deployments and restricts in-app navigation to the configured workspace origin. It does not contain NVIDIA or other provider credentials. Authentication and AI requests remain on the hosted service.

## Size and release policy

The objective is a small installer that relies on WebView2 rather than bundling Electron and a local Next.js runtime. No installer-size claim is made until the Windows artifact is built and measured. WebView2 installation is handled by the Tauri bootstrapper and is not included in the application installer size.

The Electron build remains the fallback until the Tauri artifact passes manual Windows acceptance: launch, sign-in, workspace sync, chat, sign-out, external-link handling, and clean uninstall.
