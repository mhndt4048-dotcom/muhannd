// جلسة الأدمن: كوكي موقّعة بـ HMAC (تعمل في Edge middleware وفي Node)
export const SESSION_COOKIE = 'admin_session';
export const SESSION_TTL = 60 * 60 * 12; // 12 ساعة

const enc = new TextEncoder();

export function authConfigured(): boolean {
  return (process.env.ADMIN_PASSWORD || '').length >= 8 && (process.env.SESSION_SECRET || '').length >= 16;
}

function toB64Url(buf: ArrayBuffer): string {
  let s = '';
  new Uint8Array(buf).forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64Url(s: string): Uint8Array {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

async function hmacKey() {
  return crypto.subtle.importKey('raw', enc.encode(process.env.SESSION_SECRET || ''), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ]);
}

export async function createSessionToken(): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL;
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(), enc.encode(`v1.${exp}`));
  return `${exp}.${toB64Url(sig)}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token || !authConfigured()) return false;
  const [expStr, sig] = token.split('.');
  const exp = Number(expStr);
  if (!exp || !sig || exp < Math.floor(Date.now() / 1000)) return false;
  try {
    return await crypto.subtle.verify('HMAC', await hmacKey(), fromB64Url(sig) as BufferSource, enc.encode(`v1.${exp}`));
  } catch {
    return false;
  }
}
