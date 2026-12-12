# Vectorial Data — public MCP server

[![mcptry](https://mcptry.com/badge/com.vectorialdata/vectorial-data)](https://mcptry.com/servers/com.vectorialdata/vectorial-data)
[![Vectorial Data MCP connector](https://glama.ai/mcp/connectors/com.vectorialdata/vectorial-data/badges/score.svg)](https://glama.ai/mcp/connectors/com.vectorialdata/vectorial-data)

Give Claude, ChatGPT, Cursor or any MCP client the market context it usually lacks, from
[vectorialdata.com](https://vectorialdata.com):

- **Market news explained** — what happened, in plain language and with the real numbers, filterable by ticker.
- **One macro event a day, analyzed** — inflation, jobs, central banks: actual vs forecast, surprise, affected
  markets and what it means.
- **Vectorial Stocks** — one pick announced per business day among stocks and ETFs listed on U.S. exchanges, with the
  full written thesis and its risks, a model portfolio measured in percentages only, and **every pick hash-chained and
  attested on Base**, so anyone can check it was decided before it was announced.

**Read-only. No sign-up, no API key, no sign-in.** English, Spanish (source), Portuguese and Hindi.

- **MCP server:** `https://vectorialdata.com/api/mcp` (Streamable HTTP, stateless)
- **Official MCP Registry:** `com.vectorialdata/vectorial-data`
- **Docs:** [vectorialdata.com/en/developers](https://vectorialdata.com/en/developers#mcp) ·
  [llms.txt](https://vectorialdata.com/llms.txt)

This repository holds **documentation and an example**. The server is hosted by Vectorial Data; you don't run anything
to use it.

## Connect

**Claude (app, web, phone):** it's in Claude's connector directory as
[Vectorial Data](https://claude.ai/directory/connectors/vectorial-data). You can also add a custom connector with the
URL `https://vectorialdata.com/api/mcp` (no sign-in).

**Claude Code:**

```sh
claude mcp add --transport http vectorialdata https://vectorialdata.com/api/mcp
```

**Cursor:** install this repository as a plugin, or add to `.cursor/mcp.json`:

```json
{ "mcpServers": { "vectorial-data": { "type": "http", "url": "https://vectorialdata.com/api/mcp" } } }
```

**VS Code:**

```sh
code --add-mcp '{"name":"vectorial-data","type":"http","url":"https://vectorialdata.com/api/mcp"}'
```

**Any other MCP client** that speaks Streamable HTTP: use the same URL. Every request is a JSON-RPC `POST`.

## Tools

| Tool | What it returns |
|---|---|
| `list_market_news` | Latest market news, newest first: headline, what happened, tickers, date, original source and the URL of the full explanation. Filter by `ticker`. |
| `get_market_news` | One news item by id. |
| `list_economic_events` | Vectorial Economía: the most relevant macro event of each day, newest first. |
| `get_economic_event` | One macro event: actual vs forecast vs previous, surprise, affected markets and the plain-language analysis. |
| `get_latest_picks` | The latest announced pick and the 4 before it — the same free view as [/picks](https://vectorialdata.com/picks). |
| `get_stock_research` | A stock's public research: what the company does, why it was picked, the main risk and the full report. |
| `get_portfolio_summary` | Model portfolio return vs the S&P 500 (bought with the same dollars on the same days), in percent only. |
| `verify_pick` | One announced pick in the SHA-256 hash chain, with its EAS attestation on Base. |
| `get_verification_chain` | The whole public hash chain, to recompute it yourself. |

Every tool is read-only and idempotent, and every text field comes in `en` (default), `es`, `pt` or `hi`.

**Rules the data follows:** only announced picks are ever returned (nothing still in the announcement queue, and no
news about a pick before it's announced). `announced_date` and `price_at_announcement` are when and at what price a pick
was announced; `decision_date` — the date sealed in the hash chain and on Base — is earlier and only proves it was
decided before the announcement. Returns are in percent, gross of taxes, fees and FX; dollar amounts are never
published.

## Try it without a client

```sh
node examples/ask.mjs                                      # list the tools
node examples/ask.mjs get_latest_picks '{"limit":2}'
node examples/ask.mjs list_market_news '{"ticker":"NVDA","limit":3}'
```

[`examples/ask.mjs`](examples/ask.mjs) uses plain `fetch` (Node 18+), no dependencies. Or with curl:

```sh
curl -s https://vectorialdata.com/api/mcp \
  -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_economic_events","arguments":{"limit":3}}}'
```

## Verify a pick yourself

Each announced pick is a link in a public chain: `SHA-256(ticker|price|date|previous_hash)`, starting from 64 zeros,
and each link is attested on Base with EAS. `get_verification_chain` (or
[picks-ledger.json](https://vectorialdata.com/picks-ledger.json)) gives you every link to recompute it, and the response
says honestly what the chain does and doesn't prove.

## Disclaimer

Editorial research for information only, not personalized investment advice. Vectorial Data is not a broker or a
registered investment adviser.

## License

MIT for this repository's documentation and example. The data the server returns belongs to Vectorial Data; cite the
`url` field when you use an item.
