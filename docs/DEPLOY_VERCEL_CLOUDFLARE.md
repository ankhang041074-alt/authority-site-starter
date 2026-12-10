# Deploy Guide: Vercel + Cloudflare DNS + Google Search Console + IndexNow

> **Security Rule for AI Agents & Site Owners:**
> Never paste GitHub, Vercel, or Cloudflare passwords into AI chat. Every login below uses official browser OAuth (`npx vercel login`) or your own browser dashboard.

---

## 1. Choose Your Hosting Path (Why Vercel + Cloudflare DNS Is Recommended)

This Next.js 15 App Router engine uses:
- Server-rendered & ISR routes (`revalidate = 900` live Shopify deal tracker)
- Edge middleware (`src/middleware.ts`) for `Accept: text/markdown` AI content negotiation
- Dynamic API routes (`/api/markdown`, `/api/newsletter`)

**Recommended Architecture:**
- **Host / Compute:** **Vercel** (Hobby free tier or Pro) — native zero-config support for Next.js 15 App Router, ISR, and Edge Middleware.
- **Domain / DNS / Security:** **Cloudflare** (Free DNS plan) — fast global DNS, easy TXT verification for Google Search Console, optional WAF/DDoS protection.

> *Note on Cloudflare Workers/Pages hosting:* Deploying Next.js 15 App Router directly onto Cloudflare Workers requires adding `@opennextjs/cloudflare` + `wrangler.jsonc` adapter layers. Unless you explicitly need Cloudflare-only compute, hosting on **Vercel** + managing DNS on **Cloudflare** gives you 100% reliability in under 5 minutes.

---

## 2. Step-by-Step: Login & Deploy to Vercel

### Option A — Fastest Path via Vercel CLI (Works Even Without `git` on Windows!)

1. Run login in your terminal (this prints a link and opens your browser so you click **Continue / Authorize** safely):
   ```bash
   npx vercel login
   ```
2. Link and create your project on Vercel (answer the interactive prompts: create new project, accept detected `Next.js` framework):
   ```bash
   npx vercel link
   ```
3. Set any environment variables in Vercel Dashboard (`Project -> Settings -> Environment Variables`) if you use them (e.g., `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`, `BUTTONDOWN_API_KEY`, etc.).
4. Deploy live to Production:
   ```bash
   npx vercel --prod
   ```
5. Open the returned `https://<project>.vercel.app` URL to verify your live site!

### Option B — Recommended Long-Term Path via Your Own Private GitHub Repo + Vercel

1. Install Git (Windows: `winget install Git.Git`, macOS: `xcode-select --install`).
2. Create a **new Private repository** on your own GitHub account (e.g., `https://github.com/<you>/<your-brand>`).
3. Push your rebranded site (confirm `.env.local` is ignored via `.gitignore`):
   ```bash
   git init
   git add -A
   git commit -m "feat: initial authority site launch"
   git branch -M main
   git remote add origin https://github.com/<you>/<your-brand>.git
   git push -u origin main
   ```
4. Go to `https://vercel.com/new` -> **Continue with GitHub** -> select your new private repo -> click **Deploy**.
   - Every branch push creates a safe Preview URL (automatically `noindex, nofollow` via `VERCEL_ENV=preview`).
   - Every push to `main` auto-deploys to Production.

---

## 3. Step-by-Step: Connect Custom Domain on Cloudflare DNS -> Vercel

1. **Add Domain in Vercel First:**
   - Open Vercel Dashboard -> your project -> **Settings -> Domains** -> click **Add**.
   - Enter `yourdomain.com` (Vercel will also offer redirecting `www.yourdomain.com` -> `yourdomain.com` — **accept that recommendation** so there is one clean canonical host!).
   - Keep the Vercel screen open to read the exact DNS values it requests.

2. **Add DNS Records in Cloudflare:**
   - Log in to `https://dash.cloudflare.com` -> select `yourdomain.com` -> **DNS -> Records** -> **Add record**.
   - Add the two exact records Vercel shows (standard Vercel records):

   | Type | Name | Target / IPv4 | Proxy Status (Initial Setup) | TTL |
   | :--- | :--- | :--- | :--- | :--- |
   | `A` | `@` | `76.76.21.21` *(or exact IP shown by Vercel)* | **DNS only (Grey Cloud)** | Auto |
   | `CNAME` | `www` | `cname.vercel-dns.com` *(or exact CNAME shown by Vercel)* | **DNS only (Grey Cloud)** | Auto |

3. **CRITICAL SSL / Redirect-Loop Guardrail (DO NOT SKIP):**
   - Keep both records on **DNS only (Grey Cloud)** while Vercel issues its Let's Encrypt TLS certificate (takes 30–120 seconds until Vercel shows **Valid Configuration**).
   - **If you later turn on Cloudflare Proxy (Orange Cloud):**
     - Go to Cloudflare -> **SSL/TLS -> Overview** and set encryption mode strictly to **`Full (strict)`**.
     - **NEVER use `Flexible` SSL** with Vercel — it causes an infinite `ERR_TOO_MANY_REDIRECTS` crash!
     - Never create a Cloudflare Cache Rule that strips the `Vary: Accept` header, or `Accept: text/markdown` AI negotiation will serve cached HTML to Markdown clients.

4. **Verify Live Domain & Headers:**
   ```bash
   curl -sI https://yourdomain.com/
   curl -sI https://yourdomain.com/llms.txt
   curl -sI -H "Accept: text/markdown" https://yourdomain.com/
   ```
   Confirm:
   - `https://yourdomain.com/` returns `HTTP/2 200` with `link: </llms.txt>; rel="llms-txt"`
   - `Accept: text/markdown` returns `content-type: text/markdown; charset=utf-8`

---

## 4. Post-Deploy: Google Search Console + IndexNow Verification

### A. Google Search Console (Fastest via Cloudflare TXT Record)
1. Open `https://search.google.com/search-console` -> **Add property** -> choose **Domain** (left box) -> enter `yourdomain.com`.
2. Copy the `google-site-verification=...` TXT string Google gives you.
3. In Cloudflare -> **DNS -> Records -> Add record**:
   - Type: `TXT` | Name: `@` | Content: paste the `google-site-verification=...` string | TTL: Auto -> **Save**.
4. Return to Google Search Console and click **Verify** (usually succeeds within 10–60 seconds).
5. In GSC left menu -> **Sitemaps**, submit **BOTH** endpoints below (Google officially supports both XML Sitemaps and RSS 2.0 feeds in the Sitemaps panel):
   - `sitemap.xml` -> for **Google Search & Google Images** (`<image:loc>`)
   - `feed.xml` -> for **Google Discover** & rapid new-article crawling

### B. IndexNow (Bing, Yahoo, DuckDuckGo, ChatGPT Search & Perplexity Discovery)
1. Ensure you already ran `npm run init:indexnow` before deploying (so `https://yourdomain.com/<your-32-hex-key>.txt` returns `200 OK`).
2. Ping IndexNow with all URLs from your live sitemap:
   ```bash
   # macOS / Linux:
   SITE_ORIGIN=https://yourdomain.com npm run ping:indexnow

   # Windows PowerShell:
   $env:SITE_ORIGIN="https://yourdomain.com"; npm run ping:indexnow
   ```
3. Confirm both `api.indexnow.org` and `www.bing.com/indexnow` return `HTTP 200` (or `202`).

### C. Master 6-Antenna Post-Launch Verification Checklist (Never Skip on Any New Site)
Before declaring a new site live, verify all 6 built-in discovery antennas return `200 OK`:
1. **`/sitemap.xml`** (with `<image:loc>` WebP artwork) -> Google Search & Google Images.
2. **`/feed.xml`** (RSS 2.0 with `1200px` `<media:content>` + `<head>` `application/rss+xml` link) -> Google Discover & news aggregators (submit in GSC `Sitemaps` alongside `sitemap.xml`).
3. **`IndexNow`** (`/<32-hex-key>.txt` + `npm run ping:indexnow`) -> instant push to Bing, Yahoo & DuckDuckGo (powers ChatGPT Search).
4. **`/llms.txt` + `/llms-full.txt`** -> structured catalog & deterministic calculator baseline formulas for ChatGPT, Perplexity, Claude & Gemini.
5. **`/agents.md` + `Accept: text/markdown`** -> clean zero-chrome Markdown content negotiation for autonomous AI agents.
6. **Zero-Error `JSON-LD` Schema + Wirecutter Price-Variability Footnote** -> `1..10` review ratings, deduplicated `@id` author/reviewer entities, zero `@type: "Offer"` / `InStock` (prevents GSC Merchant price-mismatch warnings), and visible checkout promo variability notice.
*(Optional Off-Site Authority Boost: publish an open-source MIT benchmark/calculator repository on GitHub citing your `/tools/*` and `/blog/*` pages with zero affiliate `?ref=` links so `DR 96` developer & AI crawlers anchor your domain as the primary formula source.)*

---

## 5. Quick Troubleshooting Table

| Symptom | Root Cause | Instant Fix |
| :--- | :--- | :--- |
| `ERR_TOO_MANY_REDIRECTS` | Cloudflare SSL set to `Flexible` while Orange Cloud is on | Switch Cloudflare **SSL/TLS** to **`Full (strict)`** |
| Vercel stuck on *Generating SSL Certificate* | Cloudflare Orange Cloud blocking HTTP-01 challenge | Temporarily switch `@` and `www` to **Grey Cloud (DNS only)** until Vercel turns green |
| `npm run ping:indexnow` fails HTTP 404 on key file | Forgot to run `npm run init:indexnow` before deploy | Run `npm run init:indexnow`, redeploy, then re-run `npm run ping:indexnow` |
| Google sees `noindex` on production | `NEXT_PUBLIC_NOINDEX=true` or `NEXT_PUBLIC_BASE_PATH` left set in Vercel Env | Remove both env vars in Vercel Project Settings and redeploy |
| Preview URLs showing up on Google | Never happens — `VERCEL_ENV=preview` automatically sends `noindex, nofollow` and `robots.txt Disallow: /` | Built-in safety guardrail |
