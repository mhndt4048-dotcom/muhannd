import type { Metadata } from 'next';
import type { Lang, SiteData } from './types';
import { pick } from './i18n';
import { SITE_URL } from './content';

export function buildMetadata(data: SiteData, lang: Lang): Metadata {
  const name = pick(data.profile.name, lang);
  const title = pick(data.profile.title, lang);
  const description = pick(data.profile.tagline, lang);
  const photo = data.profile.photo.startsWith('http') ? data.profile.photo : `${SITE_URL}${data.profile.photo}`;
  const path = lang === 'ar' ? '/ar' : '/';
  return {
    metadataBase: new URL(SITE_URL),
    title: `${name} | ${title}`,
    description,
    alternates: {
      canonical: path,
      languages: { en: '/', ar: '/ar', 'x-default': '/' },
    },
    openGraph: {
      type: 'profile',
      title: `${name} | ${title}`,
      description,
      url: path,
      locale: lang === 'ar' ? 'ar_SA' : 'en_US',
      images: [{ url: photo, alt: name }],
    },
    twitter: { card: 'summary_large_image', title: `${name} | ${title}`, description, images: [photo] },
    robots: { index: true, follow: true },
  };
}
