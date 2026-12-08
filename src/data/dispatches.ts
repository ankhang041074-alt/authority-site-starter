import { buildMerchantAffiliateUrl } from '@/data/affiliate-links.helper';

export interface DispatchSection {
  heading: string;
  paragraphs?: string[];
  bullets?: Array<{ label: string; detail: string }>;
}

export interface DispatchIssue {
  issueNumber: string;
  slug: string;
  subject: string;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  deskName: string;
  publishedAt: string;
  readTimeMinutes: number;
  summary: string;
  guidePath: string;
  guideLabel: string;
  couponCode?: string;
  couponNote?: string;
  partnerStoreName?: string;
  partnerStoreUrl?: string;
  sections: DispatchSection[];
}

/**
 * STARTER DEMO DISPATCH (Issue #01):
 * Replace with your own verified weekly partner & price-drop dispatches.
 */
export const dispatches: DispatchIssue[] = [
  {
    issueNumber: '01',
    slug: 'demo-lifepo4-portable-power-spec-dispatch',
    subject: 'Dispatch #01 (Demo): Portable LiFePO4 Usable Wh & Solar MPPT Spec Audit',
    seoTitle: 'Dispatch #01: Portable LiFePO4 Spec Audit (Demo)',
    seoDescription:
      'Starter dispatch issue summarizing 3 demo LiFePO4 power stations across usable Wh, 400W MPPT solar speed, inverter limits, and warranty math.',
    eyebrow: 'ISSUE #01 · HARDWARE SPECIFICATION DESK',
    deskName: 'Hardware Specification Desk',
    publishedAt: '2026-12-08',
    readTimeMinutes: 3,
    summary:
      'Starter sample issue illustrating how weekly spec dispatches link readers directly to your flagship buying guide, single-SKU review, and interactive calculator.',
    guidePath: '/guides/demo-portable-power-stations-lifepo4-guide',
    guideLabel: 'Read the Full Starter Demo Power Station Guide →',
    partnerStoreName: 'ApexFlow Demo',
    partnerStoreUrl: buildMerchantAffiliateUrl(
      'https://apexflow-demo.example/products/core-1000',
    ),
    sections: [
      {
        heading: 'Executive Summary: Usable Wh Beats Nameplate Stickers',
        paragraphs: [
          'Issue #01 demonstrates the public Dispatch format surfaced inside the footer proof-first newsletter band (`Read Sample Issue #01 →`). Readers can preview real audit quality before ever typing their email address.',
        ],
      },
      {
        heading: 'Three Starter Demo Models Audited',
        bullets: [
          {
            label: '1. ApexFlow Demo Core 1000 — $599.00 (9.1/10)',
            detail:
              '1,024Wh nameplate (~870Wh usable DC), 1,800W continuous pure sine wave AC, 400W MPPT solar, and 5-year LiFePO4 warranty.',
          },
          {
            label: '2. NorthRidge Demo Nomad 750 — $499.00 (8.6/10)',
            detail:
              '768Wh nameplate (~653Wh usable DC) inside a lighter 18.2 lb carry chassis with quiet sub-35 dB cooling.',
          },
          {
            label: '3. TrailVolt Demo Mini 500 — $329.00 (7.4/10 · Skip as primary)',
            detail:
              'Compact 12.8 lb electronics backup suited strictly for routers, phones, and overnight LED lighting.',
          },
        ],
      },
    ],
  },
];

export function getDispatchBySlug(slug: string): DispatchIssue | undefined {
  return dispatches.find((d) => d.slug === slug);
}
