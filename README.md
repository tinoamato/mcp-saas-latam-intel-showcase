# MCP Competitive SaaS & LATAM E-Com Intelligence

[![Apify Store](https://img.shields.io/badge/Apify_Store-tinoamato%2Fmcp--saas--latam--intel-00C2B8?style=flat-square&logo=apify)](https://apify.com/tinoamato/mcp-saas-latam-intel)
[![MCP Compatible](https://img.shields.io/badge/MCP-Streamable_HTTP_%26_stdio-6E56CF?style=flat-square)](https://mcp.apify.com/?tools=tinoamato/mcp-saas-latam-intel)
[![Pricing](https://img.shields.io/badge/Billing-Pay--Per--Event-2EA44F?style=flat-square)](https://apify.com/tinoamato/mcp-saas-latam-intel)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-tinoamato-mcp-saas-latam-intel-showcase-c85442f7/badge.svg)](https://www.tensorblock.co/mcp/servers/github-tinoamato-mcp-saas-latam-intel-showcase-c85442f7)


Official integration examples, MCP client configurations, and automation templates for **[MCP Competitive SaaS & LATAM E-Com Intelligence](https://apify.com/tinoamato/mcp-saas-latam-intel)** — an MCP-ready Apify Actor that turns public SaaS pricing pages, changelogs, reviews, and LATAM e-commerce storefronts into **deterministic JSON diffs**.

> **Note:** This lightweight public showcase repository contains documentation, MCP configs, and integration examples only. The hosted Actor runs on [Apify](https://apify.com/tinoamato/mcp-saas-latam-intel).

---

## Why Teams Use This Actor

- **Two high-leverage intelligence modes in one tool:**
  - `saas_intel` — Extracts pricing tiers, changelogs, and customer reviews; computes deterministic monthly USD & `%` price deltas against a prior snapshot; synthesizes pain points, buying objections, and strategic opportunities.
  - `latam_ecom_monitor` — Parses `schema.org` JSON-LD (`ItemList`, `Product`, `Offer`, `@graph`) plus **Tiendanube / Nuvemshop** and **VTEX** DOM fallbacks to flag price drops, price increases, stockouts (`InStock -> OutOfStock`), restocks, and new SKUs.
- **Fast & compliant HTTP architecture:** Runs on lightweight HTTP crawling (`CheerioCrawler`, zero slow Playwright overhead) with built-in anti-bot domain guardrails (blocks restricted domains like `linkedin.com` and `indeed.com` upfront).
- **Deterministic math before AI:** Compares snapshots first so LLMs never hallucinate price deltas or stock changes.
- **Optional BYOK Gemini:** Pass `userGeminiApiKey` (`gemini-3.1-flash-lite` default) to eliminate LLM markup on recurring schedules.
- **Safe dry-runs:** Set `mockMode: true` to validate n8n, Clay, TypeScript, or Python pipelines with deterministic mock AI enrichment and an inspectable `billing.ledger`.

---

## How It Works

```mermaid
flowchart LR
    A["AI Client / Workflow\n(Claude, Cursor, Windsurf, n8n, Clay)"] -->|"Streamable HTTP MCP\nor REST Run-Sync API"| B["Apify Platform\n(tinoamato/mcp-saas-latam-intel)"]
    B --> C{"Intelligence Mode"}
    C -->|"saas_intel"| D["Pricing, Changelog\n& Review Extraction"]
    C -->|"latam_ecom_monitor"| E["JSON-LD, Tiendanube\n& VTEX Extraction"]
    D --> F["Deterministic Diff Engine\n(vs. previousSnapshot)"]
    E --> F
    F --> G["Optional BYOK Gemini\nEnrichment & Alert Summary"]
    G --> H["Decision-Ready JSON\n+ PPE Billing Ledger"]
```

---

## Quick Start — Connect via MCP

### Hosted Remote HTTP Endpoint (Recommended)

```text
https://mcp.apify.com/?tools=tinoamato/mcp-saas-latam-intel
```

Ready-to-copy config files live in [`mcp-configs/`](./mcp-configs/):

| Client | Config File | Transport |
| --- | --- | --- |
| **Claude Desktop** | [`mcp-configs/claude-desktop.json`](./mcp-configs/claude-desktop.json) | Remote HTTP (Bearer token or OAuth) |
| **Cursor** | [`mcp-configs/cursor.json`](./mcp-configs/cursor.json) | Remote HTTP |
| **Windsurf** | [`mcp-configs/windsurf.json`](./mcp-configs/windsurf.json) | Remote HTTP (`serverUrl`) |
| **n8n AI Agent** | [`examples/n8n/README.md`](./examples/n8n/README.md) | `MCP Client Tool` node or REST API |

### Local stdio Fallback (Node.js 18+)

```json
{
  "mcpServers": {
    "mcp-saas-latam-intel": {
      "command": "npx",
      "args": [
        "-y",
        "@apify/actors-mcp-server",
        "--actors",
        "tinoamato/mcp-saas-latam-intel"
      ],
      "env": {
        "APIFY_TOKEN": "apify_api_YOUR_TOKEN_HERE"
      }
    }
  }
}
```

### Example Prompts

- *"Run `tinoamato/mcp-saas-latam-intel` in `saas_intel` mode on `https://competitor.example/pricing` with last month's snapshot, and list any tier increases over 10% plus the top buying objections."*
- *"Run `tinoamato/mcp-saas-latam-intel` in `latam_ecom_monitor` mode on our competitor Tiendanube and VTEX category pages, and alert me to any price drops > 5% or stockouts."*

---

## Pay-Per-Event (PPE) Pricing & Real Cost Examples

No monthly subscriptions. You only pay for the events processed:

| Event Name | Free Tier | Bronze (-10%) | Silver (-20%) | Gold (-30%) |
| --- | --- | --- | --- | --- |
| `pricing-page-audited` | **$0.02** | $0.018 | $0.016 | $0.014 |
| `review-enriched` | **$0.01** | $0.009 | $0.008 | $0.007 |
| `ecom-product-monitored` | **$0.005** | $0.0045 | $0.004 | $0.0035 |

| Scenario | Estimated Cost (Free Tier) |
| --- | --- |
| Audit 10 SaaS competitor pricing pages | **$0.20 / run** |
| Audit 5 SaaS competitors + enrich 100 reviews | **$1.10 / run** |
| Agency battlecard batch (25 SaaS pages + 150 reviews) | **$2.00 / report** |
| Weekly monitor 200 LATAM SKUs (Tiendanube / VTEX) | **$1.00 / run** (~**$4.00 / mo**) |
| Daily stockout & price-drop watch on 50 hero SKUs | **$0.25 / day** (~**$7.50 / mo**) |

---

## Repository Contents & Integration Examples

```text
.
├── mcp-configs/
│   ├── claude-desktop.json      # Claude Desktop remote HTTP config
│   ├── cursor.json              # Cursor .cursor/mcp.json config
│   └── windsurf.json            # Windsurf mcp_config.json config
├── examples/
│   ├── typescript/              # Zero-SDK fetch example (saas_intel mode)
│   ├── python/                  # requests example (latam_ecom_monitor mode)
│   ├── n8n/                     # Importable weekly Slack/webhook workflow + MCP guide
│   └── clay/                    # Clay HTTP API enrichment payload & column map
├── .env.example                 # APIFY_TOKEN & optional USER_GEMINI_API_KEY
└── LICENSE                      # MIT License
```

- **TypeScript (`saas_intel`):** [`examples/typescript/run-saas-audit.ts`](./examples/typescript/run-saas-audit.ts)
- **Python (`latam_ecom_monitor`):** [`examples/python/monitor_latam_ecom.py`](./examples/python/monitor_latam_ecom.py)
- **n8n Weekly Alert Workflow:** [`examples/n8n/weekly-competitor-alerts.json`](./examples/n8n/weekly-competitor-alerts.json)
- **Clay Enrichment Template:** [`examples/clay/clay-enrichment-template.json`](./examples/clay/clay-enrichment-template.json)

---

## Input Reference

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `mode` | `"saas_intel" \| "latam_ecom_monitor"` | Yes | Intelligence extraction mode |
| `urls` | `string[]` | Yes | Public HTTP/HTTPS URLs (blocked anti-bot domains rejected upfront) |
| `previousSnapshot` | `object` | No | Prior snapshot JSON for deterministic price & stockout diffs |
| `userGeminiApiKey` | `string` | No | Secret BYOK Gemini key (`gemini-3.1-flash-lite` default) |
| `maxConcurrency` | `integer` (1–20) | No | Max concurrent requests (default: `4`) |
| `mockMode` | `boolean` | No | Deterministic mock AI enrichment + local billing ledger (default: `false`) |

---

## Directory Listings

<!-- Replace this placeholder comment with your live Glama badge/link once indexed on glama.ai/mcp/servers -->
- **Apify Store:** [apify.com/tinoamato/mcp-saas-latam-intel](https://apify.com/tinoamato/mcp-saas-latam-intel)
- **Glama MCP Directory:** *(add your live Glama server URL here after submission — required for `punkpeye/awesome-mcp-servers` backlink check)*

---

## Get Started

1. [Open the Actor on Apify Store](https://apify.com/tinoamato/mcp-saas-latam-intel) and create a free account (includes free monthly credits).
2. Grab your token under **Apify Console → Settings → API & Integrations**.
3. Copy an MCP config from [`mcp-configs/`](./mcp-configs/) or run one of the examples under [`examples/`](./examples/).

## License

Examples, MCP configurations, and documentation in this repository are released under the [MIT License](./LICENSE).
