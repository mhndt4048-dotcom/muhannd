'use client';

import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { Panel } from './ui';

function initialUrl(envUrl: string): string {
  const isLocal = (u: string) => /localhost|127\.0\.0\.1/.test(u);
  if (envUrl && !isLocal(envUrl)) return envUrl.replace(/\/$/, '');
  return window.location.origin;
}

/** رمز QR للصفحة العامة فقط (لا يشير للوحة الإدارة أبداً) */
export default function QrPanel({ envSiteUrl }: { envSiteUrl: string }) {
  const [url, setUrl] = useState('');
  const [png, setPng] = useState('');
  const [error, setError] = useState('');

  useEffect(() => setUrl(initialUrl(envSiteUrl)), [envSiteUrl]);

  useEffect(() => {
    if (!url) return;
    setError('');
    let target: URL;
    try {
      target = new URL(url);
    } catch {
      setPng('');
      setError('الرابط غير صحيح.');
      return;
    }
    if (!/^https?:$/.test(target.protocol)) {
      setPng('');
      setError('الرابط لازم يبدأ بـ http:// أو https://');
      return;
    }
    if (/^\/(admin|preview|api)(\/|$)/.test(target.pathname)) {
      setPng('');
      setError('ممنوع: الـ QR لازم يفتح الصفحة العامة فقط وليس لوحة الإدارة.');
      return;
    }
    QRCode.toDataURL(target.toString(), {
      width: 1024,
      margin: 3,
      errorCorrectionLevel: 'Q',
      color: { dark: '#0a2a57', light: '#ffffff' },
    })
      .then(setPng)
      .catch(() => setError('تعذر إنشاء الرمز.'));
  }, [url]);

  const local = /localhost|127\.0\.0\.1/.test(url);

  return (
    <Panel title="QR Code" desc="رمز يفتح صفحتك العامة مباشرة. نزّله PNG وحطه في سيرتك الذاتية.">
      <label className="field">
        <span>رابط الصفحة العامة</span>
        <input dir="ltr" value={url} onChange={(e) => setUrl(e.target.value.trim())} placeholder="https://your-site.com" />
        <small>
          بعد ما تنشر الموقع على الدومين الحقيقي حط الرابط هنا (أو في NEXT_PUBLIC_SITE_URL) وحمّل الرمز من جديد.
        </small>
      </label>
      {local && (
        <div className="notice notice-warn">الرابط الحالي محلي (localhost) ولن يعمل لغيرك. استخدم رابط الموقع بعد النشر.</div>
      )}
      {error && (
        <div className="notice notice-error" role="alert">
          {error}
        </div>
      )}
      {png && !error && (
        <div className="qr-box">
          <img src={png} alt="QR code" width={240} height={240} />
          <a className="abtn abtn-primary" href={png} download="portfolio-qr.png">
            Download PNG
          </a>
        </div>
      )}
    </Panel>
  );
}
