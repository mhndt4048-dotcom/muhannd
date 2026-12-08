import { notFound, redirect } from 'next/navigation';
import Site from '@/components/site/Site';
import { defaultData, mergeData } from '@/lib/defaults';
import { isAdminCookies, readContent } from '@/lib/storage';
import type { Lang } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function PreviewPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== 'en' && lang !== 'ar') notFound();
  if (!(await isAdminCookies())) redirect('/admin/login');

  // المعاينة تعرض المسودة، وإذا ما فيه مسودة تعرض المنشور
  const [draft, published] = await Promise.all([readContent('draft'), readContent('published')]);
  const data = mergeData(draft ?? published ?? defaultData);

  const l = lang as Lang;
  return <Site data={data} lang={l} preview switchHref={`/preview/${l === 'en' ? 'ar' : 'en'}`} homeHref={`/preview/${l}`} />;
}
