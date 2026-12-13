# Synapse AI — Installation

Synapse AI is a Manifest V3 browser extension with a companion web workspace.

## Install the browser extension

1. Download the test ZIP from the latest successful Synapse Extension CI GitHub Actions run or its test prerelease.
2. Extract the ZIP into a folder.
3. Open chrome://extensions (Chrome), edge://extensions (Edge), or brave://extensions (Brave).
4. Enable Developer mode.
5. Select Load unpacked and choose the extracted folder containing manifest.json.
6. Pin Synapse AI and open its side panel.

Use a current Chromium browser with the Side Panel API (Chrome 116+).

## AI provider setup — important

The public extension package contains no provider API key and has no shared Cloudflare/Supabase AI proxy. Synapse uses Bring Your Own Key (BYOK): every user must enter their own NVIDIA NIM API key. Inkling 2 Mini (`thinkingmachines/inkling-2-mini`) is the default model, served directly by NVIDIA NIM; Nemotron models remain available as fallbacks. AI requests are sent directly from the extension to NVIDIA using that user's key.

To test extension AI features now:
1. Open Synapse → Settings.
2. Add your own NVIDIA NIM API key from https://build.nvidia.com.
3. Save it locally in the extension settings.
4. Run a short chat and generation test.

Your personal key stays in chrome.storage.local in that browser profile and is not included in the ZIP. It is sent to NVIDIA only when making a model request. Synapse/LX does not receive or centrally store it. Each user is responsible for their own NVIDIA account, usage and billing. Do not share your key or enter it on an untrusted device.

The Synapse web workspace uses a server-side NVIDIA key configured as NVIDIA_API_KEY; never expose it through a NEXT_PUBLIC_ variable.

## In-app updates

Open Settings → Synapse updates to see the installed version and check for newer stable or test packages. Automatic checks are cached for six hours; the Check for updates button refreshes the check.

For an unpacked extension, download and extract the newer ZIP, replace the contents of the existing extension folder, click Reload at chrome://extensions, refresh the webpage and reopen Synapse. The extension cannot replace its own installed files.

## Skills Library and Studio

Open Tools → Workflow playbooks to browse built-in adaptations. Enabling a playbook makes its guidance available to relevant browser planning turns. External runtimes are not installed simply by enabling a playbook; see the Skills Library guide.

## Optional local MCP companion

The MCP companion runs locally and connects to user-approved MCP servers over stdio or Streamable HTTP. It is packaged separately and is not bundled into the browser extension. See the companion README and Scrapling integration guide.

## Support

LX Obsidian Labs — https://www.lxobsidianportal.co.za
