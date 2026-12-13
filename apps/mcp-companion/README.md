# Synapse MCP Companion

The local MCP companion connects Synapse to user-approved MCP servers over stdio or Streamable HTTP. It runs on the user's machine; it does not expose a remote listener.

## Scrapling web extraction engine

Synapse can use the upstream Scrapling MCP server as an optional research and extraction toolset.

1. Install Python and Scrapling's MCP extras:

   ```bash
   python -m pip install "scrapling[ai]"
   scrapling install
   ```

2. Connect Scrapling through the companion:

   ```json
   {"id":"connect-scrapling","method":"connect","name":"scrapling","config":{"transport":"stdio","command":"scrapling-mcp","args":[]}}
   ```

3. List available tools:

   ```json
   {"id":"list-scrapling-tools","method":"listTools","name":"scrapling"}
   ```

4. Invoke a tool only after explicit user approval. Use the exact name and input schema returned by Scrapling.

See [the integration and security guide](../../docs/scrapling-integration.md) for proxy handling, deployment boundaries and current limitations.

Upstream: https://github.com/D4Vinci/Scrapling
