# n8n Integration Guide

You can connect **`tinoamato/mcp-saas-latam-intel`** to n8n in two ways:

## Option 1: Importable Scheduled Alert Workflow (Zero-LLM Orchestration)

1. In n8n, open **Workflows → Import from File** and select [`weekly-competitor-alerts.json`](./weekly-competitor-alerts.json).
2. Open the **Run Apify Intel Actor** node:
   - Replace `YOUR_APIFY_TOKEN` with your Apify token (or switch to n8n Header Auth credentials).
   - Update `urls` and choose `"saas_intel"` or `"latam_ecom_monitor"`.
   - Optionally store the previous run JSON (e.g. in Data Store, S3, or Google Sheets) and pass it as `previousSnapshot`.
   - Optionally test with `"mockMode": true` first.
3. Open **Post to Slack Webhook** and paste your Slack incoming webhook URL (or swap it for Discord/Telegram/Email).

## Option 2: Native n8n AI Agent (`MCP Client Tool` Node)

1. Add an **MCP Client Tool** node connected to your **AI Agent** node.
2. Set the **Endpoint** to:
   ```text
   https://mcp.apify.com/?tools=tinoamato/mcp-saas-latam-intel
   ```
3. Set **Authentication** to **Header Auth**:
   - Name: `Authorization`
   - Value: `Bearer YOUR_APIFY_TOKEN`
4. Prompt your agent naturally:
   > "Audit these SaaS pricing pages using `tinoamato/mcp-saas-latam-intel` and summarize the top pricing shifts and customer objections."
