---
name: authority-partner-engine
description: Cross-platform (Windows/macOS/Linux) 6-Station End-to-End Authority-Affiliate Web Engine Builder, Partner Auditor, Anti-Zombie Guard, 2026 SEO/GEO/AEO/GSC Publishing & Post-Publish Growth SOP. Use when onboarding any affiliate partner, building 6-tier content clusters, adding interactive calculators, or auditing site quality.
---

# Authority Partner Engine (6-Station Cross-Platform SOP)

> [!CAUTION]
> **Non-Negotiable Guardrails**:
> 1. **NEVER** set `active: true` on a partner in `src/data/partners.registry.ts` until you verify live tracking (`visit_id > 0` for GoAffPro, or live verified tracking URL for Impact/Amazon/Awin/Direct).
> 2. **NEVER** fabricate prices, COAs, coupon codes (`couponVerified: true` only after real checkout verification), SKUs, PubMed PMIDs, or third-party YouTube embeds.
> 3. **NEVER** make false `"Tested"` / `"Bench-Tested"` / `"Hands-On"` claims when work is desk specification, COA, and literature research; **NEVER** label a single-brand lineup hub `"Best <Category>"`.
> 4. **NEVER** add screen-blocking discount popups, spin-wheels, or mobile interstitials (triggers Google's Intrusive Interstitial Penalty and cuts outbound affiliate CTR).
> 5. **Zero-Google-Dance Page-1 Winner Lock**: Never rewrite `<title>`, `<h1>`, or `slug` of a live URL already ranking on Page 1 (`Pos <= 10`) unless running an explicit Day-14 low-CTR (`< 3%` after `>= 30` impressions) experiment.

## Reference Modules & Scripts

- **Design Skins & Compatibility Gate**: [`references/skin-design-tokens.md`](./references/skin-design-tokens.md)
- **2026 SEO / GEO / AEO / GSC Spec**: [`references/seo-geo-aeo-gsc-2026-checklist.md`](./references/seo-geo-aeo-gsc-2026-checklist.md)
- **Read-Only Store Auditor CLI**: `scripts/audit_partner_store.py` (works on Windows `python` or macOS/Linux `python3`)
- **Deploy & DNS Guide**: [`../../../docs/DEPLOY_VERCEL_CLOUDFLARE.md`](../../../docs/DEPLOY_VERCEL_CLOUDFLARE.md)

---

## Station 1 — Affiliate Attribution, `loader.js` Collision & Anti-Zombie Audit

Before writing copy or downloading images, verify live tracking end-to-end:

1. **Storefront SDK & `loader.js` Identifier Collision Audit (GoAffPro / Shopify)**:
   - Inspect live HTML for `api.goaffpro.com/loader.js?shop=<myshopify_domain>`, then parse `loader.js`.
   - Compare `window.__goaffpro.identifiers` vs. `source_identifiers` (`["sub_id","gfp_sub_id","source","utm_source","tx_id","public_id"]`).
   - If a merchant configures custom identifiers (e.g., `click_id` + `sub_id`), set `refParam` to the store's primary valid identifier and set `subIdParam` to the first **non-colliding** source identifier (`gfp_sub_id`) so `gclid` pass-through never collides with affiliate ID parsing.
2. **Live `visit_id > 0` Probe & Zombie-Portal Migration Guard**:
   - Call `https://api2.goaffpro.com/shop?shop=<myshopify_domain>&ref=<ref>` and assert **`visit_id > 0`** before setting `active: true` in `PARTNER_LEDGER`.
   - **Zombie-Portal Trap**: Even when a GoAffPro dashboard shows `"Approved"` and the store loads normally for shoppers, if live HTML fires `0` GoAffPro `loader.js` scripts or `visit_id == 0`, immediately inspect `<store>/pages/affiliate-program` and footer links for silent migrations (Impact.com, ShareASale, Awin, UpPromote). Block the broken GoAffPro link and warn the user.
3. **Cart-Tested Coupon Rule**:
   - Never display a promo code unless you verified it in the live store cart (including minimum cart spend and auto-apply behavior) and set `couponVerified: true`.

Command (optional Python helper):
```bash
python .agents/skills/authority-partner-engine/scripts/audit_partner_store.py \
  --domain <store-domain> --ref <partner_ref> [--locale-currency USD|GBP|EUR|CAD]
```

---

## Station 2 — Full-Catalog Discovery, Currency Guard & `4:3` Zero-Pillarbox Media

1. **Bypass Shopify's 250-Item `/products.json` Cap**: Parse `/sitemap_products_1.xml` and `/sitemap_pages_1.xml`. Pace live `.json` / `.js` fetches at `>= 2.0s–2.5s` per request so merchant CDNs never return temporary `HTTP 403`.
2. **Non-USD Currency Guard (`£`, `€`, `CA$`)**:
   - **OMIT `liveDealTarget`** in `src/data/partners.registry.ts` for any non-USD store (`src/lib/live-deals.ts` formats USD `$`).
   - Use explicit currency strings in `priceDisplay` (`'£199.00'`, `'€149.00'`, `'CA$89.99'`) and add UK slugs to `UK_REGIONAL_SLUGS` in `src/lib/metadata.ts` (`en-GB` hreflang + `og:locale="en_GB"`).
3. **Studio `4:3` Zero-Pillarbox Framing**:
   - Save every product image in `public/images/<brand>/` at **`1200×900` (`4:3`)** (hero at **`1200×800` `3:2`**) as `.webp` `< 150KB` with descriptive ASCII kebab-case filenames (no `img1` / `-angle2`).
   - NEVER pad a colored `1:1` photo onto a `#FFFFFF` canvas (baked-in white sidebars fail the automated Vitest aspect/pillarbox check).
   - Run `npm run optimize:images` to update `src/data/image-dimensions.ts`.
4. **YouTube `oEmbed` Official-Channel Gate**: Verify any video ID via `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json` and allow ONLY official brand channels.

---

## Station 3 — `CategorySkin` Routing & Qualification UX

Route every cluster to its matching `CategorySkin` (`src/types/editorial.ts` + `src/app/globals.css`):
- `wellness` (Supplements, Skincare, Nutrition): Unit Economics Leaderboard + PubMed `StudyFindingCard`
- `hobby-tech` (RC, Drones, FPV): `HardwareSpecMatrix` + `TelemetrySpecTile`
- `auto-tech` (CarPlay, Dash Tech, OBD): `<CompatibilityGateBox />` + `HardwareSpecMatrix`
- `smart-home` (IoT, Filtration, Lighting, Fixtures): `<CompatibilityGateBox />` + `HardwareSpecMatrix`
- `outdoor-field` (Power Stations, 12V Fridges, Carry, Camping): `<CompatibilityGateBox />` + `ProductMediaGallery`

Always keep `<BeforeYouCheckoutCard />` (`>= 4` real policy facts) and `<OwnerFeedbackCard />` populated on every active partner guide and single-SKU review. Always wire explicit `pick.ctaUrl` on `shortVersionPicks` so high-contrast money CTAs (`--color-cta`, WCAG-AA `> 5.1:1`, separated from `.btn-editorial-secondary` internal jumps) render above the fold alongside `8.x/10` score pills and the dynamic **Wirecutter Price-Variability Footnote** (`data-testid="price-variability-note"`). Never introduce server-side personalization cookies (preserves Edge ISR caching, `100/100` Accessibility, `93+` Mobile Performance, and zero GDPR cookie banners).

---

## Station 4 — 6-Tier Content Cluster & GEO/AEO Parity

Ship every flagship partner within a vertical-isolated cluster (`wellness` never cross-links `gear`):
1. **Tier 1 / 2 — Buying Guide** (`/guides/[slug]`): `>= 160` words/SKU, `seoTitle` `25..60` chars, `seoDescription` `135..155` chars, de-compressed `5.0..9.5` scores with `scoreBreakdown` weights summing to `100` and exact `.toFixed(1)` match (`0.000` rounding drift).
2. **Tier 3 — 1v1 Comparison** (`/compare/[slug]`): Synced `labScore`, 5-row spec matrix, pros/cons, Choose-A/B matrix.
3. **Tier 4 — Zero-Affiliate Mechanism / Troubleshooting Brief** (`/blog/[slug]`): Pure educational buyer-question or error-code fixer (`>= 750` words, zero affiliate buy CTAs).
4. **Tier 5 — Standalone Single-SKU Review (`/reviews/[slug]`) & Dispatch (`/dispatch/[slug]`)**: `>= 1,200` unique words, 4 sections, 3 honest alternatives, 4+ FAQs, `40..55`-word executive rationale.
5. **Tier 6 — Interactive Buyer Calculator** (`/tools/[slug]`): Zero-signup client-side utility + deterministic `getToolReferenceFormula()` mirrored directly to `/llms-full.txt` and `/api/markdown` so non-JS AI crawlers never misquote formulas.

---

## Station 5 — Automated Self-Audit Gates (100% Pass Required)

Run in project root (Windows PowerShell, macOS, or Linux):
```bash
npm run check:all
```
This enforces ESLint (`--max-warnings=0`), TypeScript strict check, full content-graph & weighted-score validation, Next.js production build, Vitest unit/GEO/image tests, and dynamic live HTTP + `Accept: text/markdown` smoke tests.

---

## Station 6 — Release, Vercel + Cloudflare Deploy, GSC & IndexNow

Follow [`../../../docs/DEPLOY_VERCEL_CLOUDFLARE.md`](../../../docs/DEPLOY_VERCEL_CLOUDFLARE.md):
1. Bump `updatedAt` on modified routes before deploying.
2. Deploy via `npx vercel --prod` or push to your own private GitHub repository connected to Vercel.
3. Connect custom domain via Cloudflare DNS (`A` + `CNAME`, Grey Cloud during SSL issuance -> `Full (strict)` if proxying).
4. Verify all **6 Built-In Discovery Antennas** on the live domain:
   - `/sitemap.xml` (`<image:loc>`) -> Google Search & Google Images
   - `/feed.xml` (RSS 2.0 + `1200px` `<media:content>`) -> Google Discover & RSS readers (**submit BOTH `sitemap.xml` and `feed.xml` in Google Search Console `Sitemaps`**)
   - `IndexNow` (`SITE_ORIGIN=https://<your-domain> npm run ping:indexnow`) -> Bing, Yahoo, DuckDuckGo & ChatGPT Search
   - `/llms.txt` + `/llms-full.txt` -> LLM directory & calculator baseline formulas
   - `/agents.md` + `Accept: text/markdown` -> clean Markdown content negotiation for AI agents
   - Zero-error `JSON-LD` (zero `Offer`/`InStock`) + Wirecutter price-variability footnote (`data-testid="price-variability-note"`).
