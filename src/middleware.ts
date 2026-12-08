import { NextResponse, type NextRequest } from 'next/server';

const SKIP = /^\/(?:api|_next|_vercel)(?:\/|$)|\.(?:xml|txt|md|png|jpe?g|webp|svg|ico|css|js|mjs|json|map|woff2?)$/i;

const q = (a: string, m: string) =>
  a.split(',').reduce((mx, s) => {
    const [t, ...p] = s.split(';');
    if (t.trim() !== m) return mx;
    const qp = p.find((x) => /^q\s*=/.test(x.trim()));
    const v = qp ? parseFloat(qp.split('=')[1]) : 1;
    return v > mx ? v : mx;
  }, 0);

export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  const a = (req.headers.get('accept') || '').toLowerCase();
  if ((req.method !== 'GET' && req.method !== 'HEAD') || SKIP.test(p) || !a.includes('text/markdown') || q(a, 'text/markdown') <= q(a, 'text/html')) return NextResponse.next();
  const u = new URL('/api/markdown', req.url);
  u.searchParams.set('path', p);
  return NextResponse.rewrite(u);
}

export const config = { matcher: ['/((?!api|_next|_vercel|images).*)'] };
