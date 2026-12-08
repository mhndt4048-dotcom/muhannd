import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/session';

/**
 * يحمي /admin و /preview و واجهات /api/admin و /api/publish.
 * أي طلب بدون جلسة صالحة: الصفحات تتحول لتسجيل الدخول، والـ API ترجع 401.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const open = pathname === '/admin/login' || pathname === '/api/admin/login' || pathname === '/api/admin/logout';
  if (open) return NextResponse.next();

  const ok = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (ok) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.redirect(new URL('/admin/login', request.url));
}

export const config = {
  matcher: ['/admin/:path*', '/preview/:path*', '/api/admin/:path*', '/api/publish'],
};
