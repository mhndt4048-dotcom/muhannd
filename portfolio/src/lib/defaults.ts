import type { SiteData } from './types';

/**
 * المحتوى الافتراضي: فقط الاسم والمسمى والنبذة المبنية على المعلومات اللي ذكرتها.
 * الأقسام الباقية (تعليم، شهادات، مشاريع...) فاضية وتنعبّى من /admin،
 * والأقسام الفاضية ما تظهر في الصفحة العامة.
 */
export const defaultData: SiteData = {
  profile: {
    name: { en: 'Muhannad Talal Kharman Al-Wathiri', ar: 'مهند طلال خرمان الوثيري' },
    title: { en: 'AI Engineer', ar: 'مهندس ذكاء اصطناعي' },
    tagline: {
      en: 'Computer Science and Artificial Intelligence student, passionate about modern technologies, web development, Vibe Coding and automation.',
      ar: 'طالب في علوم الحاسب والذكاء الاصطناعي، شغوف بالتقنيات الحديثة وبناء المواقع والبرمجة وVibe Coding والأتمتة.',
    },
    about: {
      en: 'I am a student in Computer Science and Artificial Intelligence. I am interested in modern technologies, building websites, programming, Vibe Coding and automation, and I am working on turning these interests into real projects.',
      ar: 'أنا طالب في مجال علوم الحاسب والذكاء الاصطناعي. أهتم بالتقنيات الحديثة وبناء المواقع والبرمجة وVibe Coding والأتمتة، وأعمل على تحويل هذه الاهتمامات إلى مشاريع حقيقية.',
    },
    photo: '/profile.jpg',
    cutout: '/profile-cutout.png',
    highlights: [
      {
        id: 'h1',
        title: { en: 'AI & Computer Science', ar: 'الذكاء الاصطناعي وعلوم الحاسب' },
        text: {
          en: 'Student in Computer Science and Artificial Intelligence.',
          ar: 'طالب في مجال علوم الحاسب والذكاء الاصطناعي.',
        },
      },
      {
        id: 'h2',
        title: { en: 'Web & Vibe Coding', ar: 'بناء المواقع وVibe Coding' },
        text: {
          en: 'Building websites and programming with Vibe Coding.',
          ar: 'بناء المواقع والبرمجة باستخدام Vibe Coding.',
        },
      },
      {
        id: 'h3',
        title: { en: 'Automation & Modern Tech', ar: 'الأتمتة والتقنيات الحديثة' },
        text: {
          en: 'Interested in automation and the latest technologies.',
          ar: 'مهتم بالأتمتة وأحدث التقنيات.',
        },
      },
    ],
  },
  contact: {
    email: '',
    phone: '',
    location: { en: '', ar: '' },
    github: '',
    linkedin: 'https://www.linkedin.com/in/muhannd-alwathiri',
    x: '',
    instagram: '',
    whatsapp: '',
    website: '',
  },
  cv: { en: '', ar: '' },
  education: [],
  certifications: [],
  skills: [],
  projects: [],
  experience: [],
  languages: [],
};

export function mergeData(raw: unknown): SiteData {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<SiteData>;
  const d = defaultData;
  return {
    profile: { ...d.profile, ...(r.profile ?? {}) },
    contact: { ...d.contact, ...(r.contact ?? {}) },
    cv: { ...d.cv, ...(r.cv ?? {}) },
    education: Array.isArray(r.education) ? r.education : [],
    certifications: Array.isArray(r.certifications) ? r.certifications : [],
    skills: Array.isArray(r.skills) ? r.skills : [],
    projects: Array.isArray(r.projects) ? r.projects : [],
    experience: Array.isArray(r.experience) ? r.experience : [],
    languages: Array.isArray(r.languages) ? r.languages : [],
  };
}
