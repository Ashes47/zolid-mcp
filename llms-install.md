# Installing zolid-mcp (for AI agents such as Cline)

zolid-mcp is a local MCP server over stdio. It needs **Node.js 20 or newer** and nothing else: no account, no API key.

## 1. Add the server

Add this to your MCP settings (for Cline: `cline_mcp_settings.json`):

```json
{
  "mcpServers": {
    "zolid": {
      "command": "npx",
      "args": ["-y", "zolid-mcp@latest"],
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

## 2. Check it works

Call the `help` tool once (it returns the Pipe language reference), then try:

> Build a 20 mm cube with 2 mm fillets and tell me its size.

The `build` result includes a **Watch live** link (`http://localhost:<port>/…`) that opens the model in a browser tab.

## Notes

- The first time a feature needs it (motion, sculpt, render, 2D drawings), zolid-mcp downloads that engine module from zolid.dev once and checks it against its sha256. Everything then runs on this machine and works offline.
- Projects are saved as folders in `~/Zolid/` (change with `--dir <folder>` in `args`).
- Docs: https://zolid.dev/docs · Agent tools: https://zolid.dev/docs/agent-tools
