import { redirect } from 'next/navigation';
import AdminApp from '@/components/admin/AdminApp';
import { defaultData, mergeData } from '@/lib/defaults';
import { isAdminCookies, readContent } from '@/lib/storage';
import { stableStringify } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  if (!(await isAdminCookies())) redirect('/admin/login');

  const [draft, published] = await Promise.all([readContent('draft'), readContent('published')]);
  const initial = mergeData(draft ?? published ?? defaultData);
  const publishedKey = published ? stableStringify(mergeData(published)) : null;

  return (
    <AdminApp initial={initial} draftSaved={Boolean(draft)} publishedKey={publishedKey} envSiteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? ''} />
  );
}
