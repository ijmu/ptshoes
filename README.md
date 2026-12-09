# PT Shoes

Bilingual static landing page for unbranded footwear and bag style selection.

## Contact configuration

- Telegram: `https://t.me/web3liuge`
- WhatsApp: copy-only ID `btc188`; do not create a `wa.me` link unless an international phone number is available.

## Content rules

- Product illustrations are style references, not live inventory.
- Do not claim brand affiliation, authorization, authenticity, factory-direct sourcing, stock, delivery speed, or return terms unless they can be verified for the specific order.
- Replace reference illustrations with current item photos only when usage rights and the item details are documented.
- Keep English and Chinese text aligned whenever content changes.

## Deployment

The site is deployed on Vercel. Pushes to `main` auto-deploy to production, so changes should be reviewed through a pull request first.

## Analytics

First-party counters only, no third-party tracking. `site.js` keeps counts in the visitor's own `localStorage` (`pt-stats`, readable via `window.__ptStats`) and beacons three inquiry events — `cta_click` (inquiry CTA), `copy_id` (WhatsApp ID / template copy), `card_click` (numbered card click) — to the first-party `/api/track` function. The beacon carries only the event name. `GET /api/track` returns the current aggregate plus copy rate (copy_id / cta_click); the durable record is the structured `pt_track` log lines in Vercel logs (export for weekly reporting).

Catalog freshness: `index.html` shows 目录更新于 (catalog updated date). Run `python3 checks/check_catalog_freshness.py` — it alarms when the date is over 35 days old. Only move the date when the catalog really changed.

## Pre-deploy checks

1. Search for invalid or old contacts: `wa.me`, `andylbd`, and `btc188` used as a URL.
2. Check mobile layouts at 360px and 768px widths.
3. Test language switching, product filters, Telegram links, and copy buttons.
4. Confirm every visible business claim is current and supportable.
