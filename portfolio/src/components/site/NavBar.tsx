'use client';

import { useState } from 'react';
import { LogoMark } from './Icons';

interface Props {
  brand: string;
  links: { href: string; label: string }[];
  switchHref: string;
  switchLabel: string;
  switchShort: string;
  cta?: { href: string; label: string };
  menuLabel: string;
  homeHref: string;
}

export default function NavBar({ brand, links, switchHref, switchLabel, switchShort, cta, menuLabel, homeHref }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <a className="nav-logo" href={homeHref} aria-label={brand}>
        <LogoMark width={26} height={26} />
        <span>{brand}</span>
      </a>

      <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Primary">
        {links.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <a className="nav-lang" href={switchHref} hrefLang={switchShort === 'EN' ? 'en' : 'ar'} onClick={() => setOpen(false)}>
          {switchLabel}
        </a>
        {cta && (
          <a className="btn btn-primary nav-cta-mobile" href={cta.href} onClick={() => setOpen(false)}>
            {cta.label}
          </a>
        )}
      </nav>

      {cta && (
        <a className="btn btn-primary nav-cta" href={cta.href}>
          {cta.label}
        </a>
      )}

      <button
        className="nav-burger"
        aria-label={menuLabel}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <span />
        <span />
        <span />
      </button>
    </header>
  );
}
