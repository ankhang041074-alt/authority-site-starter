# Multi-Archetype Category Skin Design Tokens

This starter engine routes every niche cluster through `data-category-skin` (`src/app/globals.css`) and `isVisualGearSkin(skin)` (`src/types/editorial.ts`).

## 1. Skin Matrix

| Token | `wellness` (Default) | `hobby-tech` (Hangar Slate) | `auto-tech` (Connected Cockpit) | `smart-home` (Warm Connected Home) | `outdoor-field` (Sandstone Trail) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F7F6F2` | `#EEF2F6` | `#F1F5F9` | `#FAF7F2` | `#EFECE6` |
| `--bg-surface` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` |
| `--color-ink` | `#14171A` | `#0F172A` | `#0B1120` | `#1C1917` | `#1A241E` |
| `--color-hero-sub` | `#373D44` | `#334155` | `#334155` | `#44403C` | `#34403A` |
| `--color-muted` | `#525860` | `#475569` | `#475569` | `#57534E` | `#4E5B54` |
| `--color-cta` | `#14171A` | `#EA580C` | `#0284C7` | `#B45309` | `#C2410C` |
| `--color-cta-hover` | `#2A3037` | `#C2410C` | `#0369A1` | `#92400E` | `#9A3412` |
| `--color-amber` | `#0F6E56` | `#C2410C` | `#0369A1` | `#B45309` | `#1B4332` |
| Heading Font | `Newsreader` (500) | `Plus Jakarta Sans` (700) | `Plus Jakarta Sans` (700) | `Plus Jakarta Sans` (700) | `Plus Jakarta Sans` (700) |
| Card Ribbon BG | `#F7F6F2` | `#0F172A` | `#0B1120` | `#1C1917` | `#1B4332` |
| Rank Badge BG | `#14171A` | `#EA580C` | `#0284C7` | `#B45309` | `#C2410C` |
| Score Pill Color | `#0F6E56` | `#FDBA74` | `#7DD3FC` | `#FCD34D` | `#FDE68A` |
| `isVisualGearSkin()` | `false` | `true` | `true` | `true` | `true` |

## 2. Homepage Winner Ribbon Accents (`src/components/home/HomeWinnerShowroom.tsx`)

The Homepage `#1 Ranked Products` showroom dynamically themes each winner card ribbon from `guide.categorySkin`:
- `auto-tech`: `bg-[#0B1120]`, award tag `text-[#7DD3FC]`, score badge `bg-[#0284C7]`
- `hobby-tech`: `bg-[#0F172A]`, award tag `text-[#FDBA74]`, score badge `bg-[#EA580C]`
- `smart-home`: `bg-[#1C1917]`, award tag `text-[#FDE68A]`, score badge `bg-[#B45309]`
- `outdoor-field`: `bg-[#1B4332]`, award tag `text-[#FDE68A]`, score badge `bg-[#C2410C]`
- `wellness`: `bg-[var(--bg-canvas)]`, award tag `text-[var(--color-amber)]`, score badge `bg-[var(--color-ink)]`

## 3. `TelemetrySpecTile` Icon Vocabulary (`ProductReviewCard.tsx`)

Available icons on `quickTelemetryTiles` (rendered in a 2×2 grid whenever `isVisualGearSkin(skin)` is `true`):
- **Rotorcraft / Flight**: `'flight'` (`Clock`), `'gnss'` (`Compass`), `'power'` (`Zap`), `'kit'` (`Radio`)
- **Auto-Tech / Cockpit & Smart Home**: `'cpu'` (`Cpu`), `'car'` (`CarFront`), `'wireless'` (`Wifi`), `'screen'` (`MonitorPlay`), `'hdmi'` (`Cable`)

## 4. `<CompatibilityGateBox />` Contract

Attach `compatibilityGate` on `GuideArticle` whenever buyers must qualify hardware fitment, Wi-Fi band requirements, or safety gates before checkout (e.g., OEM wired CarPlay vs. BMW iDrive 6/7/8/8.5, 2.4 GHz Wi-Fi vs. 5 GHz mesh routers, or supplement safety checks):

```ts
compatibilityGate: {
  eyebrow: 'VEHICLE COMPATIBILITY GATE · CHECK BEFORE BUYING',
  heading: 'Will a Binize CarPlay AI Box Work With Your Factory Stereo?',
  rules: [
    { status: 'supported', title: '...', detail: '...' },
    { status: 'conditional', title: '...', detail: '...' },
    { status: 'unsupported', title: '...', detail: '...' },
  ],
}
```

- `supported`: Emerald accent (`#0F6E56`) + `CheckCircle2`
- `conditional`: Amber accent (`#B45309`) + `AlertTriangle`
- `unsupported`: Crimson accent (`#B93829`) + `XCircle`

## 5. Anti-Hardcode Rules Across Verticals

- **Explicit Cluster Skin Parity**: Always set `categorySkin` explicitly on the Guide, Compare, **and** Blog entry of every non-wellness cluster (do not rely solely on `vertical === 'gear'` fallbacks).
- **Open Visual-Gear Prose & Compact Spec Drawer**: Render `intro`, `<MedicalDisclaimerBox />`, `pros`/`cons`, `whyWeLikeIt`, `editorialParagraphs`, and `testerLog` **open in the DOM** on every `isVisualGearSkin(skin)` guide (never hide editorial reviews inside closed `<details>` drawers; only optional `Full Specification Table` uses `<details>` when `quickTelemetryTiles` are present).
- **Standalone Review Zero-Duplication**: Pass `isStandaloneReview={true}` to `ProductReviewCard` on `/reviews/[slug]` so it renders open specs, tester log, and Pros/Cons while omitting parent-guide `whyWeLikeIt`/`editorialParagraphs`.
- **Disclaimer Box**: Pass `vertical={article.vertical}` to `<MedicalDisclaimerBox />` (`Clinical & Safety Notice:` on `wellness` vs. `Safety & Compliance Notice:` on `gear`).
- **Cluster Navigation Cards**: Resolve all `reviewSlugs[]`, `extraCompareSlugs[]`, and `extraBlogSlugs[]` via `buildClusterNavCardList()` (`src/lib/cluster-cards.ts`): `gear` articles emit `ENGINEERING & TECHNICAL BRIEF` / `Read the Engineering Breakdown`; `wellness` articles emit `CLINICAL & EVIDENCE EXPLAINER` / `Read Clinical Deep Dive`.
- **Video Toggle Aria Label**: Always generic (`Unmute official product demo` / `Mute official product demo`).
