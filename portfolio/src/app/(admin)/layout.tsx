import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import '@/styles/fonts';
import '@/styles/admin.css';

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="admin-body">{children}</body>
    </html>
  );
}
