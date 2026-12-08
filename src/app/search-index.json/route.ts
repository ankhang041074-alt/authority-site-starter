import { buildSearchIndex } from '@/data';
import { isNoindexDeploy } from '@/data/site.config';

export const dynamic = 'force-static';

export async function GET() {
  const payload = JSON.stringify(buildSearchIndex());
  return new Response(payload, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      ...(isNoindexDeploy ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
    },
  });
}
