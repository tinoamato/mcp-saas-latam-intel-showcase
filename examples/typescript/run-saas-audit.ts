/**
 * Zero-SDK TypeScript example for tinoamato/mcp-saas-latam-intel (`saas_intel` mode).
 *
 * Usage:
 *   export APIFY_TOKEN="apify_api_..."
 *   export USER_GEMINI_API_KEY="AIza..."   # optional BYOK key
 *   export MOCK_MODE="true"                # optional dry-run mode
 *   npm install && npm start
 */

const ACTOR_API_URL =
  "https://api.apify.com/v2/acts/tinoamato~mcp-saas-latam-intel/run-sync-get-dataset-items";

interface PriceDelta {
  planName: string;
  previousPriceMonthlyUsd?: number;
  currentPriceMonthlyUsd?: number;
  deltaUsd?: number;
  deltaPercent?: number;
  changeType: string;
}

interface PainPoint {
  topic: string;
  frequency: number;
  severity: string;
  sampleEvidence: string;
}

interface BillingSummary {
  totalUsd: number;
  counts: {
    "pricing-page-audited": number;
    "review-enriched": number;
    "ecom-product-monitored": number;
  };
}

interface SaasIntelItem {
  mode: "saas_intel";
  url: string;
  pageTitle?: string;
  capturedAt: string;
  priceDeltas?: PriceDelta[];
  aiInsights?: {
    summary?: string;
    painPoints?: PainPoint[];
    buyingObjections?: string[];
    strategicOpportunities?: string[];
  };
  billing?: BillingSummary;
}

async function runSaasAudit(): Promise<void> {
  const token = process.env.APIFY_TOKEN;
  if (!token) {
    throw new Error("Missing APIFY_TOKEN environment variable.");
  }

  const payload = {
    mode: "saas_intel" as const,
    urls: ["https://example.com/pricing"],
    previousSnapshot: {
      plans: [
        {
          name: "Pro",
          rawPrice: "$79/mo",
          priceMonthlyUsd: 79,
          billingCycle: "monthly",
        },
      ],
    },
    ...(process.env.USER_GEMINI_API_KEY
      ? { userGeminiApiKey: process.env.USER_GEMINI_API_KEY }
      : {}),
    maxConcurrency: 4,
    mockMode: process.env.MOCK_MODE === "true",
  };

  console.log("Running tinoamato/mcp-saas-latam-intel (saas_intel mode)...");

  const response = await fetch(ACTOR_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Apify API error (${response.status}): ${errorBody}`);
  }

  const items = (await response.json()) as SaasIntelItem[];

  for (const item of items) {
    console.log(`\n=== ${item.pageTitle ?? item.url} ===`);
    console.log(`Captured: ${item.capturedAt}`);

    const deltas = item.priceDeltas ?? [];
    if (deltas.length > 0) {
      console.log("\nPrice Deltas:");
      for (const d of deltas) {
        const pct = d.deltaPercent !== undefined ? `${d.deltaPercent}%` : "n/a";
        console.log(
          `  - ${d.planName}: ${d.changeType} ($${d.previousPriceMonthlyUsd ?? "?"} -> $${d.currentPriceMonthlyUsd ?? "?"}, ${pct})`,
        );
      }
    } else {
      console.log("\nPrice Deltas: none detected");
    }

    const objections = item.aiInsights?.buyingObjections ?? [];
    if (objections.length > 0) {
      console.log("\nBuying Objections:");
      for (const obj of objections) {
        console.log(`  - ${obj}`);
      }
    }

    if (item.aiInsights?.summary) {
      console.log(`\nExecutive Summary:\n  ${item.aiInsights.summary}`);
    }

    if (item.billing) {
      console.log(
        `\nBilling Total: $${item.billing.totalUsd.toFixed(4)} USD ` +
          `(pricing=${item.billing.counts["pricing-page-audited"]}, ` +
          `reviews=${item.billing.counts["review-enriched"]})`,
      );
    }
  }
}

runSaasAudit().catch((err) => {
  console.error(err);
  process.exit(1);
});
