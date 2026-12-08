import { NextResponse, type NextRequest } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminRequest, readContent, sameOrigin, writeContent } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/** ينسخ المسودة إلى المنشور (للأدمن فقط) ثم يحدّث الصفحات العامة فوراً */
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false, error: 'Bad origin' }, { status: 403 });
  if (!(await isAdminRequest(request))) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const draft = await readContent('draft');
  if (!draft) return NextResponse.json({ ok: false, error: 'ما فيه مسودة للنشر' }, { status: 400 });

  await writeContent('published', draft);
  revalidatePath('/');
  revalidatePath('/ar');
  return NextResponse.json({ ok: true });
}
