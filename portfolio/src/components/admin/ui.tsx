'use client';

import { useId, useState, type ReactNode } from 'react';
import type { L } from '@/lib/types';
import { uid } from '@/lib/utils';

export function Field({
  label,
  value,
  onChange,
  placeholder,
  ltr,
  hint,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  ltr?: boolean;
  hint?: string;
  type?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={value} placeholder={placeholder} dir={ltr ? 'ltr' : undefined} onChange={(e) => onChange(e.target.value)} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

/** حقل بلغتين: English (LTR) و العربية (RTL) */
export function BiField({
  label,
  value,
  onChange,
  multiline,
  rows = 4,
}: {
  label: string;
  value: L;
  onChange: (v: L) => void;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <div className="bifield">
      <div className="bifield-label">{label}</div>
      <div className="bifield-grid">
        <label className="field">
          <span className="tag">EN</span>
          {multiline ? (
            <textarea dir="ltr" rows={rows} value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} />
          ) : (
            <input dir="ltr" value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} />
          )}
        </label>
        <label className="field">
          <span className="tag">AR</span>
          {multiline ? (
            <textarea dir="rtl" rows={rows} value={value.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} />
          ) : (
            <input dir="rtl" value={value.ar} onChange={(e) => onChange({ ...value, ar: e.target.value })} />
          )}
        </label>
      </div>
    </div>
  );
}

const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_PDF = 10 * 1024 * 1024;

/** رفع ملف (صورة أو PDF) إلى Supabase Storage ويرجع الرابط العام */
export function Upload({
  label,
  value,
  onChange,
  folder,
  kind = 'image',
  hint,
  onError,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
  kind?: 'image' | 'pdf';
  hint?: string;
  onError?: (m: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const id = useId();

  async function onFile(file: File | undefined) {
    if (!file) return;
    setErr('');
    const isImage = kind === 'image';
    const okType = isImage ? /^image\/(png|jpe?g|webp|gif)$/.test(file.type) : file.type === 'application/pdf';
    if (!okType) return fail(isImage ? 'الملف لازم يكون صورة (PNG, JPG, WebP).' : 'الملف لازم يكون PDF.');
    if (file.size > (isImage ? MAX_IMAGE : MAX_PDF)) return fail(isImage ? 'حجم الصورة أكبر من 5MB.' : 'حجم الملف أكبر من 10MB.');

    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', folder);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; url?: string; error?: string };
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      if (!res.ok || !json.ok || !json.url) return fail(json.error || `فشل الرفع (HTTP ${res.status})`);
      onChange(json.url);
    } catch {
      fail('فشل الرفع: تعذر الاتصال بالسيرفر.');
    } finally {
      setBusy(false);
    }
  }

  function fail(m: string) {
    setErr(m);
    onError?.(m);
  }

  return (
    <div className="upload">
      <div className="bifield-label">{label}</div>
      <div className="upload-row">
        {kind === 'image' && value && <img className="upload-thumb" src={value} alt="" />}
        {kind === 'pdf' && value && (
          <a className="upload-file" href={value} target="_blank" rel="noopener noreferrer">
            عرض الملف الحالي
          </a>
        )}
        <div className="upload-actions">
          <label className="abtn abtn-light" htmlFor={id}>
            {busy ? 'جاري الرفع…' : value ? 'تغيير' : 'رفع ملف'}
          </label>
          <input
            id={id}
            className="sr-only"
            type="file"
            disabled={busy}
            accept={kind === 'image' ? 'image/png,image/jpeg,image/webp,image/gif' : 'application/pdf'}
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {value && (
            <button type="button" className="abtn abtn-ghost" onClick={() => onChange('')}>
              إزالة
            </button>
          )}
        </div>
      </div>
      {hint && <small>{hint}</small>}
      {err && <div className="notice notice-error">{err}</div>}
    </div>
  );
}

export function Panel({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <section className="panel">
      <header className="panel-head">
        <h2>{title}</h2>
        {desc && <p className="muted">{desc}</p>}
      </header>
      <div className="stack">{children}</div>
    </section>
  );
}

/** محرر قائمة عام: إضافة / تعديل / حذف / ترتيب */
export function ListEditor<T extends { id: string }>({
  items,
  onChange,
  make,
  itemTitle,
  addLabel,
  emptyText,
  render,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  make: () => T;
  itemTitle: (item: T, index: number) => string;
  addLabel: string;
  emptyText: string;
  render: (item: T, update: (patch: Partial<T>) => void) => ReactNode;
}) {
  const update = (id: string, patch: Partial<T>) => onChange(items.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const remove = (item: T, i: number) => {
    if (window.confirm(`حذف "${itemTitle(item, i) || 'هذا العنصر'}"؟`)) onChange(items.filter((x) => x.id !== item.id));
  };

  return (
    <div className="stack">
      {items.length === 0 && <p className="empty">{emptyText}</p>}
      {items.map((item, i) => (
        <div key={item.id} className="item">
          <div className="item-head">
            <strong>{itemTitle(item, i) || `#${i + 1}`}</strong>
            <div className="item-actions">
              <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="تحريك للأعلى" title="للأعلى">
                ↑
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => move(i, 1)}
                disabled={i === items.length - 1}
                aria-label="تحريك للأسفل"
                title="للأسفل"
              >
                ↓
              </button>
              <button type="button" className="icon-btn icon-danger" onClick={() => remove(item, i)} aria-label="حذف" title="حذف">
                ✕
              </button>
            </div>
          </div>
          <div className="stack">{render(item, (patch) => update(item.id, patch))}</div>
        </div>
      ))}
      <button type="button" className="abtn abtn-light add-btn" onClick={() => onChange([...items, make()])}>
        + {addLabel}
      </button>
    </div>
  );
}
