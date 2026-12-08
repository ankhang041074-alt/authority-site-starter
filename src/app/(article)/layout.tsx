import { ArticleCroTopBar } from '@/components/layout/ArticleCroTopBar';
import { NewsletterBand } from '@/components/layout/NewsletterBand';
import { EditorialFooter } from '@/components/layout/EditorialFooter';

export default function ArticleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ArticleCroTopBar />
      <main className="flex-1">{children}</main>
      <NewsletterBand />
      <EditorialFooter />
    </>
  );
}
