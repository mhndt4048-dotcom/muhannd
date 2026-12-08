import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from './session';

/** مجلد البيانات الدائم (المحتوى + الملفات المرفوعة). غيّره بـ DATA_DIR إذا تبي. */
export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

export type Kind = 'draft' | 'published';

export async function readContent(kind: Kind): Promise<unknown | null> {
  try {
    return JSON.parse(await fs.readFile(path.join(DATA_DIR, `${kind}.json`), 'utf8'));
  } catch {
    return null;
  }
}

/** كتابة آمنة: ملف مؤقت ثم rename عشان ما يتخرب الملف لو انقطع الحفظ */
export async function writeContent(kind: Kind, data: unknown): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const file = path.join(DATA_DIR, `${kind}.json`);
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmp, file);
}

export async function isAdminCookies(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function isAdminRequest(request: NextRequest): Promise<boolean> {
  return verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
}

/** حماية CSRF للطلبات المعدّلة: لازم تجي من نفس الموقع */
export function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}
