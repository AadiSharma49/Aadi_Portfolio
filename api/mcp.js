// Vercel function: POST /api/mcp (MCP over Streamable HTTP, stateless).
// Read-only and public. Everything it returns is already on the site.
import { handleRpc } from "../src/agent/mcp.js";

export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "This is an MCP endpoint. Send JSON-RPC with POST." });
  }

  let body;
  try {
    // Vercel parses JSON lazily and throws here when the body is malformed.
    body = req.body;
    if (typeof body === "string") body = JSON.parse(body);
  } catch {
    return res.status(400).json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
  }

  const reply = handleRpc(body);
  return reply ? res.status(200).json(reply) : res.status(202).end();
}
