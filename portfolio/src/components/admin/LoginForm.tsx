'use client';

import { useState, type FormEvent } from 'react';

export default function LoginForm() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'تعذر تسجيل الدخول.');
        setBusy(false);
        return;
      }
      window.location.href = '/admin';
    } catch {
      setError('تعذر الاتصال بالسيرفر.');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="stack">
      <label className="field">
        <span>كلمة المرور</span>
        <input type="password" required autoComplete="current-password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && (
        <div className="notice notice-error" role="alert">
          {error}
        </div>
      )}
      <button className="abtn abtn-primary" type="submit" disabled={busy}>
        {busy ? 'جاري الدخول…' : 'دخول'}
      </button>
    </form>
  );
}
