'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { SiteData } from '@/lib/types';
import { stableStringify, uid } from '@/lib/utils';
import QrPanel from './QrPanel';
import { BiField, Field, ListEditor, Panel, Upload } from './ui';

type Tab = 'profile' | 'education' | 'certs' | 'skills' | 'projects' | 'experience' | 'languages' | 'contact' | 'qr';

const TABS: { key: Tab; label: string }[] = [
  { key: 'profile', label: 'الملف الشخصي' },
  { key: 'education', label: 'التعليم' },
  { key: 'certs', label: 'الشهادات' },
  { key: 'skills', label: 'المهارات' },
  { key: 'projects', label: 'المشاريع' },
  { key: 'experience', label: 'الخبرات' },
  { key: 'languages', label: 'اللغات' },
  { key: 'contact', label: 'التواصل والسيرة' },
  { key: 'qr', label: 'QR Code' },
];

const blank = { en: '', ar: '' };

interface Props {
  initial: SiteData;
  draftSaved: boolean;
  publishedKey: string | null;
  envSiteUrl: string;
}

export default function AdminApp({ initial, draftSaved, publishedKey, envSiteUrl }: Props) {
  const [tab, setTab] = useState<Tab>('profile');
  const [data, setData] = useState<SiteData>(initial);
  const [savedKey, setSavedKey] = useState<string | null>(draftSaved ? stableStringify(initial) : null);
  const [pubKey, setPubKey] = useState<string | null>(publishedKey);
  const [busy, setBusy] = useState<'' | 'save' | 'preview' | 'publish'>('');
  const [msg, setMsg] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const currentKey = useMemo(() => stableStringify(data), [data]);
  const unsaved = currentKey !== savedKey;
  const unpublished = pubKey === null || currentKey !== pubKey;
  const dirtyRef = useRef(false);
  dirtyRef.current = unsaved;

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, []);

  useEffect(() => {
    if (msg?.type !== 'ok') return;
    const id = setTimeout(() => setMsg(null), 4500);
    return () => clearTimeout(id);
  }, [msg]);

  const patch = <K extends keyof SiteData>(key: K, value: SiteData[K]) => setData((d) => ({ ...d, [key]: value }));
  const setProfile = (p: Partial<SiteData['profile']>) => setData((d) => ({ ...d, profile: { ...d.profile, ...p } }));
  const setContact = (p: Partial<SiteData['contact']>) => setData((d) => ({ ...d, contact: { ...d.contact, ...p } }));

  async function saveDraft(): Promise<boolean> {
    const snapshot = data;
    const key = stableStringify(snapshot);
    try {
      const res = await fetch('/api/admin/draft', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(snapshot),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return false;
      }
      if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
    } catch (e) {
      setMsg({ type: 'error', text: `تعذر حفظ المسودة: ${(e as Error).message}` });
      return false;
    }
    setSavedKey(key);
    return true;
  }

  async function onSave() {
    setBusy('save');
    setMsg(null);
    if (await saveDraft()) setMsg({ type: 'ok', text: 'تم حفظ المسودة. التعديلات ما ظهرت للزوار بعد.' });
    setBusy('');
  }

  async function onPreview() {
    // نفتح النافذة فوراً (قبل الحفظ) عشان المتصفح ما يحظر النافذة المنبثقة
    const w = window.open('', '_blank');
    setBusy('preview');
    setMsg(null);
    const ok = await saveDraft();
    setBusy('');
    if (ok && w) {
      w.location.href = '/preview/en';
    } else {
      w?.close();
    }
  }

  async function onPublish() {
    if (!window.confirm('تنشر التعديلات الحالية للزوار؟')) return;
    setBusy('publish');
    setMsg(null);
    const key = currentKey;
    if (!(await saveDraft())) {
      setBusy('');
      return;
    }
    try {
      const res = await fetch('/api/publish', { method: 'POST' });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
      setPubKey(key);
      setMsg({ type: 'ok', text: 'تم النشر. الصفحة العامة تحدّثت.' });
    } catch (e) {
      setMsg({ type: 'error', text: `فشل النشر: ${(e as Error).message}` });
    }
    setBusy('');
  }

  async function onSignOut() {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  }

  const status = unsaved
    ? { cls: 'st-warn', text: 'فيه تعديلات غير محفوظة' }
    : unpublished
      ? { cls: 'st-info', text: pubKey === null ? 'المسودة محفوظة · لم يُنشر الموقع بعد' : 'المسودة محفوظة · فيه تعديلات غير منشورة' }
      : { cls: 'st-ok', text: 'كل شيء منشور ومحدّث' };

  const ProfileTab = (
    <>
      <Panel title="المعلومات الأساسية" desc="تظهر في أعلى الصفحة (Hero) وقسم About.">
        <BiField label="الاسم الكامل" value={data.profile.name} onChange={(v) => setProfile({ name: v })} />
        <BiField label="المسمى المهني" value={data.profile.title} onChange={(v) => setProfile({ title: v })} />
        <BiField label="نبذة قصيرة (Hero)" value={data.profile.tagline} onChange={(v) => setProfile({ tagline: v })} multiline rows={3} />
        <BiField label="النبذة التعريفية (About Me)" value={data.profile.about} onChange={(v) => setProfile({ about: v })} multiline rows={5} />
      </Panel>

      <Panel title="الصورة الشخصية">
        <Upload
          label="الصورة الشخصية (تظهر في قسم About وللمشاركة)"
          value={data.profile.photo}
          folder="profile"
          onChange={(url) => setProfile({ photo: url || '/profile.jpg' })}
          hint="الأفضل صورة واضحة بحجم 1000px أو أكثر."
        />
        <Upload
          label="صورة الهيرو بدون خلفية (PNG شفاف، اختياري)"
          value={data.profile.cutout}
          folder="profile"
          onChange={(url) => setProfile({ cutout: url })}
          hint="تظهر فوق الخلفية الزرقاء مثل التصميم. إذا أزلتها تظهر الصورة العادية داخل إطار."
        />
      </Panel>

      <Panel title="مجالات الاهتمام (3 أعمدة تحت الهيرو)" desc="اترك القائمة فاضية لإخفاء القسم.">
        <ListEditor
          items={data.profile.highlights}
          onChange={(highlights) => setProfile({ highlights })}
          make={() => ({ id: uid(), title: { ...blank }, text: { ...blank } })}
          itemTitle={(h) => h.title.en || h.title.ar}
          addLabel="إضافة عنصر"
          emptyText="ما فيه عناصر."
          render={(h, up) => (
            <>
              <BiField label="العنوان" value={h.title} onChange={(title) => up({ title })} />
              <BiField label="الوصف" value={h.text} onChange={(text) => up({ text })} multiline rows={2} />
            </>
          )}
        />
      </Panel>
    </>
  );

  return (
    <div className="admin">
      <header className="topbar">
        <div className="topbar-main">
          <h1>لوحة الإدارة</h1>
          <span className={`status ${status.cls}`} role="status">
            {status.text}
          </span>
        </div>
        <div className="topbar-actions">
          <button className="abtn abtn-light" onClick={onSave} disabled={!!busy || !unsaved} type="button" title="حفظ كمسودة (لا يظهر للزوار)">
            {busy === 'save' ? 'جاري الحفظ…' : 'Save Draft'}
          </button>
          <button className="abtn abtn-light" onClick={onPreview} disabled={!!busy} type="button" title="يحفظ المسودة ويفتح المعاينة في نافذة جديدة">
            {busy === 'preview' ? 'جاري الفتح…' : 'Preview Website'}
          </button>
          <button
            className="abtn abtn-primary"
            onClick={onPublish}
            disabled={!!busy || (!unsaved && !unpublished)}
            type="button"
            title="نشر المسودة للزوار"
          >
            {busy === 'publish' ? 'جاري النشر…' : 'Publish Changes'}
          </button>
          <button className="abtn abtn-ghost" onClick={onSignOut} type="button" >
            خروج
          </button>
        </div>
      </header>

      {msg && (
        <div className={`toast ${msg.type === 'ok' ? 'toast-ok' : 'toast-error'}`} role="alert">
          {msg.text}
        </div>
      )}

      <div className="layout">
        <nav className="tabs" aria-label="الأقسام">
          {TABS.map((t) => (
            <button key={t.key} type="button" className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </nav>

        <main className="content">
          {tab === 'profile' && ProfileTab}

          {tab === 'education' && (
            <Panel title="التعليم" desc="المؤهلات الدراسية. القسم يختفي من الموقع إذا كان فاضي.">
              <ListEditor
                items={data.education}
                onChange={(v) => patch('education', v)}
                make={() => ({ id: uid(), degree: { ...blank }, institution: { ...blank }, period: '', description: { ...blank } })}
                itemTitle={(x) => x.degree.en || x.degree.ar}
                addLabel="إضافة مؤهل"
                emptyText="ما أضفت مؤهلات بعد."
                render={(x, up) => (
                  <>
                    <BiField label="الدرجة / التخصص" value={x.degree} onChange={(degree) => up({ degree })} />
                    <BiField label="الجامعة / المؤسسة" value={x.institution} onChange={(institution) => up({ institution })} />
                    <Field label="الفترة" value={x.period} onChange={(period) => up({ period })} placeholder="2025 - 2029" ltr />
                    <BiField label="وصف (اختياري)" value={x.description} onChange={(description) => up({ description })} multiline rows={3} />
                  </>
                )}
              />
            </Panel>
          )}

          {tab === 'certs' && (
            <Panel title="الشهادات والدورات" desc="ارفع صورة الشهادة وأضف رابط التحقق إن وُجد.">
              <ListEditor
                items={data.certifications}
                onChange={(v) => patch('certifications', v)}
                make={() => ({ id: uid(), title: { ...blank }, issuer: { ...blank }, date: '', image: '', url: '' })}
                itemTitle={(x) => x.title.en || x.title.ar}
                addLabel="إضافة شهادة"
                emptyText="ما أضفت شهادات بعد."
                render={(x, up) => (
                  <>
                    <BiField label="اسم الشهادة" value={x.title} onChange={(title) => up({ title })} />
                    <BiField label="الجهة المانحة" value={x.issuer} onChange={(issuer) => up({ issuer })} />
                    <div className="grid-2">
                      <Field label="التاريخ" value={x.date} onChange={(date) => up({ date })} placeholder="2026" ltr />
                      <Field label="رابط التحقق (اختياري)" value={x.url} onChange={(url) => up({ url })} placeholder="https://" ltr />
                    </div>
                    <Upload label="صورة الشهادة" value={x.image} folder="certificates" onChange={(image) => up({ image })} />
                  </>
                )}
              />
            </Panel>
          )}

          {tab === 'skills' && (
            <Panel title="المهارات التقنية" desc="كل مجموعة لها عنوان ومهاراتها مفصولة بفاصلة.">
              <ListEditor
                items={data.skills}
                onChange={(v) => patch('skills', v)}
                make={() => ({ id: uid(), category: { ...blank }, items: '' })}
                itemTitle={(x) => x.category.en || x.category.ar}
                addLabel="إضافة مجموعة مهارات"
                emptyText="ما أضفت مهارات بعد."
                render={(x, up) => (
                  <>
                    <BiField label="اسم المجموعة" value={x.category} onChange={(category) => up({ category })} />
                    <Field label="المهارات (مفصولة بفاصلة)" value={x.items} onChange={(items) => up({ items })} placeholder="Python, JavaScript, Next.js" ltr />
                  </>
                )}
              />
            </Panel>
          )}

          {tab === 'projects' && (
            <Panel title="المشاريع" desc="أضف مشاريعك الحقيقية فقط.">
              <ListEditor
                items={data.projects}
                onChange={(v) => patch('projects', v)}
                make={() => ({ id: uid(), title: { ...blank }, description: { ...blank }, tech: '', url: '', repo: '', image: '' })}
                itemTitle={(x) => x.title.en || x.title.ar}
                addLabel="إضافة مشروع"
                emptyText="ما أضفت مشاريع بعد."
                render={(x, up) => (
                  <>
                    <BiField label="اسم المشروع" value={x.title} onChange={(title) => up({ title })} />
                    <BiField label="الوصف" value={x.description} onChange={(description) => up({ description })} multiline rows={3} />
                    <Field label="التقنيات (مفصولة بفاصلة)" value={x.tech} onChange={(tech) => up({ tech })} placeholder="Next.js, Supabase" ltr />
                    <div className="grid-2">
                      <Field label="رابط المشروع (Live)" value={x.url} onChange={(url) => up({ url })} placeholder="https://" ltr />
                      <Field label="رابط الكود (GitHub)" value={x.repo} onChange={(repo) => up({ repo })} placeholder="https://github.com/..." ltr />
                    </div>
                    <Upload label="صورة المشروع" value={x.image} folder="projects" onChange={(image) => up({ image })} />
                  </>
                )}
              />
            </Panel>
          )}

          {tab === 'experience' && (
            <Panel title="الخبرات" desc="الخبرات العملية والتدريبية.">
              <ListEditor
                items={data.experience}
                onChange={(v) => patch('experience', v)}
                make={() => ({ id: uid(), role: { ...blank }, org: { ...blank }, period: '', description: { ...blank } })}
                itemTitle={(x) => x.role.en || x.role.ar}
                addLabel="إضافة خبرة"
                emptyText="ما أضفت خبرات بعد."
                render={(x, up) => (
                  <>
                    <BiField label="المسمى / الدور" value={x.role} onChange={(role) => up({ role })} />
                    <BiField label="الجهة" value={x.org} onChange={(org) => up({ org })} />
                    <Field label="الفترة" value={x.period} onChange={(period) => up({ period })} placeholder="Jun 2026 - Aug 2026" ltr />
                    <BiField label="الوصف" value={x.description} onChange={(description) => up({ description })} multiline rows={3} />
                  </>
                )}
              />
            </Panel>
          )}

          {tab === 'languages' && (
            <Panel title="اللغات">
              <ListEditor
                items={data.languages}
                onChange={(v) => patch('languages', v)}
                make={() => ({ id: uid(), name: { ...blank }, level: { ...blank } })}
                itemTitle={(x) => x.name.en || x.name.ar}
                addLabel="إضافة لغة"
                emptyText="ما أضفت لغات بعد."
                render={(x, up) => (
                  <>
                    <BiField label="اللغة" value={x.name} onChange={(name) => up({ name })} />
                    <BiField label="المستوى" value={x.level} onChange={(level) => up({ level })} />
                  </>
                )}
              />
            </Panel>
          )}

          {tab === 'contact' && (
            <>
              <Panel title="معلومات التواصل" desc="قسم Contact يظهر فقط إذا عبّيت واحد منها على الأقل.">
                <div className="grid-2">
                  <Field label="البريد الإلكتروني" value={data.contact.email} onChange={(email) => setContact({ email })} type="email" ltr />
                  <Field label="الجوال" value={data.contact.phone} onChange={(phone) => setContact({ phone })} placeholder="+966..." ltr />
                </div>
                <BiField label="الموقع (المدينة / الدولة)" value={data.contact.location} onChange={(location) => setContact({ location })} />
                <div className="grid-2">
                  <Field label="GitHub" value={data.contact.github} onChange={(github) => setContact({ github })} placeholder="https://github.com/..." ltr />
                  <Field label="LinkedIn" value={data.contact.linkedin} onChange={(linkedin) => setContact({ linkedin })} placeholder="https://linkedin.com/in/..." ltr />
                  <Field label="X (Twitter)" value={data.contact.x} onChange={(x) => setContact({ x })} placeholder="https://x.com/..." ltr />
                  <Field label="Instagram" value={data.contact.instagram} onChange={(instagram) => setContact({ instagram })} placeholder="https://instagram.com/..." ltr />
                  <Field label="WhatsApp (رقم أو رابط)" value={data.contact.whatsapp} onChange={(whatsapp) => setContact({ whatsapp })} placeholder="9665xxxxxxxx" ltr />
                  <Field label="موقع شخصي آخر" value={data.contact.website} onChange={(website) => setContact({ website })} placeholder="https://" ltr />
                </div>
              </Panel>
              <Panel title="السيرة الذاتية (CV)" desc="ارفع ملف PDF. إذا رفعت نسخة وحدة تُستخدم للغتين.">
                <Upload label="السيرة الذاتية - English (PDF)" kind="pdf" folder="cv" value={data.cv.en} onChange={(en) => patch('cv', { ...data.cv, en })} />
                <Upload label="السيرة الذاتية - العربية (PDF)" kind="pdf" folder="cv" value={data.cv.ar} onChange={(ar) => patch('cv', { ...data.cv, ar })} />
              </Panel>
            </>
          )}

          {tab === 'qr' && <QrPanel envSiteUrl={envSiteUrl} />}
        </main>
      </div>
    </div>
  );
}
