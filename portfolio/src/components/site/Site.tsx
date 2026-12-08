import type { ReactNode } from 'react';
import type { Lang, SiteData } from '@/lib/types';
import { pick, t } from '@/lib/i18n';
import { safeUrl, splitList, whatsappUrl } from '@/lib/utils';
import NavBar from './NavBar';
import {
  IconBolt,
  IconChip,
  IconCode,
  IconDoc,
  IconDownload,
  IconExternal,
  IconGithub,
  IconGlobe,
  IconInstagram,
  IconLinkedin,
  IconMail,
  IconPhone,
  IconPin,
  IconWhatsapp,
  IconX,
} from './Icons';

interface Props {
  data: SiteData;
  lang: Lang;
  /** مسار الصفحة بلغة ثانية */
  switchHref: string;
  homeHref: string;
  preview?: boolean;
}

const highlightIcons = [IconChip, IconCode, IconBolt];

function SectionHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}

function Section({ id, alt, children }: { id: string; alt?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={`section ${alt ? 'section-alt' : ''}`}>
      <div className="container">{children}</div>
    </section>
  );
}

export default function Site({ data, lang, switchHref, homeHref, preview }: Props) {
  const s = t(lang);
  const p = data.profile;
  const c = data.contact;

  const name = pick(p.name, lang);
  const brand = name.split(/\s+/)[0] || name;
  const title = pick(p.title, lang);
  const cvUrl = safeUrl(data.cv[lang] || data.cv[lang === 'en' ? 'ar' : 'en']);

  const socials = [
    { key: 'github', href: safeUrl(c.github), label: 'GitHub', Icon: IconGithub },
    { key: 'linkedin', href: safeUrl(c.linkedin), label: 'LinkedIn', Icon: IconLinkedin },
    { key: 'x', href: safeUrl(c.x), label: 'X', Icon: IconX },
    { key: 'instagram', href: safeUrl(c.instagram), label: 'Instagram', Icon: IconInstagram },
    { key: 'whatsapp', href: whatsappUrl(c.whatsapp), label: 'WhatsApp', Icon: IconWhatsapp },
    { key: 'website', href: safeUrl(c.website), label: 'Website', Icon: IconGlobe },
  ].filter((x) => x.href);

  const location = pick(c.location, lang);
  const hasContact = Boolean(c.email || c.phone || location || socials.length);

  const hasEdu = data.education.length > 0;
  const hasCert = data.certifications.length > 0;
  const hasSkills = data.skills.length > 0;
  const hasProjects = data.projects.length > 0;
  const hasExp = data.experience.length > 0;
  const hasLang = data.languages.length > 0;
  const highlights = p.highlights.filter((h) => pick(h.title, lang) || pick(h.text, lang));

  const navLinks = [
    { href: '#home', label: s.home },
    { href: '#about', label: s.about },
    hasEdu && { href: '#education', label: s.education },
    hasSkills && { href: '#skills', label: s.skills },
    hasProjects && { href: '#projects', label: s.projects },
    { href: '#contact', label: s.contact },
  ].filter(Boolean) as { href: string; label: string }[];

  const heroDots = [
    { href: '#about', label: s.about },
    hasProjects ? { href: '#projects', label: s.projects } : null,
    { href: '#contact', label: s.contact },
  ].filter(Boolean) as { href: string; label: string }[];

  const photoSrc = p.cutout || p.photo;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: pick(p.name, 'en') || name,
    alternateName: pick(p.name, 'ar') || undefined,
    jobTitle: pick(p.title, 'en') || title,
    description: pick(p.tagline, lang),
    email: c.email || undefined,
    sameAs: socials.map((x) => x.href),
  };

  return (
    <div className="site" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
      {preview && (
        <div className="preview-bar" role="status">
          <span>{s.preview}</span>
          <a href="/admin">{s.backToAdmin}</a>
        </div>
      )}

      <div className="sheet">
        <NavBar
          brand={brand}
          links={navLinks}
          switchHref={switchHref}
          switchLabel={s.switchLang}
          switchShort={s.switchLangShort}
          cta={{ href: '#contact', label: s.contactMe }}
          menuLabel={s.menu}
          homeHref={homeHref}
        />

        <main>
          {/* ============ HERO ============ */}
          <section id="home" className="hero">
            <div className="hero-text">
              <h1>{name}</h1>
              <p className="hero-role">{title}</p>
              <p className="hero-desc">{pick(p.tagline, lang)}</p>
              <div className="btn-row">
                <a className="btn btn-primary" href="#contact">
                  {s.contactMe}
                </a>
                <a className="btn btn-light" href={hasProjects ? '#projects' : '#about'}>
                  {s.viewProjects}
                </a>
              </div>
              <div className="hero-dots" aria-label="Quick links">
                {heroDots.map((d) => (
                  <a key={d.href} href={d.href} aria-label={d.label} title={d.label} />
                ))}
              </div>
            </div>
            <div className="hero-photo">
              {photoSrc && (
                <img
                  src={photoSrc}
                  alt={name}
                  width={1021}
                  height={1111}
                  className={p.cutout ? 'hero-cutout' : 'hero-framed'}
                  fetchPriority="high"
                />
              )}
            </div>
          </section>

          {/* ============ WHAT I DO (3 columns) ============ */}
          {highlights.length > 0 && (
            <section className="section">
              <div className="container">
                <SectionHead title={s.whatIDo} sub={s.whatIDoSub} />
                <div className="cols-3">
                  {highlights.map((h, i) => {
                    const Icon = highlightIcons[i % highlightIcons.length];
                    return (
                      <div key={h.id} className="feature">
                        <Icon width={34} height={34} />
                        <h3>{pick(h.title, lang)}</h3>
                        <p>{pick(h.text, lang)}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* ============ ABOUT (text + framed photo) ============ */}
          <section id="about" className="section">
            <div className="container split">
              <div className="split-text">
                <span className="eyebrow">{s.aboutLabel}</span>
                <h2 className="big">{s.aboutTitle}</h2>
                <p>{pick(p.about, lang)}</p>
                <div className="btn-row">
                  <a className="btn btn-primary" href="#contact">
                    {s.contactMe}
                  </a>
                  {cvUrl && (
                    <a className="btn btn-light" href={cvUrl} target="_blank" rel="noopener noreferrer" download>
                      {s.downloadCv}
                    </a>
                  )}
                </div>
              </div>
              <div className="frame">
                <div className="frame-back" />
                <div className="frame-front">
                  <img src={photoSrc} alt={name} width={1021} height={1111} loading="lazy" />
                </div>
              </div>
            </div>
          </section>

          {/* ============ EDUCATION ============ */}
          {hasEdu && (
            <Section id="education" alt>
              <SectionHead title={s.educationTitle} sub={s.educationSub} />
              <div className="cols-2">
                {data.education.map((e) => (
                  <article key={e.id} className="card">
                    {e.period && <span className="chip chip-blue">{e.period}</span>}
                    <h3>{pick(e.degree, lang)}</h3>
                    <p className="card-sub">{pick(e.institution, lang)}</p>
                    {pick(e.description, lang) && <p className="card-text">{pick(e.description, lang)}</p>}
                  </article>
                ))}
              </div>
            </Section>
          )}

          {/* ============ CERTIFICATIONS ============ */}
          {hasCert && (
            <Section id="certifications">
              <SectionHead title={s.certTitle} sub={s.certSub} />
              <div className="cols-3">
                {data.certifications.map((x) => {
                  const href = safeUrl(x.url);
                  return (
                    <article key={x.id} className="card card-media">
                      {x.image && (
                        <a className="media" href={safeUrl(x.image)} target="_blank" rel="noopener noreferrer">
                          <img src={x.image} alt={pick(x.title, lang)} loading="lazy" />
                        </a>
                      )}
                      <div className="card-body">
                        {x.date && <span className="chip chip-blue">{x.date}</span>}
                        <h3>{pick(x.title, lang)}</h3>
                        <p className="card-sub">{pick(x.issuer, lang)}</p>
                        {href && (
                          <a className="link" href={href} target="_blank" rel="noopener noreferrer">
                            {s.viewCert} <IconExternal />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </Section>
          )}

          {/* ============ SKILLS ============ */}
          {hasSkills && (
            <Section id="skills" alt>
              <SectionHead title={s.skillsTitle} sub={s.skillsSub} />
              <div className="cols-3">
                {data.skills.map((g) => (
                  <article key={g.id} className="card">
                    <h3>{pick(g.category, lang)}</h3>
                    <ul className="chips">
                      {splitList(g.items).map((it) => (
                        <li key={it} className="chip">
                          {it}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </Section>
          )}

          {/* ============ PROJECTS ============ */}
          {hasProjects && (
            <Section id="projects">
              <SectionHead title={s.projectsTitle} sub={s.projectsSub} />
              <div className="cols-3">
                {data.projects.map((pr) => {
                  const demo = safeUrl(pr.url);
                  const repo = safeUrl(pr.repo);
                  return (
                    <article key={pr.id} className="card card-media">
                      {pr.image && (
                        <div className="media">
                          <img src={pr.image} alt={pick(pr.title, lang)} loading="lazy" />
                        </div>
                      )}
                      <div className="card-body">
                        <h3>{pick(pr.title, lang)}</h3>
                        <p className="card-text">{pick(pr.description, lang)}</p>
                        {splitList(pr.tech).length > 0 && (
                          <ul className="chips">
                            {splitList(pr.tech).map((it) => (
                              <li key={it} className="chip">
                                {it}
                              </li>
                            ))}
                          </ul>
                        )}
                        <div className="links">
                          {demo && (
                            <a className="link" href={demo} target="_blank" rel="noopener noreferrer">
                              {s.liveDemo} <IconExternal />
                            </a>
                          )}
                          {repo && (
                            <a className="link" href={repo} target="_blank" rel="noopener noreferrer">
                              {s.sourceCode} <IconExternal />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </Section>
          )}

          {/* ============ EXPERIENCE ============ */}
          {hasExp && (
            <Section id="experience" alt>
              <SectionHead title={s.experienceTitle} sub={s.experienceSub} />
              <div className="timeline">
                {data.experience.map((x) => (
                  <article key={x.id} className="card timeline-item">
                    {x.period && <span className="chip chip-blue">{x.period}</span>}
                    <h3>{pick(x.role, lang)}</h3>
                    <p className="card-sub">{pick(x.org, lang)}</p>
                    {pick(x.description, lang) && <p className="card-text">{pick(x.description, lang)}</p>}
                  </article>
                ))}
              </div>
            </Section>
          )}

          {/* ============ LANGUAGES ============ */}
          {hasLang && (
            <Section id="languages">
              <SectionHead title={s.languagesTitle} sub={s.languagesSub} />
              <div className="cols-4">
                {data.languages.map((x) => (
                  <div key={x.id} className="card lang-card">
                    <h3>{pick(x.name, lang)}</h3>
                    <p className="card-sub">{pick(x.level, lang)}</p>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* ============ CONTACT ============ */}
          {(
            <Section id="contact" alt>
              <SectionHead title={s.contactTitle} sub={s.contactSub} />
              <div className="contact-grid">
                {c.email && (
                  <a className="card contact-item" href={`mailto:${c.email}`}>
                    <IconMail width={28} height={28} />
                    <span className="contact-label">{s.email}</span>
                    <span className="contact-value" dir="ltr">
                      {c.email}
                    </span>
                  </a>
                )}
                {c.phone && (
                  <a className="card contact-item" href={`tel:${c.phone.replace(/\s/g, '')}`}>
                    <IconPhone width={28} height={28} />
                    <span className="contact-label">{s.phone}</span>
                    <span className="contact-value" dir="ltr">
                      {c.phone}
                    </span>
                  </a>
                )}
                {location && (
                  <div className="card contact-item">
                    <IconPin width={28} height={28} />
                    <span className="contact-label">{s.location}</span>
                    <span className="contact-value">{location}</span>
                  </div>
                )}
              </div>
              {!hasContact && <p className="empty-note">{s.contactEmpty}</p>}
              {socials.length > 0 && (
                <div className="socials">
                  {socials.map(({ key, href, label, Icon }) => (
                    <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                      <Icon width={22} height={22} />
                    </a>
                  ))}
                </div>
              )}
            </Section>
          )}

          {/* ============ CV DOWNLOAD (image left / text right) ============ */}
          {cvUrl && (
            <section id="cv" className="section">
              <div className="container split split-reverse">
                <div className="cv-visual" aria-hidden="true">
                  <IconDoc width={96} height={96} strokeWidth={1.2} />
                </div>
                <div className="split-text">
                  <span className="eyebrow">PDF</span>
                  <h2 className="big">{s.cvTitle}</h2>
                  <p>{s.cvSub}</p>
                  <div className="btn-row">
                    <a className="btn btn-primary" href={cvUrl} target="_blank" rel="noopener noreferrer" download>
                      <IconDownload width={18} height={18} /> {s.downloadCv}
                    </a>
                  </div>
                </div>
              </div>
            </section>
          )}
        </main>

        <footer className="footer">
          {socials.length > 0 && (
            <div className="footer-socials">
              {socials.map(({ key, href, label, Icon }) => (
                <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                  <Icon width={22} height={22} />
                </a>
              ))}
            </div>
          )}
          <span>
            © {new Date().getFullYear()} {name}. {s.rights}
          </span>
        </footer>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </div>
  );
}
