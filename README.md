# منصة ضمان الجودة والتدريب

تطبيق عربي RTL مبني بـ Next.js App Router وNeon PostgreSQL، ومحَوَّل من النموذج الأصلي الموجود في `reference/جودة 2.html` مع الحفاظ على تصميمه ومحتواه ووظائفه المطلوبة فقط.

## الوظائف المنفذة

- عرض الدورات العشر من PostgreSQL.
- تسجيل المتدرب وحفظ بياناته في قاعدة البيانات.
- منع تسجيل الزائر نفسه مرتين في الدورة نفسها.
- استعادة تسجيلات الزائر وشهاداته بعد تحديث الصفحة من خلال Cookie عشوائي محمي.
- عرض الشهادات وطباعتها أو حفظها PDF من المتصفح.
- منتدى بسيط يحفظ الموضوعات في PostgreSQL.
- نموذج تواصل يحفظ الرسائل في PostgreSQL.
- لوحة إدارة عربية عند `/admin` لعرض التسجيلات والموضوعات والرسائل وحذفها.
- تسجيل دخول إداري بكلمة مرور bcrypt وجلسة JWT موقعة داخل Cookie محمي.
- تحديد محاولات الدخول إلى 5 محاولات فاشلة خلال 15 دقيقة.
- حماية بيانات الشهادة بحسب مالك التسجيل أو جلسة الإدارة.
- Security Headers وContent Security Policy.

لا يوجد نظام LMS، ولا حسابات عامة، ولا مدفوعات، ولا رفع ملفات، ولذلك **Vercel Blob غير مطلوب**.

## المتطلبات

- Node.js 22 أو إصدار LTS حديث متوافق.
- قاعدة Neon PostgreSQL مرتبطة بالمشروع.
- متغيرات البيئة الموضحة أدناه.

## التشغيل المحلي

```bash
npm install
```

انسخ ملف البيئة:

### Windows PowerShell

```powershell
Copy-Item .env.example .env.local
```

### macOS / Linux

```bash
cp .env.example .env.local
```

املأ القيم التالية داخل `.env.local`:

```env
DATABASE_URL=postgresql://...
DATABASE_URL_UNPOOLED=postgresql://...
ADMIN_USERNAME=your-admin-username
ADMIN_PASSWORD_HASH=$2b$12$...
AUTH_SECRET=a-random-secret-at-least-32-characters
```

`DATABASE_URL_UNPOOLED` اختياري عند عدم توفيره؛ سكربت الترحيل سيستخدم `DATABASE_URL` تلقائيًا.

أنشئ Hash لكلمة مرور الإدارة:

```bash
npm run admin:hash-password -- "ضع-هنا-كلمة-مرور-قوية"
```

أنشئ `AUTH_SECRET` عشوائيًا:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

طبّق قاعدة البيانات والبيانات الأساسية:

```bash
npm run db:migrate
npm run db:seed
```

شغّل التطبيق:

```bash
npm run dev
```

العناوين المحلية:

- المنصة: `http://localhost:3000`
- الإدارة: `http://localhost:3000/admin`

## أوامر التحقق

```bash
npm run lint
npm run typecheck
npm run build
npm audit --audit-level=moderate
```

## ربط Neon داخل Vercel

1. أنشئ مشروعًا جديدًا على Vercel واربطه بمستودع المشروع، أو ارفعه باستخدام Vercel CLI.
2. افتح مشروع Vercel ثم اختر **Storage / Marketplace**.
3. ثبّت تكامل **Neon Postgres** وأنشئ قاعدة بيانات أو اربط قاعدة موجودة.
4. اربط قاعدة Neon ببيئات Production وPreview وDevelopment المطلوبة.
5. تأكد من ظهور `DATABASE_URL`. أضف `DATABASE_URL_UNPOOLED` عند توفير رابط مباشر غير مجمّع للترحيلات.
6. من **Project Settings → Environment Variables** أضف:
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD_HASH`
   - `AUTH_SECRET`
7. لا تضف `BLOB_READ_WRITE_TOKEN`؛ التطبيق لا يرفع ملفات.

## تطبيق الترحيلات على قاعدة Vercel / Neon

لا يتم تشغيل ترحيلات مدمرة داخل `next build` أو مع كل طلب.

يمكنك سحب متغيرات Production محليًا ثم تشغيل الأوامر مرة واحدة:

```bash
npx vercel link
npx vercel env pull .env.production.local --environment=production
npm run db:migrate
npm run db:seed
```

أو ضع قيم Neon مؤقتًا في `.env.local` ثم نفّذ الأمرين السابقين.

سكربت الترحيل يحتفظ بجدول `schema_migrations`، ولذلك لا يعيد تطبيق ملف تم تنفيذه. والـseed idempotent ولا يكرر الدورات أو الموضوعين الأساسيين.

## النشر

من خلال Git:

1. ارفع ملفات المشروع إلى GitHub أو GitLab.
2. استورد المستودع إلى Vercel.
3. استخدم إعدادات Next.js الافتراضية.
4. أضف متغيرات البيئة واربط Neon.
5. نفّذ الترحيلات والـseed مرة واحدة.
6. أعد Deploy إن لزم.

أو باستخدام CLI:

```bash
npx vercel
npx vercel --prod
```

بعد النشر:

- الموقع العام: `https://your-domain.vercel.app/`
- الإدارة: `https://your-domain.vercel.app/admin`

## قاعدة البيانات

الجداول:

- `courses`
- `registrations`
- `forum_topics`
- `contact_messages`
- `admin_login_attempts`
- `schema_migrations`

## الأمان

- جميع استعلامات المستخدم Parameterized SQL.
- التحقق من كل النماذج على الخادم بواسطة Zod.
- لا توجد أسرار داخل كود العميل.
- لا يتم تخزين كلمة مرور الإدارة بصورتها الصريحة.
- لا يتم تخزين IP خام لمحاولات الدخول؛ يُحفظ HMAC SHA-256 غير قابل للعكس.
- حماية `/admin` موجودة في `proxy.ts` ويعاد التحقق من الجلسة داخل كل صفحة وعملية إدارة.
- الوصول إلى الشهادة يتحقق من هوية الزائر أو جلسة الإدارة على الخادم.
- محتوى المنتدى ورسائل التواصل تُعرض كنص ولا تستخدم `innerHTML` أو `dangerouslySetInnerHTML`.

## ملاحظات

- ملف HTML الأصلي موجود داخل `reference/` للمقارنة فقط، ولا يعتمد عليه التطبيق أثناء التشغيل.
- لا تُرفع ملفات `.env.local` أو أي ملف يحتوي أسرارًا إلى Git.
