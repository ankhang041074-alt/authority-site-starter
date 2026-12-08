import { MagazineMasthead } from '@/components/layout/MagazineMasthead';
import { NewsletterBand } from '@/components/layout/NewsletterBand';
import { EditorialFooter } from '@/components/layout/EditorialFooter';
import { dispatches } from '@/data/dispatches';
import { siteConfig } from '@/data/site.config';

export default function MagazineLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const latestIssue = dispatches[0];

  return (
    <>
      <MagazineMasthead />
      <main className="flex-1">{children}</main>
      <NewsletterBand
        latestIssueNumber={latestIssue?.issueNumber}
        latestIssueSlug={latestIssue?.slug}
        latestIssueSubject={latestIssue?.subject}
        verifiedDealPills={[...siteConfig.newsletterHighlightPills]}
      />
      <EditorialFooter />
    </>
  );
}
