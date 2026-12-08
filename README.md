# Voyara Client

React + TypeScript + Tailwind CSS frontend for the Voyara .NET backend.

## التشغيل
مطلوب **Node.js 22.22 أو أحدث** (اتأكد بـ `node -v`).
```bash
npm install
cp .env.example .env     # في Windows CMD: copy .env.example .env
npm run dev              # http://localhost:5173
```
عدّل `BACKEND_URL` في `.env` ليطابق عنوان الباك اند عندك، ثم أعد تشغيل `npm run dev`.

| الأمر | الوظيفة |
|---|---|
| `npm run dev` | تشغيل المشروع |
| `npm run build` | فحص الأنواع وعمل build |
| `npm run lint` | فحص الكود |
| `npm run api:types` | توليد أنواع TypeScript من Swagger (الباك لازم يكون شغال؛ عدّل البورت في package.json) |

## الاستراكشر
```
src/
  api/          إعداد axios ومعالجة الأخطاء
  app/          الـ providers
  components/   مكونات مشتركة (ui و feedback و layout)
  features/     فولدر لكل feature: api, components, hooks, pages
  i18n/         الترجمة (en, ar)
  layouts/      شكل الصفحات العام
  lib/ hooks/ types/
  routes/       الراوتس والصفحات العامة
  styles/       Tailwind وألوان التصميم
```

## قواعد الفريق
- كل feature داخل فولدرها، والمشترك فقط في `components`.
- طلبات الـ API تتم من خلال `api` في `src/api/client.ts` ومع React Query.
- أي نص ظاهر يُضاف في `en.json` و `ar.json`.
- استخدم `ms-` `me-` `ps-` `pe-` `text-start` بدل left/right علشان الـ RTL.
- استخدم ألوان `@theme` (مثل `bg-primary` و `bg-brand`) ولا تكتب أكواد ألوان في الصفحات.
- كل شاشة بيانات تعرض حالات loading و error و empty.
- كل مهمة في branch منفصل `feature/<name>` ثم Pull Request.

## إضافة صفحة جديدة
1. اعمل الدالة في `features/<name>/api`.
2. اعمل hook بـ `useQuery` أو `useMutation` في `features/<name>/hooks`.
3. اعمل الصفحة في `features/<name>/pages`.
4. سجّلها في `src/routes/router.tsx` (داخل `ProtectedRoute` لو محتاجة تسجيل دخول).

## لازم يتراجع مع الباك اند
- endpoint وشكل الـ response للـ login (`features/auth/api/login.ts` و `types.ts`). المفترض حاليًا `POST /api/auth/login` ويرجع `{ token }`.
- شكل الـ pagination في `types/common.ts`.
- اسم المنتج في `src/lib/brand.ts` و `index.html` (التصميم مكتوب فيه AMUN).

## التصميم
- كود كل شاشة من Stitch في `design/` (مرجع فقط)، والتقسيمة في `PAGES.md`.
- أسماء الألوان والخطوط والمسافات نفس Stitch، فالـ classes ممكن تتنسخ. غيّر `class` إلى `className` وقفّل التاجات المفتوحة.
- لتغيير حجم أيقونة استخدم `!` مثل `text-[18px]!` لأن CSS خط الأيقونات بيغلب Tailwind.
- متنسخش الـ navbar والـ footer والـ sidebar، موجودين جاهزين في الـ layouts.
- في صفحات الأدمن وغيرها لو لقيت لون مكتوب كـ hex استبدله بالـ token (`#0e696b` = `brand`، `#c9932e` = `gold`، `#faf6ef` = `sand`).
