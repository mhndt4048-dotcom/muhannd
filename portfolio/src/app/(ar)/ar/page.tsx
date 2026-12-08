import Site from '@/components/site/Site';
import { getPublishedContent } from '@/lib/content';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 60;

export async function generateMetadata() {
  return buildMetadata(await getPublishedContent(), 'ar');
}

export default async function Page() {
  const data = await getPublishedContent();
  return <Site data={data} lang="ar" switchHref="/" homeHref="/ar" />;
}
