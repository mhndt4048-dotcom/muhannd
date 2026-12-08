import fs from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { UPLOAD_DIR, isAdminRequest, sameOrigin } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const FOLDERS = new Set(['profile', 'certificates', 'projects', 'cv']);
const IMAGE_EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };
const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_PDF = 10 * 1024 * 1024;

function sniff(buf: Buffer, type: string): boolean {
  if (type === 'application/pdf') return buf.subarray(0, 5).toString('latin1') === '%PDF-';
  if (type === 'image/png') return buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  if (type === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8;
  if (type === 'image/gif') return buf.subarray(0, 3).toString('latin1') === 'GIF';
  if (type === 'image/webp') return buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP';
  return false;
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false, error: 'Bad origin' }, { status: 403 });
  if (!(await isAdminRequest(request))) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  const folder = String(form?.get('folder') ?? '');
  if (!(file instanceof File) || !FOLDERS.has(folder)) {
    return NextResponse.json({ ok: false, error: 'طلب غير صالح' }, { status: 400 });
  }

  const isPdf = file.type === 'application/pdf';
  const ext = isPdf ? 'pdf' : IMAGE_EXT[file.type];
  if (!ext) return NextResponse.json({ ok: false, error: 'نوع الملف غير مسموح (صورة PNG/JPG/WebP/GIF أو PDF).' }, { status: 415 });
  if (file.size > (isPdf ? MAX_PDF : MAX_IMAGE)) {
    return NextResponse.json({ ok: false, error: isPdf ? 'حجم الملف أكبر من 10MB.' : 'حجم الصورة أكبر من 5MB.' }, { status: 413 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  if (!sniff(buf, file.type)) return NextResponse.json({ ok: false, error: 'محتوى الملف لا يطابق نوعه.' }, { status: 415 });

  const name = `${Date.now()}-${randomBytes(4).toString('hex')}.${ext}`;
  await fs.mkdir(path.join(UPLOAD_DIR, folder), { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, folder, name), buf);
  return NextResponse.json({ ok: true, url: `/uploads/${folder}/${name}` });
}
