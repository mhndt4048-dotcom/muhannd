import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse, type NextRequest } from 'next/server';
import { UPLOAD_DIR } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  pdf: 'application/pdf',
};

/** يخدم الملفات المرفوعة (عام للقراءة). فقط ملفات ضمن مجلد uploads وبأنواع مسموحة. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segs } = await params;
  if (segs.length !== 2 || segs.some((s) => !/^[A-Za-z0-9._-]+$/.test(s) || s.startsWith('.'))) {
    return new NextResponse('Not found', { status: 404 });
  }
  const ext = segs[1].split('.').pop()?.toLowerCase() ?? '';
  const type = TYPES[ext];
  if (!type) return new NextResponse('Not found', { status: 404 });

  const full = path.resolve(UPLOAD_DIR, segs[0], segs[1]);
  if (!full.startsWith(UPLOAD_DIR + path.sep)) return new NextResponse('Not found', { status: 404 });
  try {
    const data = await fs.readFile(full);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': 'inline',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
