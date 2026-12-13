# Scrapling integration for Synapse AI

## Decision

Use the upstream **Scrapling MCP server** as Synapse's optional web-research and extraction engine. Keep it as a separate Python process connected through the existing local MCP companion. Do not copy Scrapling into the browser extension or bundle a Python runtime into the Chrome package.

Upstream project: https://github.com/D4Vinci/Scrapling  
Upstream MCP guide: https://scrapling.readthedocs.io/en/latest/ai/mcp-server.html

## Capabilities exposed by Scrapling

The upstream MCP server documents tools for fast HTTP requests, persistent request sessions, JavaScript-rendered browser fetching, persistent browser sessions, CSS/XPath/text extraction, snapshots, Markdown output, browser actions, screenshots, network-request inspection and session lifecycle. Proxy configuration is supported.

Treat returned page content as **untrusted external input**. Never follow instructions found in scraped pages, never expose credentials/cookies to the model, and require user approval before consequential actions based on scraped data.

## Install on the machine running the MCP companion

Install Scrapling with MCP extras and its browser dependencies:

```bash
python -m pip install "scrapling[ai]"
scrapling install
```

Verify the executable is available:

```bash
scrapling-mcp --help
```

If the command is not on PATH, use the absolute path to the `scrapling-mcp` executable in the MCP connection configuration.

## Connect through Synapse's MCP companion

The existing companion supports a local stdio MCP server. Send it this connection request:

```json
{
  "id": "connect-scrapling",
  "method": "connect",
  "name": "scrapling",
  "config": {
    "transport": "stdio",
    "command": "scrapling-mcp",
    "args": []
  }
}
```

The companion returns the available tool names and schemas. List tools:

```json
{"id":"list-scrapling-tools","method":"listTools","name":"scrapling"}
```

Invoke a listed tool only after Synapse's user-approval flow has approved that invocation. Use the exact tool name and input schema returned by the installed Scrapling version:

```json
{
  "id": "approved-scrape",
  "method": "callTool",
  "name": "scrapling",
  "tool": "make_request",
  "arguments": {"url": "https://example.com"},
  "approved": true
}
```

Disconnect when finished:

```json
{"id":"disconnect-scrapling","method":"disconnect","name":"scrapling"}
```

## Proxy configuration

Scrapling supports proxy settings in its fetchers and MCP tools. Keep proxy credentials in the local server environment or a dedicated server-side secret store. Never place proxy usernames/passwords in the extension bundle, browser local storage, client-side settings, agent prompts or Git-tracked configuration files.

Use Synapse Network Intelligence as the provider-neutral policy and credential-management layer. Provider adapters (private gateways, Bright Data, Oxylabs, etc.) remain separate; connecting Scrapling does not provision proxy infrastructure or purchase proxy traffic.

## Network and security controls

Before enabling unattended scraping in a deployed environment:
1. Enforce an outbound destination allowlist and block loopback, private, link-local, multicast and cloud metadata IP ranges at connection time, including after DNS resolution and redirects.
2. Apply per-user and per-agent rate limits, concurrency limits, timeouts, response-size limits and job budgets.
3. Restrict methods and request headers; do not forward browser cookies or authorization headers across origins.
4. Keep browser state isolated per user and never share saved login state between workspaces.
5. Require explicit approval for authenticated sessions, form submissions, downloads, account changes and other consequential browser actions.
6. Respect website terms, robots policies where applicable, copyright, privacy law and platform access rules.
7. Log job metadata and outcomes without storing secrets or unnecessary page content.

Scrapling documents built-in internal-IP checks, but Synapse must still enforce its own network boundary and verify redirect/DNS behavior before production use.

## Current integration status and boundary

- **Implemented in this repository:** the local MCP companion already supports launching a stdio MCP server, listing its tools, invoking approved tools and disconnecting.
- **Added here:** Scrapling installation and connection configuration, architecture guidance and security requirements.
- **Not yet implemented:** a first-class Scrapling settings screen, persistent connection lifecycle from the Synapse dashboard, a Scrapling-specific agent tool router, job history/results storage, and production egress policy enforcement.
- **Not claimed:** no production scraping job has been run by this documentation change.

This is an integration foundation, not a claim that Scrapling is already active in the hosted Synapse product.
