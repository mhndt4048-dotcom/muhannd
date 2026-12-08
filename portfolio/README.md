# موقع مهند الشخصي – AI Engineer Portfolio

موقع حقيقي (Next.js) بدون أي خدمة خارجية: صفحة عامة عربي/إنجليزي، ولوحة إدارة `/admin` بكلمة مرور، مسودة ومعاينة ونشر، رفع ملفات، QR، وتحميل CV.
المحتوى والملفات المرفوعة تنحفظ في مجلد `data/` داخل المشروع.

## التشغيل على جهازك (3 خطوات)

لازم يكون عندك Node.js 20 أو أحدث (nodejs.org).

```bash
npm install
cp .env.example .env.local      # ثم افتح .env.local وعدّل القيم (تحت)
npm run dev                     # http://localhost:3000
```

في `.env.local`:
- `ADMIN_PASSWORD` كلمة مرور الأدمن (8 حروف أو أكثر، اختر قوية).
- `SESSION_SECRET` مفتاح عشوائي، ولّده بهذا الأمر وانسخ الناتج:
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

بعدها:
- الصفحة العامة: `http://localhost:3000` (إنجليزي) و `/ar` (عربي)
- لوحة الإدارة: `http://localhost:3000/admin` وتدخل بكلمة المرور فقط.

## النشر على الإنترنت
الموقع يحفظ بياناته في ملفات، فلازم استضافة فيها **قرص دائم** (مو Vercel/Netlify لأن ملفاتهم تنمسح):
- **Railway** أو **Render** أو **Fly.io**: أنشئ خدمة Node وأضف Volume مربوط بمسار مثل `/data`، وحط `DATA_DIR=/data`.
- أو **VPS** (مثل Hetzner/DigitalOcean) وتشغّله بـ `npm run build && npm start` خلف Nginx/Caddy مع HTTPS.

المتغيرات المطلوبة في الاستضافة: `ADMIN_PASSWORD` و `SESSION_SECRET` و `NEXT_PUBLIC_SITE_URL` (رابط موقعك) و `DATA_DIR`.
مهم: خذ نسخة احتياطية من مجلد البيانات بشكل دوري.

## طريقة الاستخدام
- عدّل أي قسم، ثم **Save Draft** (يحفظ بدون ما يظهر للزوار).
- **Preview Website** يفتح المسودة في نافذة جديدة.
- **Publish Changes** ينشرها للزوار فوراً.
- الأقسام الفاضية تختفي من الصفحة العامة تلقائياً.
- تبويب **QR Code** ينزّل PNG يفتح الصفحة العامة فقط (حط رابط موقعك النهائي قبل التنزيل).

## الأمان
- `/admin` و `/preview` و واجهات الحفظ والنشر والرفع محمية بجلسة موقّعة (HttpOnly) وتحويل تلقائي لتسجيل الدخول.
- حد 5 محاولات دخول خاطئة كل 5 دقائق.
- الرفع: صور PNG/JPG/WebP/GIF (حتى 5MB) وPDF (حتى 10MB) مع فحص محتوى الملف الحقيقي.
- حماية CSRF بفحص Origin، وملفات الرفع تُخدم بأنواع ثابتة ومنع الخروج من مجلد uploads.
- ملاحظة: الأدمن حساب واحد بكلمة مرور واحدة. استخدم HTTPS في الإنتاج.

## هيكل المشروع
- `src/components/site` الصفحة العامة (التصميم)
- `src/components/admin` لوحة الإدارة
- `src/app/api` الحفظ والنشر والرفع وتسجيل الدخول
- `src/lib/storage.ts` قراءة/كتابة المحتوى (data/draft.json و data/published.json)
- `public/profile.jpg` و `public/profile-cutout.png` صورتك (الثانية بدون خلفية للهيرو)
