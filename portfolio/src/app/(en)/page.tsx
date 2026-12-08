import Site from '@/components/site/Site';
import { getPublishedContent } from '@/lib/content';
import { buildMetadata } from '@/lib/seo';

// يتحدث تلقائياً كل دقيقة، وفوراً عند الضغط على Publish Changes
export const revalidate = 60;

export async function generateMetadata() {
  return buildMetadata(await getPublishedContent(), 'en');
}

export default async function Page() {
  const data = await getPublishedContent();
  return <Site data={data} lang="en" switchHref="/ar" homeHref="/" />;
}
