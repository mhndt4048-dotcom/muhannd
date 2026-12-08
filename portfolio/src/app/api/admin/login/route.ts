import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, SESSION_TTL, authConfigured, createSessionToken } from '@/lib/session';
import { sameOrigin } from '@/lib/storage';

export const dynamic = 'force-dynamic';

// حد بسيط للمحاولات: 5 محاولات خاطئة كل 5 دقائق لكل IP (في الذاكرة)
const attempts = new Map<string, { n: number; reset: number }>();
const WINDOW = 5 * 60 * 1000;

const sha = (s: string) => createHash('sha256').update(s).digest();

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false, error: 'Bad origin' }, { status: 403 });
  if (!authConfigured()) {
    return NextResponse.json({ ok: false, error: 'ADMIN_PASSWORD / SESSION_SECRET غير مضبوطين' }, { status: 503 });
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const now = Date.now();
  const rec = attempts.get(ip);
  if (rec && rec.reset > now && rec.n >= 5) {
    return NextResponse.json({ ok: false, error: 'محاولات كثيرة، انتظر 5 دقائق.' }, { status: 429 });
  }

  const body = (await request.json().catch(() => ({}))) as { password?: unknown };
  const password = typeof body.password === 'string' ? body.password : '';
  const ok = timingSafeEqual(sha(password), sha(process.env.ADMIN_PASSWORD || ''));

  if (!ok) {
    attempts.set(ip, rec && rec.reset > now ? { n: rec.n + 1, reset: rec.reset } : { n: 1, reset: now + WINDOW });
    return NextResponse.json({ ok: false, error: 'كلمة المرور غير صحيحة.' }, { status: 401 });
  }
  attempts.delete(ip);

  const https = request.nextUrl.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https';
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: https,
    path: '/',
    maxAge: SESSION_TTL,
  });
  return res;
}
