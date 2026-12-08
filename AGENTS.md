# AGENTS.md — Authority Site Starter (Self-Driving AI Playbook)

You are operating inside **Authority Site Starter**, a production-ready Next.js 15 App Router 6-Tier Authority Affiliate & GEO/AEO Editorial Engine.

## 0. Mandatory First Check (Auto-Onboarding Trigger)
Before editing random files, inspect `src/data/site.config.ts` and `src/data/guides/index.ts`.
- **If the site still contains the default starter brand (`Authority Desk` / `https://example.com`) OR the `demo-portable-power-stations-lifepo4-guide` demo cluster**, immediately read and execute [`AI_ONBOARDING_PLAYBOOK.md`](./AI_ONBOARDING_PLAYBOOK.md) end-to-end (Phases 1 → 6).
- **For adding any affiliate partner or content cluster**, read and follow [`.agents/skills/authority-partner-engine/SKILL.md`](./.agents/skills/authority-partner-engine/SKILL.md).
- **For deploying live to Vercel + connecting Cloudflare DNS + Google Search Console**, read and follow [`docs/DEPLOY_VERCEL_CLOUDFLARE.md`](./docs/DEPLOY_VERCEL_CLOUDFLARE.md).

## 1. Non-Negotiable Quality, SEO, GEO & Ethics Guardrails
1. **Zero Duplicate Demo Content on Production**: Remove all `demo-*` starter articles and synthetic `public/images/demo/*` images as soon as the user's first real niche cluster is published—never index `example.com` demo placeholders on Google.
2. **Anti-Zombie Partner Guard (GoAffPro / Affiliate Networks)**:
   - Never mark a GoAffPro merchant `active: true` in `src/data/partners.registry.ts` until you verify live `loader.js`, check `identifiers` vs. `source_identifiers` (prevent `sub_id` collision!), and confirm `visit_id > 0`.
   - If a merchant's storefront no longer loads GoAffPro `loader.js` or returns `visit_id == 0`, check `<store>/pages/affiliate-program` for network migrations (Impact.com, Awin, ShareASale, UpPromote). Warn the user and **never** send traffic to a dead zombie portal.
3. **Zero Fabricated Claims, Coupons, or Citations**:
   - Never fabricate `"Hands-On Tested"` or `"Bench-Tested"` badges when conducting specification, COA, and literature audits.
   - Never display a promo code without setting `couponVerified: true` after verifying it on the live checkout cart.
   - Never fabricate PubMed PMIDs or third-party YouTube embeds (official brand channels only via YouTube `oEmbed`).
4. **Zero Intrusive Popups**: Never add screen-blocking newsletter popups, spin-wheels, or fake discount modals (triggers Google mobile Intrusive Interstitial Penalty and cuts outbound affiliate CTR). Keep `<NewsletterBand />` inline/footer with proof-first sample dispatch links.
5. **Exact Math & GEO/AEO Machine Parity**:
   - Every product `scoreBreakdown` MUST sum to `100` weight and match `overallScore` to `0.001` exact `.toFixed(1)` rounding.
   - Every interactive calculator (`src/components/tools/InteractiveBuyerToolClient.tsx`) MUST mirror its exact deterministic equation and worked baseline inside `getToolReferenceFormula()` (`src/data/tools/index.ts`) so non-JS AI crawlers reading `/llms-full.txt` and `/api/markdown` see identical math.
   - Keep `src/middleware.ts` minimal (`< 1.5KB`) and preserve `Accept: text/markdown` negotiation + `Vary: Accept` + `Link: </llms.txt>; rel="llms-txt"`.
6. **Cross-Platform & Auth Safety**:
   - Never assume macOS-only paths or Unix shell commands—support Windows PowerShell and macOS/Linux cleanly using Node.js `npm` scripts.
   - Never ask the user to paste raw account passwords into chat. Guide them through official browser OAuth (`npx vercel login`), Cloudflare DNS dashboards, and `.env.local` (never committed to Git).

## 2. Mandatory Self-Audit Gate Before Declaring Done
Always run the full automated verification suite and fix every single error/warning before finishing or deploying:

```bash
npm run check:all
```

This runs: `eslint --max-warnings=0` -> `tsc --noEmit` -> `validate:data` -> `next build` -> `vitest run` -> live HTTP + Markdown negotiation smoke test (`smoke-http.mjs`).
