export type PillarSlug = 'sleep' | 'beauty' | 'performance' | 'recovery';

export type GuideCategoryType = 'consumable' | 'durable';

export type EditorialVertical = 'wellness' | 'gear';

export type CategorySkin =
  | 'wellness'
  | 'hobby-tech'
  | 'auto-tech'
  | 'outdoor-field'
  | 'smart-home';

export function isVisualGearSkin(skin?: CategorySkin): boolean {
  return skin !== undefined && skin !== 'wellness';
}

export interface ProductGallerySlide {
  url: string;
  label: string;
}

export interface TelemetrySpecTile {
  icon:
    | 'flight'
    | 'gnss'
    | 'power'
    | 'kit'
    | 'cpu'
    | 'car'
    | 'wireless'
    | 'screen'
    | 'hdmi';
  label: string;
  value: string;
}

export interface CompatibilityGateRule {
  status: 'supported' | 'conditional' | 'unsupported';
  title: string;
  detail: string;
}

export interface CompatibilityGateConfig {
  eyebrow?: string;
  heading: string;
  rules: CompatibilityGateRule[];
}

export type ImageObjectFit = 'cover' | 'contain';

export type BudgetVerdict = 'Save.' | 'Splurge.' | 'Skip as primary.';

export type AffiliateNetworkType =
  | 'goaffpro'
  | 'levanta'
  | 'amazon'
  | 'sephora'
  | 'dermstore'
  | 'impact'
  | 'direct';

export type EditorialArtworkPreset =
  | 'sea-moss-harvest'
  | 'mineral-spf-lab'
  | 'infrared-sauna-studio'
  | 'magnesium-sleep-neuro'
  | 'electrolyte-hydration'
  | 'botanical-jar'
  | 'mineral-tube'
  | 'infrared-cabin'
  | 'sauna-blanket'
  | 'chelate-capsules'
  | 'electrolyte-sachet'
  | 'expedition-backpack';

export interface OfficialVideoEmbed {
  videoId: string;
  title: string;
  sourceChannelName: string;
  sourceUrl?: string;
  posterUrl?: string;
  caption?: string;
  autoLoopMuted?: boolean;
}

export interface PillarDefinition {
  slug: PillarSlug;
  indexNumber: '01' | '02' | '03' | '04';
  name: string;
  tagline: string;
  description: string;
  editorialFocus: string;
}

export interface AuthorProfile {
  slug: string;
  entityType?: 'Organization' | 'Person';
  name: string;
  initials: string;
  role: string;
  credentials: string;
  shortBio: string;
  fullBio: string[];
  education: string[];
  specialties: string[];
  conflictOfInterestPolicy: string;
  verificationLinks: Array<{
    label: string;
    url: string;
  }>;
}

export interface MerchantCTA {
  label: string;
  url: string;
  network?: AffiliateNetworkType;
  primary?: boolean;
  priceHint?: string;
  refParam?: string;
  affiliateId?: string;
}

export interface ProductSpecItem {
  label: string;
  value: string;
}

export interface ProductScoreBreakdownItem {
  label: string;
  score: number;
  weight?: number;
}

export interface HardwareMatrixRow {
  productId: string;
  modelName: string;
  highlightBadge?: string;
  values: [string, string, string, string];
  ctaUrl: string;
  ctaLabel?: string;
  refParam?: string;
  affiliateId?: string;
}

export interface HardwareComparisonMatrix {
  eyebrow: string;
  heading: string;
  subtitle: string;
  columns: [string, string, string, string];
  rows: HardwareMatrixRow[];
}

export interface GuideProductItem {
  id: string;
  rank: number;
  bestForBadge: string;
  brand: string;
  name: string;
  subtitle: string;
  sku?: string;
  mpn?: string;
  imageUrl?: string;
  imageFit?: ImageObjectFit;
  photoCredit?: string;
  artworkPreset?: EditorialArtworkPreset;
  specimenCode?: string;
  galleryImages?: ProductGallerySlide[];
  quickTelemetryTiles?: TelemetrySpecTile[];
  oneLineVerdict?: string;
  buyItIf?: string;
  skipItIf?: string;
  motionReelSlides?: Array<{ url: string; caption: string }>;
  officialVideoEmbed?: OfficialVideoEmbed;
  price: number;
  priceDisplay?: string;
  subscriptionPrice?: number;
  subscriptionNote?: string;
  formatRoleLabel?: string;
  servingsPerContainer?: number;
  servingUnitLabel?: string;
  servingsPerDay?: number;
  durableOwnershipNote?: string;
  overallScore?: number;
  scoreBreakdown?: ProductScoreBreakdownItem[];
  testerLog?: string;
  /**
   * Coupon badge renders ONLY when both `couponCode` is non-empty AND `couponVerified === true`.
   */
  couponCode?: string;
  couponVerified?: boolean;
  couponNote?: string;
  specs: ProductSpecItem[];
  pros: string[];
  cons: string[];
  whyWeLikeIt: string;
  editorialParagraphs?: string[];
  verdictType: BudgetVerdict;
  verdictDetail: string;
  ctas: MerchantCTA[];
}

export interface ComputedUnitEconomicsRow {
  productId: string;
  rank: number;
  brand: string;
  name: string;
  bestForBadge: string;
  formatRoleLabel?: string;
  containerPrice: number;
  subscriptionPrice?: number;
  subscriptionNote?: string;
  servingsPerContainer: number;
  servingUnitLabel: string;
  costPerServing: number;
  monthlyCost: number | null;
  verdictType: BudgetVerdict;
  primaryCta: MerchantCTA;
  isLowestUnitCost: boolean;
}

export interface ShortVersionPick {
  badge: string;
  productId?: string;
  productName: string;
  anchorId?: string;
  summary: string;
  unitMetric?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export interface RitualStep {
  time: string;
  windowLabel: string;
  title: string;
  instruction: string;
  protocolNote?: string;
}

export interface ClinicalStudyCard {
  eyebrow?: string;
  studyTitle: string;
  journal: string;
  year: number;
  studyDesign: string;
  keyFinding: string;
  limitations: string;
  pubmedUrl: string;
  pmid: string;
  additionalCitations?: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BeforeYouCheckoutItem {
  label: string;
  value: string;
  tone?: 'positive' | 'neutral' | 'caution';
}

export interface BeforeYouCheckoutConfig {
  eyebrow?: string;
  heading: string;
  summary?: string;
  items: BeforeYouCheckoutItem[];
}

export interface OwnerFeedbackConfig {
  eyebrow?: string;
  heading: string;
  contextNote: string;
  praise: string[];
  complaints: string[];
}

export interface GuideArticle {
  slug: string;
  pillar: PillarSlug;
  vertical: EditorialVertical;
  categorySkin?: CategorySkin;
  guideType: GuideCategoryType;
  seoTitle: string;
  seoDescription: string;
  showUnitEconomicsLeaderboard?: boolean;
  leaderboardMode?: 'category' | 'lineup-matrix';
  leaderboardUnitColumnLabel?: string;
  eyebrow: string;
  title: string;
  sapo: string;
  authorSlug: string;
  reviewerSlug?: string;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  testingStatLine: string;
  heroImageUrl?: string;
  heroImageFit?: ImageObjectFit;
  heroImagePosition?: string;
  heroPhotoCredit?: string;
  heroArtworkPreset: EditorialArtworkPreset;
  heroCaption: string;
  officialVideoEmbed?: OfficialVideoEmbed;
  shortVersionPicks: ShortVersionPick[];
  buyingDecision?: {
    placement?: 'after-price-table';
    heading: string;
    intro: string;
    options: Array<{ label: string; detail: string; productId: string }>;
    note?: string;
  };
  introDropCapParagraph: string;
  introParagraphs: string[];
  introDrawerLabel?: string;
  compatibilityGate?: CompatibilityGateConfig;
  beforeYouCheckout?: BeforeYouCheckoutConfig;
  ownerFeedback?: OwnerFeedbackConfig;
  medicalDisclaimer: string;
  keyTakeaways: string[];
  editorsPickSpotlight: {
    productId: string;
    kicker: string;
    headline: string;
    rationale: string;
    decisiveMetric: string;
  };
  testingMethodology: {
    heading: string;
    sources?: Array<{ label: string; url: string }>;
    scoringWeights?: Array<{
      label: string;
      weight: number;
    }>;
    paragraphs: string[];
  };
  products: GuideProductItem[];
  hardwareComparisonMatrix?: HardwareComparisonMatrix;
  competitionSection?: {
    eyebrow?: string;
    heading: string;
    intro: string;
    eliminated: Array<{
      name: string;
      reason: string;
    }>;
  };
  ritualTimeline: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    steps: RitualStep[];
  };
  /**
   * Optional for pure mechanical/hardware guides where clinical biomedical trials do not apply.
   */
  studyFinding?: ClinicalStudyCard;
  bottomLine: {
    heading: string;
    paragraphs: string[];
  };
  clusterLinks: {
    compareSlug: string;
    blogSlug: string;
    toolSlug?: string;
    reviewSlugs?: string[];
    extraCompareSlugs?: string[];
    extraBlogSlugs?: string[];
  };
  faqs: FaqItem[];
}

export interface CompareContender {
  brand: string;
  name: string;
  badge: string;
  tagline: string;
  sku?: string;
  mpn?: string;
  priceDisplay: string;
  unitMetric: string;
  labScore: string;
  bestFor: string;
  imageUrl?: string;
  imageFit?: ImageObjectFit;
  photoCredit?: string;
  artworkPreset: EditorialArtworkPreset;
  specimenCode: string;
  ctaLabel: string;
  ctaUrl: string;
  refParam?: string;
  affiliateId?: string;
  couponCode?: string;
  couponVerified?: boolean;
}

export interface HeadToHeadRow {
  criterion: string;
  contenderAValue: string;
  contenderBValue: string;
  winner: 'A' | 'B' | 'Tie';
}

export interface IngredientSpotlightItem {
  tag: string;
  title: string;
  mechanism: string;
  advantageNote: string;
}

export interface CompareArticle {
  slug: string;
  pillar: PillarSlug;
  vertical: EditorialVertical;
  categorySkin?: CategorySkin;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  title: string;
  sapo: string;
  quickVerdictSummary?: string;
  authorSlug: string;
  reviewerSlug?: string;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  correctionNote?: {
    date: string;
    label: string;
    summary: string;
  };
  introDropCapParagraph: string;
  introParagraphs: string[];
  contenderA: CompareContender;
  contenderB: CompareContender;
  headToHeadRows: HeadToHeadRow[];
  ingredientSpotlights: [
    IngredientSpotlightItem,
    IngredientSpotlightItem,
    IngredientSpotlightItem,
    IngredientSpotlightItem,
  ];
  prosCons: {
    contenderA: { pros: string[]; cons: string[] };
    contenderB: { pros: string[]; cons: string[] };
  };
  chooseThisIf: {
    chooseA: string[];
    chooseB: string[];
  };
  finalVerdict: {
    heading: string;
    paragraphs: string[];
  };
  clusterLinks: {
    guideSlug: string;
    blogSlug: string;
    toolSlug?: string;
    reviewSlugs?: string[];
    extraCompareSlugs?: string[];
    extraBlogSlugs?: string[];
  };
  faqs: FaqItem[];
}

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  callout?: {
    label: string;
    body: string;
  };
  evidenceTable?: {
    caption: string;
    headers: [string, string, string];
    rows: Array<[string, string, string]>;
  };
}

export interface BlogArticle {
  slug: string;
  pillar: PillarSlug;
  vertical: EditorialVertical;
  categorySkin?: CategorySkin;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  title: string;
  sapo: string;
  authorSlug: string;
  reviewerSlug?: string;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  heroImageUrl?: string;
  heroImageFit?: ImageObjectFit;
  heroImagePosition?: string;
  heroPhotoCredit?: string;
  heroArtworkPreset: EditorialArtworkPreset;
  heroCaption: string;
  medicalDisclaimer: string;
  keyTakeaways: string[];
  introDropCapParagraph: string;
  sections: BlogSection[];
  studyFinding?: ClinicalStudyCard;
  clusterLinks: {
    compareSlug: string;
    guideSlug: string;
    toolSlug?: string;
    reviewSlugs?: string[];
    extraCompareSlugs?: string[];
    extraBlogSlugs?: string[];
  };
  faqs: FaqItem[];
}

export interface ReviewArticle {
  slug: string;
  productId: string;
  pillar: PillarSlug;
  vertical: EditorialVertical;
  categorySkin?: CategorySkin;
  guideType: GuideCategoryType;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  title: string;
  sapo: string;
  authorSlug: string;
  reviewerSlug?: string;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  product: GuideProductItem;
  executiveVerdict: {
    kicker: string;
    headline: string;
    rationale: string;
    decisiveMetric: string;
  };
  compatibilityGate?: CompatibilityGateConfig;
  beforeYouCheckout?: BeforeYouCheckoutConfig;
  ownerFeedback?: OwnerFeedbackConfig;
  medicalDisclaimer: string;
  keyTakeaways: string[];
  introDropCapParagraph: string;
  sections: BlogSection[];
  alternatives: Array<{
    name: string;
    summary: string;
    href?: string;
  }>;
  studyFinding?: ClinicalStudyCard;
  bottomLine: {
    heading: string;
    paragraphs: string[];
  };
  clusterLinks: {
    guideSlug: string;
    compareSlug: string;
    blogSlug: string;
    toolSlug?: string;
    reviewSlugs?: string[];
    extraCompareSlugs?: string[];
    extraBlogSlugs?: string[];
  };
  faqs: FaqItem[];
}

export type InteractiveToolKind = 'unit-cost-roi-calculator';

export interface InteractiveToolProductOption {
  id: string;
  brand: string;
  name: string;
  badge: string;
  priceDisplay: string;
  netAfterCodeDisplay?: string;
  keyMetric: string;
  summary: string;
  ctaLabel: string;
  ctaUrl: string;
  reviewHref?: string;
  couponCode?: string;
  couponVerified?: boolean;
  couponNote?: string;
}

export interface InteractiveToolArticle {
  slug: string;
  toolKind: InteractiveToolKind;
  pillar: PillarSlug;
  vertical: EditorialVertical;
  categorySkin: CategorySkin;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  title: string;
  sapo: string;
  authorSlug: string;
  reviewerSlug?: string;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  heroImageUrl: string;
  heroImageFit?: ImageObjectFit;
  heroImagePosition?: string;
  heroPhotoCredit: string;
  heroArtworkPreset: EditorialArtworkPreset;
  heroCaption: string;
  introDropCapParagraph: string;
  keyTakeaways: string[];
  medicalDisclaimer: string;
  compatibilityGate?: CompatibilityGateConfig;
  productOptions: InteractiveToolProductOption[];
  sections: BlogSection[];
  studyFinding?: ClinicalStudyCard;
  faqs: FaqItem[];
  clusterLinks: {
    guideSlug: string;
    compareSlug: string;
    blogSlug: string;
    reviewSlugs?: string[];
    extraCompareSlugs?: string[];
    extraBlogSlugs?: string[];
  };
}

export interface UnifiedEditorialCard {
  kind: 'guide' | 'review' | 'compare' | 'blog' | 'tool';
  slug: string;
  href: string;
  pillar: PillarSlug;
  vertical: EditorialVertical;
  pillarName: string;
  eyebrow: string;
  title: string;
  sapo: string;
  authorName: string;
  authorCredentials: string;
  updatedAt: string;
  readTimeMinutes: number;
  artworkPreset: EditorialArtworkPreset;
  imageUrl?: string;
  imageFit?: ImageObjectFit;
  imagePosition?: string;
  photoCredit?: string;
}
