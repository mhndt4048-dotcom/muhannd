import type { ReactNode } from 'react';
import '@/styles/fonts';
import '@/styles/site.css';

export default function ArLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
