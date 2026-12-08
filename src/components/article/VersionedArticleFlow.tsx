import type { ReactNode } from 'react';

interface VersionedArticleFlowProps {
  shortVersion: ReactNode;
  hero: ReactNode;
  intro: ReactNode;
  methodology: ReactNode;
  products: ReactNode;
  leaderboard: ReactNode;
  competition?: ReactNode;
  ritual: ReactNode;
  evidence?: ReactNode;
  conclusion: ReactNode;
}

/**
 * PURE SERVER COMPONENT ARTICLE FLOW (Production V2 Standard):
 * Zero client JS hydration overhead and zero duplicate RSC Flight serialization.
 * Renders the high-CRO NYT Wirecutter / VerifiedAuditDesk sequence natively in SSG HTML:
 * 1) Short Version (Winners + Direct Buy CTAs above the fold)
 * 2) Hero Specimen Plate -> Editorial Intro (.drop-cap + Takeaways) -> Audit Methodology & Weights
 * 3) Ranked Product Review Cards (#1..#N) -> Unit Cost / Spec Matrix -> The Competition -> Protocol -> PubMed -> FAQ
 */
export function VersionedArticleFlow({
  shortVersion,
  hero,
  intro,
  methodology,
  products,
  leaderboard,
  competition,
  ritual,
  evidence,
  conclusion,
}: VersionedArticleFlowProps) {
  return (
    <div className="article-flow">
      {shortVersion}
      {hero}
      {intro}
      {methodology}
      {products}
      {leaderboard}
      {competition}
      {ritual}
      {evidence}
      {conclusion}
    </div>
  );
}
