# 2026 SEO + GEO + AEO + Google Search Console Standard

Every route and partner cluster deployed on your production domain must satisfy all four pillars below.

## 1. Google Search Console, Natural-Searcher Titles & Technical SEO

- **Natural-Searcher Title & Meta Budgets**:
  - `<title>`: `25..60` characters (zero truncation in Google SERP). Write the natural query phrase a buyer searches; avoid robotic `"Audit"` / `"Audited"` / `"Math"` suffix repetition.
  - **Honesty Guard**: Never claim `"Tested"` / `"Bench-Tested"` / `"Hands-On"` on spec/COA desk audits. Never title a single-brand/single-merchant lineup hub `"Best <Category>"` in either `<title>` or `<h1>` — use `<Brand> Review (YYYY): <Core Formats / Model Count>`.
  - `<meta name="description">`: `135..155` characters (zero stale category keywords such as `"X-Pac"`, `"carry-weight"`, or `"composite materials"`).
  - **Dynamic Price-Check Stamps & Wirecutter Price-Variability Shield**: Derive all `"Prices checked <Mon YYYY>"` stamps from `formatMonthYear(article.updatedAt)` — never hardcode month strings in shared UI components. Render `data-testid="price-variability-note"` (*"Prices and per-unit math verified <Mon YYYY>; brand promotions and multi-pack tiers may vary at checkout."*) directly below `"Our Top Picks"` and 1v1 Comparison matrices, plus `"promos may vary at checkout"` on `ProductReviewCard` buy strips, while keeping zero static `@type: "Offer"` / `InStock` in JSON-LD so flash-sale changes never trigger reader distrust, AI fact-check flags, or GSC Merchant warnings.
- **Google Discover Readiness (`/feed.xml` RSS 2.0 + `max-image-preview:large`)**:
  - Publish static `/feed.xml` (`src/app/feed.xml/route.ts`, `Content-Type: application/rss+xml; charset=utf-8`, XML-escaped, zero bare `&`) listing all active Guides, Reviews, Comparisons, Blogs, Interactive Tools, and Dispatches sorted newest-first with `>= 1200px` `<media:content>` artwork.
  - Expose `<link rel="alternate" type="application/rss+xml" ... href=".../feed.xml" />` in `<head>` via `alternates.types['application/rss+xml']` in `src/lib/metadata.ts` and explicitly allow `/feed.xml` in `src/app/robots.ts`.
- **Canonical & Dynamic Regional Geo Lock**:
  - Self-referencing `<link rel="canonical">`, `hreflang="en-US"` + `x-default`, `lang="en-US"`, `og:locale="en_US"` by default; non-US regional clusters (e.g., UK Bathroom Deco routes via `isUkRegionalSlug()` in `src/lib/metadata.ts`) emit `hreflang="en-GB"` + `hreflang="en-US"` + `x-default` and `og:locale="en_GB"`.
  - Root `/` `CollectionPage.url` matches Next.js's emitted root canonical (`https://yourdomain.com` when `trailingSlash` is false).
  - `max-image-preview:large`, `max-snippet:-1`, `max-video-preview:-1` on production routes.
  - Keep permanent `308` rescue redirects in `next.config.ts` for malformed Google Alerts / social share query paths (`/<section>&:rest` -> `/<section>`) and legacy locale prefixes (`/th` -> `/`, `/th/:slug` -> `/guides/:slug`).
- **Google Image Sitemap (`<image:loc>`) & XML Escaping (`src/app/sitemap.ts`)**:
  - Populate `images: string[]` on `/guides/[slug]`, `/reviews/[slug]` (`priority: 0.92`; archive `/reviews` at `0.9`), `/tools/[slug]` (`priority: 0.9`; archive `/tools` at `0.88`), `/compare/[slug]`, and `/blog/[slug]` with deduplicated absolute `socialImageUrl(...)` values (emits `xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"` + `<image:loc>`).
  - Exclude generic fallback/brand banners (`/og-editorial.png`, `/og-editorial.svg`, `/logo-512.png`) and any archived partner image directories (`/images/guragear/*`).
  - **XML-Safety Rule**: Reject/escape any URL containing `&`, `<`, `>`, `'`, or `"` before inserting into sitemap `images`.
  - **Accurate Legal `<lastmod>`**: Compute archive/pillar/author `lastModified` dynamically via `max(updatedAt)` of live content, but assign honest static `lastModified` dates to `/about`, `/editorial-standards`, `/affiliate-disclosure`, `/media-kit`, `/contact`, `/privacy`, and `/terms` (never inflate unchanged legal pages to `latestSiteUpdate`).
- **SERP Card Snippet Separator Rule**:
  - Insert `<span className="sr-only">{' — '}</span>` between adjacent `<span>` children inside every `flex items-center justify-between` card metadata row (`PillarFilterArchive`, `KeepReadingGrid`, `HomeHeroRotator`, `HomeWinnerShowroom`, homepage & topic cards) so stripped-text crawlers never concatenate tokens such as `Desk15m` (`!/Desk\d+m/`).
- **Descriptive Media Naming & Long-TTL Caching**:
  - Ban generic `-angle2` / `-angle3` suffixes on all **new** downloaded assets; use descriptive kebab-case descriptors (`-ports-rear.webp`, `-label-panel.webp`, `-in-box.webp`).
  - Delete orphaned asset folders when archiving a partner and regenerate `src/data/image-dimensions.ts` with `npm run optimize:images`.
  - Serve `/images/:path*` with `Cache-Control: public, max-age=31536000, immutable` and omit `Link: </llms.txt>` on both `/images/*` and root binary/data files (`.png`, `.jpg`, `.webp`, `.svg`, `.ico`, `.json`, `.xml`, `.txt`, `.md`).
- **Structured Data (`src/lib/schema.ts`)**:
  - **All-in-One-Page `ItemList` Standard**: On `/guides/[slug]` and `/compare/[slug]`, each `ListItem` wraps a nested `Product` (`item`) holding `url: "<canonical>#product-<id>"`. **Do NOT duplicate outer `ListItem.url`** alongside `item.url`.
  - **Single-Product Review Rich Snippet (`buildReviewJsonLd`)**: On `/reviews/[slug]`, emit top-level `@type: "Product"` (`@id: "<canonical>#product"`) with nested `review` (`@type: "Review"`, `reviewRating` `1..10`, `positiveNotes`, `negativeNotes`, `author`/`reviewedBy` by `@id` reference) plus `@type: "Article"` (`about: { '@id': "<canonical>#product" }`), `BreadcrumbList` (`Home -> Reviews -> <Title>`), and `FAQPage` — with **zero** duplicate JSON-LD `@id` definitions on any page.
  - **Interactive Tool Schema (`buildToolJsonLd`)**: On `/tools/[slug]`, emit `@type: "WebApplication"` (`@id: "<canonical>#webapp"`, `applicationCategory: "UtilitiesApplication"`, `operatingSystem: "All"`, `isAccessibleForFree: true`, **NO `offers`, `Offer`, or `InStock`**), paired with `@type: "Article"` (`about: { '@id': "<canonical>#webapp" }`, deduplicated `@id` `author`/`reviewedBy`), `BreadcrumbList` (`Home -> Buyer Tools -> <Title>`), and `FAQPage`.
  - **Author Deduplication & `reviewedBy`**: Emit the full `author` entity (`@id`) on `Article.author`, reference `{ '@id': authorNode['@id'] }` inside repeated `Product.review.author` nodes, and emit `reviewedBy` whenever `reviewerSlug` differs from `authorSlug` (paired with visible `"Reviewed by ..."` link in `CredentialedByline`; reference by `@id` inside nested `Product.review.reviewedBy`).
  - **Multi-PMID `citation`**: Emit a single PubMed URL string when 1 PMID is cited, or a deduplicated `string[]` via `studyFinding.additionalCitations` when multiple primary studies are cited.
  - **Compare Dual-Image Parity**: Emit both `contenderA.imageUrl` and `contenderB.imageUrl` in `buildCompareJsonLd` `Article.image` and `openGraph.images`.
  - **Product Identifiers & Review Rich Results**: Emit `sku`/`mpn`, `Review` with `reviewRating` (`1..10`), `positiveNotes`, `negativeNotes`, and real `.webp` `Product.image`.
  - **Zero Static Offer Violation**: NEVER emit `@type: "Offer"`, `InStock`, `?ref=`, or external `.gov` `sameAs` in JSON-LD.
  - **Organization Entity Graph**: Keep `buildOrganizationJsonLd()['@graph']` strictly length `2` (`Organization` + `WebSite`), enriched with `contactPoint`, `address`, `knowsAbout`, and `keywords` covering all active partner departments.
- **Preview Noindex Lock, IndexNow & Mandatory GSC Post-Deploy Sync**:
  - `isNoindexDeploy` triggers on `NEXT_PUBLIC_BASE_PATH`, `NEXT_PUBLIC_NOINDEX=true`, `VERCEL_ENV=preview`, or `NEXT_PUBLIC_VERCEL_ENV=preview` — emitting `noindex, nofollow` meta robots AND `Disallow: /` in `robots.txt`.
  - After every production deploy, ALWAYS run `SITE_ORIGIN=https://<your-domain> npm run ping:indexnow` (Bing/IndexNow) AND submit/verify your `/sitemap.xml` in Google Search Console (see `docs/DEPLOY_VERCEL_CLOUDFLARE.md`).

## 2. Full-Abstract PubMed Evidence Verification (NCBI E-utilities)

- Fetch full XML abstracts before publishing or revising any biomedical citation:
  `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=<PMID>&retmode=xml`
- Verify and accurately report:
  1. Verbatim study title, journal, and year.
  2. Exact species & cohort (e.g., weaning rats vs. postmenopausal women vs. elderly subjects) and sample size (`n = ...`).
  3. Whether key significant outcomes come from primary analyses vs. post-hoc baseline-stratified subgroups.
  4. Exact timepoint, mean difference / HR, standard deviation (`±`), and p-value (never round-trip figures from memory).
  5. Strict separation between clinical efficacy meta-analyses and analytical chemistry / stability papers (never cite a human trial PMID to back an aqueous heat-degradation claim).

## 3. 6-Tier Cluster Model, GEO & AEO

- **6-Tier Architecture**:
  1. Multi-brand category roundup (`/guides/best-<category>`) — verified live competing brands only.
  2. Single-brand lineup hub (`/guides/<brand>-review-...`) — `<Brand> Review (YYYY): ...`.
  3. 1v1 Head-to-head comparisons (`/compare/<a-vs-b>`) — cross-brand & intra-brand.
  4. Natural buyer-question / fitment / mechanism guides (`/blog/<slug>`) — `>= 750` rendered words, zero affiliate links.
  5. Standalone single-SKU reviews (`/reviews/[slug]`, `>= 1,200` words, `4` sections, `3` alternatives, `5` FAQs, single-`Product` Rich Snippet schema, wired via `reviewSlugs` and auto cross-linked from `ProductReviewCard`) & newsletter dispatch briefs (`/dispatch/<slug>`, single `<NewsletterBand />`, FTC disclosure above first sponsored CTA, active partner `data-ref-param` / `data-ref-id`).
  6. Interactive buyer calculators & fitment checkers (`/tools` + `/tools/[slug]`, zero-signup client-side utility above the fold, FTC disclosure strictly above first partner CTA, `>= 600` words of formula/methodology prose + `evidenceTable`, `>= 4` FAQs, `WebApplication` JSON-LD with `isAccessibleForFree: true` and zero `Offer`/`InStock`, wired bidirectionally via `clusterLinks.toolSlug`).
- **Calibrated Scoring Unlock (`5.0..9.5`)**:
  - Weighted `scoreBreakdown` criteria weights MUST sum to `100` and round to exact `overallScore` inside `5.0..9.5` across guides, comparisons, and standalone reviews (`validateContentGraph()`). Optional `clusterLinks.reviewSlugs`, `extraCompareSlugs`, and `extraBlogSlugs` support scalable multi-tier clusters with strict vertical isolation.
- **Visible 40–55 Word Answer Capsule**:
  - Every Buying Guide (including `hobby-tech`, `auto-tech`, `smart-home`, `outdoor-field`) renders `editorsPickSpotlight` visibly above `KeyTakeawaysBox`.
  - Every 1v1 Comparison renders `#quick-verdict` above the fold (`y < 680px` on 375px mobile).
- **Agentic Markdown Content Negotiation**:
  - `src/middleware.ts` (`< 1KB`, zero `@/data` imports) rewrites `GET`/`HEAD` requests where `q(text/markdown) > q(text/html)` to `/api/markdown?path=<pathname>`.
  - `src/app/api/markdown/route.ts` emits full `p.editorialParagraphs` + `p.testerLog` on guides, `## Before You Checkout` + `## Real-World Owner Feedback` on guides and standalone reviews, full intro + `ingredientSpotlights` + `prosCons` + `mpn` on comparisons, `Reviewed By` + `Supporting PubMed Citations`, FTC disclosure above reader promo codes on `/dispatch/*`, dynamic Markdown table separators, and omits duplicate `Link` header (already emitted once by `next.config.ts` on non-API/non-binary routes).
  - Verify `Vary: Accept` on `Accept: text/markdown` responses and in `.next/routes-manifest.json` (note: Next.js 15 App Router overwrites `Vary` on static/ISR HTML responses both locally in `next start` and on Vercel Edge with its internal RSC router headers unless fronted by a dedicated Edge proxy such as Cloudflare Workers).
- **LLM Discovery Trinity & Explicit Bot Access (`src/app/robots.ts`)**:
  - Maintain `/llms.txt`, `/llms-full.txt`, and `/agents.md` covering every active vertical.
  - Explicitly allow `Googlebot`, `Bingbot`, `msnbot`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `Claude-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, `DuckAssistBot`.

## 4. Core Web Vitals, RSC Budget, Accessibility & FTC/Privacy Compliance

- **RSC Payload Discipline**:
  - Never serialize the full search index into every page's SSR HTML — serve lazily from static `/search-index.json` (`dynamic = 'force-static'`) with hover/focus prefetch & module cache.
  - Pass minimal serializable props to client components (e.g., `ArticleStickyToc` receives trimmed `{ products, topPick, faqCount, flags }`, never the whole `GuideArticle`).
- **Cold-Load LCP & Zero CLS**:
  - Local `.webp` `< 150KB` with exact `IMAGE_DIMENSIONS` entry (`CLS = 0`).
  - Keep `HomeHeroRotator` deterministically on SSR slide `0` (`priority={true}`) on initial load — never randomly swap slides inside immediate `requestAnimationFrame` on first paint.
  - Zero `opacity: 0` SSR animations; `LiteYoutubeEmbed` renders zero `<iframe>` in SSR HTML.
- **Semantic Hierarchy & Unique DOM IDs**:
  - Strictly 1 `<main>`, 1 `<h1>`, zero skipped heading levels (`h1 -> h2 -> h3`), and zero duplicate DOM `id` attributes across every route (including `/dispatch` and `/dispatch/[slug]`).
- **FTC 16 CFR Part 255 & Privacy**:
  - Every merchant CTA carries `rel="sponsored noopener"`, `referrerPolicy="strict-origin-when-cross-origin"`, and `data-ref-param` / `data-ref-id` when active.
  - Top-of-article FTC disclosure appears strictly **above** the first sponsored CTA on guides, comparisons, and dispatch issues.
  - Disclose cookieless `@vercel/analytics` in both `/privacy` HTML and `/api/markdown` privacy output.
  - Strictly enforce DSHEA / Google Ads compliance on supplement clusters (zero `turkesterone`, `nmn`, `nicotinamide`, `testosterone`, `libido`, `erectile`, `hormone`, `alzheimer`, `anabolic`, `steroid`).
