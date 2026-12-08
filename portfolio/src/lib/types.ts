export type Lang = 'en' | 'ar';
export type L = { en: string; ar: string };

export interface Highlight { id: string; title: L; text: L }
export interface EducationItem { id: string; degree: L; institution: L; period: string; description: L }
export interface CertItem { id: string; title: L; issuer: L; date: string; image: string; url: string }
export interface SkillGroup { id: string; category: L; items: string }
export interface ProjectItem { id: string; title: L; description: L; tech: string; url: string; repo: string; image: string }
export interface ExperienceItem { id: string; role: L; org: L; period: string; description: L }
export interface LanguageItem { id: string; name: L; level: L }

export interface SiteData {
  profile: {
    name: L;
    title: L;
    tagline: L;
    about: L;
    photo: string;
    cutout: string;
    highlights: Highlight[];
  };
  contact: {
    email: string;
    phone: string;
    location: L;
    github: string;
    linkedin: string;
    x: string;
    instagram: string;
    whatsapp: string;
    website: string;
  };
  cv: { en: string; ar: string };
  education: EducationItem[];
  certifications: CertItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  languages: LanguageItem[];
}

export type ContentKind = 'draft' | 'published';
