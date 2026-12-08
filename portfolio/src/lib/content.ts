import { defaultData, mergeData } from './defaults';
import { readContent } from './storage';
import type { SiteData } from './types';

/** المحتوى المنشور للزوار */
export async function getPublishedContent(): Promise<SiteData> {
  const raw = await readContent('published');
  return raw ? mergeData(raw) : defaultData;
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
