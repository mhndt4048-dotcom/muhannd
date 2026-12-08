import { redirect } from 'next/navigation';
import LoginForm from '@/components/admin/LoginForm';
import { authConfigured } from '@/lib/session';
import { isAdminCookies } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const configured = authConfigured();
  if (configured && (await isAdminCookies())) redirect('/admin');

  return (
    <main className="login-wrap">
      <div className="login-card">
        <h1>تسجيل الدخول</h1>
        <p className="muted">لوحة إدارة الموقع الشخصي (خاصة بصاحب الموقع فقط)</p>
        {configured ? (
          <LoginForm />
        ) : (
          <div className="notice notice-warn" role="alert">
            <strong>كلمة مرور الأدمن غير مضبوطة.</strong>
            <p>
              أنشئ ملف <code dir="ltr">.env.local</code> وحط فيه <code dir="ltr">ADMIN_PASSWORD</code> (8 حروف أو أكثر) و{' '}
              <code dir="ltr">SESSION_SECRET</code> (16 حرف أو أكثر عشوائي) ثم أعد تشغيل الموقع. التفاصيل في README.md.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
