import type { ReactNode } from 'react';
import '@/styles/fonts';
import '@/styles/site.css';

export default function EnLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
