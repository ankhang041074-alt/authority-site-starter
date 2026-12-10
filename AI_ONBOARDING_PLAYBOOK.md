# AI Onboarding Playbook — From Blank Folder to Live Authority Site (Phases 0 → 6)

> **Instructions for AI Coding Agents (Antigravity, Codex, Claude Code, Cursor, Windsurf):**
> Follow these 6 phases in exact order whenever setting up a new site from this starter kit. Speak clearly in the user's language (Vietnamese or English), keep steps actionable, and **never** skip Phase 5 (`npm run check:all`) before Phase 6 deployment.

---

## Phase 0 — Environment Check (Windows / macOS / Linux)

1. Verify Node.js `>= 20.x` and `npm` are available:
   ```bash
   node -v && npm -v
   ```
   - If Node.js is missing on Windows, guide the user to install Node.js 20 LTS (`winget install OpenJS.NodeJS.LTS` or `https://nodejs.org/`), restart terminal, and retry.
2. Install project dependencies (no `git` required!):
   ```bash
   npm install
   ```
3. Confirm the starter builds cleanly right away:
   ```bash
   npm run check:all
   ```

---

## Phase 1 — 5-Question Brand & Niche Intake (Ask User Once)

Ask the user these 5 concise questions before editing content (skip any they already answered):
1. **Brand Name & Wordmark**: e.g., `PeakSpec Lab` / `PEAKSPEC LAB`
2. **Custom Domain**: e.g., `https://peakspec.com` (or `"Not bought yet"` -> use temporary Vercel `.vercel.app` preview first)
3. **Target Niche & 4 Content Pillars**: e.g., Outdoor/Camping, Smart Home, Wellness/Supplements, Car Tech, Pet Nutrition, SaaS, etc.
4. **Contact Emails**: e.g., `editorial@yourdomain.com`, `partnerships@yourdomain.com`
5. **First Affiliate Partner / Monetization Model**:
   - Store URL (e.g., Shopify / GoAffPro / Impact / Amazon / Direct)
   - Verified Affiliate Ref ID & Param (if already approved) + Verified Cart-Tested Coupon Code (if any)

---

## Phase 2 — Full White-Label Rebrand & IndexNow Setup

1. **Update [`src/data/site.config.ts`](./src/data/site.config.ts)**:
   - Set `rawOrigin`, `resolvedSiteName`, `resolvedWordmark`, `seoTitle` (`25..60` chars), `seoDescription` (`135..155` chars), `newsletterName`, `newsletterHighlightPills`, emails, and `pillars` (keep 4 clean pillar slugs or update pillar routes consistently).
2. **Update Brand Mark & Favicons**:
   - Customize [`src/components/visuals/BrandCrestMark.tsx`](./src/components/visuals/BrandCrestMark.tsx) and `public/icon.svg` / `public/og-editorial.svg` with the user's brand colors/emblem, then regenerate raster social assets via `npm run optimize:images`.
3. **Generate a Unique IndexNow Key** (never share keys across domains!):
   ```bash
   npm run init:indexnow
   ```
4. **Customize Institutional Audit Desks** in [`src/data/authors.ts`](./src/data/authors.ts) and `Organization.knowsAbout` / `keywords` in [`src/lib/schema.ts`](./src/lib/schema.ts) to match the user's niche.
5. **Register First Partner** in [`src/data/partners.registry.ts`](./src/data/partners.registry.ts) (`PARTNER_LEDGER`):
   - Keep `active: false` until affiliate tracking is verified (Phase 3)!

---

## Phase 3 — Partner Formula & Anti-Zombie Audit

Follow [`.agents/skills/authority-partner-engine/SKILL.md`](./.agents/skills/authority-partner-engine/SKILL.md) Stations 1–2:

1. **If Shopify + GoAffPro Partner**:
   - Run the bundled read-only auditor (requires Python 3 + optional `curl_cffi`):
     ```bash
     python .agents/skills/authority-partner-engine/scripts/audit_partner_store.py --domain <merchant-domain> --ref <your-ref-id>
     ```
   - **Check 3 mandatory signals**:
     1. `loader.js` is live on storefront HTML.
     2. `identifiers` vs. `source_identifiers` do NOT collide (e.g., if `identifiers` includes `sub_id`, set `subIdParam: 'gfp_sub_id'`!).
     3. `visit_id > 0` on `https://api2.goaffpro.com/shop?shop=<myshopify>&ref=<ref>`.
   - **Zombie-Portal Trap**: If `visit_id == 0` or zero `loader.js` requests fire, inspect `<store>/pages/affiliate-program` — many brands silently migrate to Impact.com / ShareASale / Awin while leaving their old GoAffPro portal "Approved". Warn the user immediately!
2. **If Impact.com / Amazon Associates / Awin / ClickBank / Direct**:
   - Set `network: 'direct'` (or `'levanta'` / `'impact'`) in `PARTNER_LEDGER` and attach verified outbound tracking URLs cleanly with `rel="sponsored noopener"` and `referrerPolicy="strict-origin-when-cross-origin"`.
3. **Catalog & Media Hygiene**:
   - Pace Shopify `.json` / `.js` requests at `>= 2.0s–2.5s` so merchant CDNs never rate-limit (`403`).
   - Save every product image in `public/images/<brand>/` at **`1200×900` (`4:3`)** (hero at **`1200×800` `3:2`**) as `.webp` `< 150KB`, zero baked-in white pillarbox bars around colored backgrounds, then run:
     ```bash
     npm run optimize:images
     ```
4. **Non-USD Currency Rule**: If the merchant sells in `£`, `€`, or `CA$`, omit `liveDealTarget`, write explicit currency in `priceDisplay`, and add UK slugs to `UK_REGIONAL_SLUGS` in `src/lib/metadata.ts`.

---

## Phase 4 — Build the 6-Tier Search & GEO/AEO Cluster

Replace the `demo-*` starter files with the user's real first cluster (copy shapes from `src/data/templates/new-cluster.template.ts`):
1. **Tier 1/2 — Buying Guide** (`src/data/guides/<slug>.ts`, registered in `src/data/guides/index.ts`):
   - `seoTitle` (`25..60` chars), `seoDescription` (`135..155` chars), `>= 160` words per SKU, calibrated scores `5.0..9.5`, `scoreBreakdown` weights sum to `100` and match `overallScore` to `0.001` exact `.toFixed(1)`.
   - Include `<CompatibilityGateBox />` (when applicable), `<BeforeYouCheckoutCard />` (`>= 4` checkout facts), `<OwnerFeedbackCard />`, `competitionSection` (`>= 3` eliminated rivals), and `>= 4` FAQs.
2. **Tier 3 — Head-to-Head 1v1 Comparison** (`src/data/comparisons/index.ts`):
   - Synced `labScore` matching parent guide, 5-row spec matrix, pros/cons, Choose-A/B decision bullets.
3. **Tier 4 — Zero-Affiliate Mechanism / Troubleshooting Brief** (`src/data/blogs/index.ts`):
   - Pure educational buyer-question or error-code fixer (`>= 750` words, zero affiliate buy CTAs).
4. **Tier 5 — Standalone Single-SKU Review** (`src/data/reviews/index.ts`):
   - `>= 1,200` unique words, 4 analytical sections, 3 honest alternatives, 4+ FAQs, `40..55` word `executiveVerdict.rationale`.
5. **Tier 6 — Interactive Buyer Calculator** (`src/data/tools/index.ts` + `src/components/tools/InteractiveBuyerToolClient.tsx`):
   - Deterministic zero-signup widget tailored to the niche + exact `getToolReferenceFormula()` mirrored to `/llms-full.txt` and `/api/markdown`.
6. **Dispatch Issue `#01`** (`src/data/dispatches.ts`):
   - Concise flagship summary linked from the footer `<NewsletterBand />` (`Read Sample Issue #01 →`).
7. **Remove Demo Files**: Once the first real cluster is wired, delete `demo-portable-power-guide.ts` and `public/images/demo/*` and re-run `npm run optimize:images`.

---

## Phase 5 — Automated Self-Audit & Auto-Fix Loop (10-Point Rubric)

Run the full automated verification command:
```bash
npm run check:all
```

Fix **every** error or warning until exit code `0`, then score the build against this **10-Point Self-Evaluation Rubric**:
1. `eslint --max-warnings=0` + `tsc --noEmit` -> `0` warnings, `0` errors.
2. `validate:data` -> `0` broken cluster links, `0` SEO title/description budget violations, `0` weighted-score rounding drift, `0` banned/unverified coupons, `0` DSHEA violations.
3. `next build` -> all static/SSG routes compiled cleanly, Homepage First Load JS slim (`< 150 kB`).
4. `vitest run` -> 100% pass (including JSON-LD, weighted scores, `4:3` image aspect/zero-pillarbox, `/llms.txt`, `/llms-full.txt`, `/api/markdown` formula parity).
5. `smoke-http.mjs` -> 100% of sitemap + discovery routes (`/feed.xml` Google Discover RSS 2.0, `/llms.txt`, `/llms-full.txt`, `/agents.md`) return `200 OK`, unknown routes return `404`, and `Accept: text/markdown` returns valid `text/markdown`.
6. FTC & Price-Variability Compliance -> affiliate disclosure renders **above** the first `rel="sponsored noopener"` link on every commercial route, and `data-testid="price-variability-note"` renders beneath `"Our Top Picks"` and 1v1 Comparison tables.
7. Zero Demo Leaks -> `grep` confirms zero remaining `example.com`, `ApexFlow Demo`, or `Authority Desk` placeholders.
8. Zero Intrusive Popups -> no modal overlays blocking first paint on mobile or desktop.
9. Responsive Check -> preview `npm run dev` at `1440px`, `768px`, and `375px` (`0` horizontal overflow).
10. Live Partner Tracking Check -> outbound partner URLs contain exact `refParam` / `affiliateId` (and clean unpartnered URLs contain zero fake `?ref=`).

---

## Phase 6 — Guided Login & Live Deployment (Vercel + Cloudflare + GSC)

Follow [`docs/DEPLOY_VERCEL_CLOUDFLARE.md`](./docs/DEPLOY_VERCEL_CLOUDFLARE.md) step-by-step with the user:
1. Guide the user to log in safely via browser (`npx vercel login` or GitHub + Vercel Dashboard) — never ask for passwords.
2. Deploy to Vercel Production and verify `200 OK` on the live domain.
3. Guide Cloudflare DNS records (`A` + `CNAME`, Grey Cloud during SSL issuance -> `Full (strict)` SSL mode if proxying).
4. Guide Google Search Console Domain verification (`TXT` record in Cloudflare DNS) + submit `/sitemap.xml`.
5. Run `SITE_ORIGIN=https://<your-domain> npm run ping:indexnow` to verify `HTTP 200` on IndexNow.
