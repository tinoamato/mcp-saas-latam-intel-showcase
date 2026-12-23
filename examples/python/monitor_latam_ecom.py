"""Python example for tinoamato/mcp-saas-latam-intel (`latam_ecom_monitor` mode).

Monitors schema.org JSON-LD, Tiendanube/Nuvemshop, and VTEX storefronts for
price drops, price increases, stockouts, restocks, and new SKUs.

Usage:
    pip install -r requirements.txt
    export APIFY_TOKEN="apify_api_..."
    export USER_GEMINI_API_KEY="AIza..."   # optional BYOK key
    export MOCK_MODE="true"                # optional dry-run mode
    python monitor_latam_ecom.py
"""

from __future__ import annotations

import os
import sys
from typing import Any

import requests
from dotenv import load_dotenv

ACTOR_API_URL = (
    "https://api.apify.com/v2/acts/"
    "tinoamato~mcp-saas-latam-intel/run-sync-get-dataset-items"
)


def monitor_latam_storefronts() -> None:
    load_dotenv()

    token = os.getenv("APIFY_TOKEN")
    if not token:
        raise RuntimeError("Missing APIFY_TOKEN environment variable.")

    payload: dict[str, Any] = {
        "mode": "latam_ecom_monitor",
        "urls": ["https://example-store.com/productos"],
        "previousSnapshot": {
            "products": [
                {
                    "sku": "PT-AIR-01",
                    "name": "Auriculares ANC Pro X",
                    "price": 99900,
                    "currency": "ARS",
                    "inStock": True,
                }
            ]
        },
        "maxConcurrency": 4,
        "mockMode": os.getenv("MOCK_MODE", "false").lower() == "true",
    }

    byok_key = os.getenv("USER_GEMINI_API_KEY")
    if byok_key:
        payload["userGeminiApiKey"] = byok_key

    print("Running tinoamato/mcp-saas-latam-intel (latam_ecom_monitor mode)...")

    response = requests.post(
        ACTOR_API_URL,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
        json=payload,
        timeout=300,
    )
    response.raise_for_status()

    items: list[dict[str, Any]] = response.json()
    for item in items:
        title = item.get("pageTitle") or item.get("url")
        print(f"\n=== {title} ===")
        print(f"Captured: {item.get('capturedAt')}")
        print(f"Products extracted: {len(item.get('products') or [])}")

        alerts = item.get("alerts") or []
        if alerts:
            print("\nCatalog Alerts:")
            for alert in alerts:
                sku = alert.get("sku", "unknown")
                name = alert.get("productName", sku)
                alert_type = alert.get("type", "change")
                severity = alert.get("severity", "info")
                prev_price = alert.get("previousPrice")
                curr_price = alert.get("currentPrice")
                delta_pct = alert.get("deltaPercent")
                print(
                    f"  - [{severity.upper()}] {alert_type} | {name} ({sku}): "
                    f"{prev_price} -> {curr_price} ({delta_pct}%)"
                )
        else:
            print("\nCatalog Alerts: none detected")

        billing = item.get("billing") or {}
        if billing:
            total = billing.get("totalUsd", 0.0)
            sku_count = (billing.get("counts") or {}).get("ecom-product-monitored", 0)
            print(f"\nBilling Total: ${total:.4f} USD (ecom-product-monitored={sku_count})")


if __name__ == "__main__":
    try:
        monitor_latam_storefronts()
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)
