/** يمنع روابط javascript: ويصلح الروابط بدون بروتوكول */
export function safeUrl(u: string | undefined | null): string {
  const v = (u ?? '').trim();
  if (!v) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(v)) return v;
  if (v.startsWith('/')) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return ''; // أي بروتوكول ثاني مرفوض
  return `https://${v}`;
}

export function whatsappUrl(v: string): string {
  const digits = v.replace(/[^\d]/g, '');
  if (/^https?:\/\//i.test(v.trim())) return safeUrl(v);
  return digits ? `https://wa.me/${digits}` : '';
}

export function splitList(s: string): string[] {
  return (s || '')
    .split(/[,،\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

/** JSON ثابت الترتيب (jsonb في Postgres يعيد ترتيب المفاتيح) للمقارنة بين المسودة والمنشور */
export function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(',')}]`;
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableStringify(o[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(v) ?? 'null';
}
