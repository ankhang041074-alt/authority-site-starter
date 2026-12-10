import { NextResponse, type NextRequest } from 'next/server';

const S = /^\/(?:api|_next|_vercel)(?:\/|$)|\.(?:xml|txt|md|png|jpe?g|webp|svg|ico|css|js|mjs|json|map|woff2?)$/i;
const q = (a: string, m: string) =>
  a.split(',').reduce((n, s) => {
    const [t, ...p] = s.split(';');
    if (t.trim() !== m) return n;
    const x = p.find((k) => /^q\s*=/.test(k.trim()));
    return Math.max(n, x ? parseFloat(x.split('=')[1]) : 1);
  }, 0);

export function middleware(r: NextRequest) {
  const p = r.nextUrl.pathname;
  const a = (r.headers.get('accept') || '').toLowerCase();
  if ((r.method !== 'GET' && r.method !== 'HEAD') || S.test(p) || !a.includes('text/markdown') || q(a, 'text/markdown') <= q(a, 'text/html')) {
    const o = NextResponse.next();
    o.headers.append('Vary', 'Accept');
    return o;
  }
  return NextResponse.rewrite(new URL(`/api/markdown?path=${encodeURIComponent(p)}`, r.url));
}

export const config = { matcher: ['/((?!api|_next|_vercel|images).*)'] };
