# Authority Site Starter — 6-Tier SEO / GEO / AEO Editorial & Affiliate Engine

White-label **Next.js 15 App Router** authority-review & affiliate publication engine with built-in **AI self-onboarding**, **6-tier topical clusters**, **interactive buyer calculators**, **GEO/AEO machine-discovery endpoints** (`/llms.txt`, `/llms-full.txt`, `/agents.md`, `Accept: text/markdown`), **automated self-audit gates (`npm run check:all`)**, and **Vercel + Cloudflare DNS deployment playbooks**.

> **Zero private data included:** Ships cleanly with 1 fictional `*.example` demo cluster so you can verify `npm run check:all` in 60 seconds, then let your AI coding assistant rebrand and replace it with your own niche without duplicate-content risk.

---

## 1. Quick Start — Download WITHOUT Installing `git` (Windows & macOS)

### Windows (PowerShell — không cần cài `git` hay `gh`)
Mở PowerShell tại thư mục muốn làm web (ví dụ `C:\MMO\WEBSITE`) rồi dán nguyên khối này:

```powershell
$zip = "authority-site-starter.zip"
Invoke-WebRequest -Uri "https://github.com/ankhang041074-alt/authority-site-starter/archive/refs/heads/main.zip" -OutFile $zip
Expand-Archive -Path $zip -DestinationPath "." -Force
Move-Item -Path ".\authority-site-starter-main\*" -Destination "." -Force
Remove-Item -Path ".\authority-site-starter-main", $zip -Recurse -Force
npm install
npm run check:all
```

### macOS / Linux (Terminal — không cần `git`)
```bash
curl -L https://github.com/ankhang041074-alt/authority-site-starter/archive/refs/heads/main.zip -o starter.zip \
  && unzip -q starter.zip \
  && mv authority-site-starter-main/* authority-site-starter-main/.[!.]* . 2>/dev/null || true \
  && rm -rf authority-site-starter-main starter.zip \
  && npm install \
  && npm run check:all
```

### Hoặc nếu máy đã cài `git`
```bash
git clone https://github.com/ankhang041074-alt/authority-site-starter.git my-authority-site
cd my-authority-site
npm install
npm run check:all
```

---

## 2. Prompt Mẫu Để Dán Cho AI Tự Làm Từ A → Z (Codex / Antigravity / Claude Code / Cursor)

Sau khi tải code về (hoặc gửi trực tiếp link repo Public này cho AI), copy nguyên đoạn prompt dưới đây dán cho AI của bạn:

```text
Hãy tải repo Public https://github.com/ankhang041074-alt/authority-site-starter về thư mục hiện tại (nếu máy Windows chưa có git thì tải bản ZIP qua PowerShell theo hướng dẫn trong README.md).
Sau khi tải xong, hãy đọc kỹ AGENTS.md, AI_ONBOARDING_PLAYBOOK.md, .agents/skills/authority-partner-engine/SKILL.md và docs/DEPLOY_VERCEL_CLOUDFLARE.md rồi dẫn tôi đi lần lượt từng bước:
1. Hỏi tôi thông tin Brand, Domain, Ngành hàng, Email và Đối tác Affiliate đầu tiên để rebrand sạch bộ starter và xóa toàn bộ bài Demo.
2. Áp dụng đúng chuẩn công thức 6 tầng (Buying Guide, Single-SKU Review, 1v1 Compare, Zero-Affiliate Brief, Interactive Calculator + công thức GEO/AEO, Dispatch) và kiểm tra chống Zombie Portal / không bịa coupon / điểm trọng số chính xác 0.000 sai số.
3. Tự chạy `npm run check:all` và tự chấm theo bảng 10 tiêu chí trong AI_ONBOARDING_PLAYBOOK.md, tự sửa hết lỗi cho đến khi xanh 100%.
4. Cuối cùng hướng dẫn tôi từng bước tự đăng nhập an toàn (không gửi mật khẩu vào chat) để deploy lên Vercel, trỏ DNS Cloudflare chuẩn SSL Full (strict), xác minh Google Search Console và ping IndexNow.
```

---

## 3. What's Inside the Engine

| Layer | Built-In Capability |
| :--- | :--- |
| **6-Tier Content Architecture** | `/guides/[slug]` · `/reviews/[slug]` · `/compare/[slug]` · `/blog/[slug]` · `/tools/[slug]` · `/dispatch/[slug]` |
| **GEO / AEO Machine Endpoints** | `/llms.txt` · `/llms-full.txt` (with deterministic calculator formulas) · `/agents.md` · `/api/markdown` + Edge `Accept: text/markdown` negotiation |
| **Structured JSON-LD** | `Organization` + `WebSite` · `Product` + nested `Review` · `WebApplication` (`isAccessibleForFree: true`) · `FAQPage` · `BreadcrumbList` |
| **Affiliate & CRO Safety** | Centralized `PARTNER_LEDGER` · clean unpartnered canonical URLs · `rel="sponsored noopener"` · paid-search `gclid`/`sub_id` session bridge · zero intrusive popups |
| **Self-Audit Gates (`npm run check:all`)** | ESLint (`--max-warnings=0`) · TypeScript strict · Data graph & weighted-score validator · Next.js 15 production build · Vitest suite · Dynamic live HTTP + Markdown smoke test |
| **Guides & Skills** | `AGENTS.md` · `AI_ONBOARDING_PLAYBOOK.md` · `.agents/skills/authority-partner-engine/` · `docs/DEPLOY_VERCEL_CLOUDFLARE.md` |

---

## 4. Key npm Commands

```bash
npm run dev              # Local preview at http://localhost:3088
npm run check:all        # Run all automated quality, math, SEO, GEO & HTTP gates
npm run optimize:images  # Convert public/images/** to <150KB WebP & update dimensions manifest
npm run init:indexnow    # Generate your own unique 32-char IndexNow key file
npm run ping:indexnow    # Submit live sitemap URLs to IndexNow (Bing / Yandex / AI search)
npm run gen:social-pack  # Generate Pinterest CSV & social copy for your active partners
```
