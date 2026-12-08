import { NextResponse, type NextRequest } from 'next/server';
import { mergeData } from '@/lib/defaults';
import { isAdminRequest, sameOrigin, writeContent } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/** حفظ المسودة (للأدمن فقط) */
export async function PUT(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false, error: 'Bad origin' }, { status: 403 });
  if (!(await isAdminRequest(request))) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const text = await request.text();
  if (text.length > 2_000_000) return NextResponse.json({ ok: false, error: 'المحتوى كبير جداً' }, { status: 413 });
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, error: 'JSON غير صالح' }, { status: 400 });
  }
  if (!parsed || typeof parsed !== 'object') return NextResponse.json({ ok: false, error: 'بيانات غير صالحة' }, { status: 400 });

  await writeContent('draft', mergeData(parsed));
  return NextResponse.json({ ok: true });
}
