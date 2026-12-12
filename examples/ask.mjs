// Call Vectorial Data's public MCP server with plain fetch (Node 18+, no dependencies, no key).
//
//   node examples/ask.mjs                                   → lists the tools
//   node examples/ask.mjs get_latest_picks '{"limit":2}'    → calls one tool
//   node examples/ask.mjs list_market_news '{"ticker":"NVDA","limit":3}'
//
// The server is stateless Streamable HTTP: every request is a JSON-RPC POST. It may answer as JSON or as a single
// server-sent event; both are handled below.
const URL_MCP = "https://vectorialdata.com/api/mcp";

async function rpc(method, params = {}) {
  const res = await fetch(URL_MCP, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
  const data = text.startsWith("{") ? text : text.split("\n").find((l) => l.startsWith("data: "))?.slice(6);
  const msg = JSON.parse(data ?? "{}");
  if (msg.error) throw new Error(`${msg.error.code}: ${msg.error.message}`);
  return msg.result;
}

const [tool, args] = process.argv.slice(2);
if (!tool) {
  const { tools } = await rpc("tools/list");
  for (const t of tools) console.log(`${t.name.padEnd(24)} ${t.title ?? ""}`);
} else {
  const result = await rpc("tools/call", { name: tool, arguments: args ? JSON.parse(args) : {} });
  for (const part of result.content ?? []) console.log(part.type === "text" ? part.text : part);
}
