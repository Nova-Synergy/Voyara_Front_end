# تقرير ضبط الـ API URL (frontend v8)

التاريخ: 2026-12-12
المشروع: `frontend\v8\Voyara_Front_end` (React + Vite) مع الباك إند `backend\v8\Voyara_Backend`

## المشكلة

الفرونت كان موجّه للباك إند على `http://localhost:5000`، لكن الباك إند v8 بيشتغل على `http://localhost:5010` (حسب `src\Voyara.Api\Properties\launchSettings.json`). حتى تقرير الـ integration القديم (`FRONTEND_BACKEND_INTEGRATION_REPORT.md`) سجّل إن الطلب وصل لـ Vite وطلّع 502 لأن مفيش حاجة شغالة على 5000.

## اللي اتعدّل

| الملف | قبل | بعد |
|---|---|---|
| `vite.config.ts` | الـ proxy target الافتراضي `http://localhost:5000` | `http://localhost:5010` |
| `.env.example` | `BACKEND_URL=http://localhost:5000` | `BACKEND_URL=http://localhost:5010` |
| `package.json` (سكريبت `api:types`) | `http://localhost:5000/swagger/v1/swagger.json` | `http://localhost:5010/swagger/v1/swagger.json` |

مفيش أي تعديل في الباك إند.

## اللي اتأكدت منه (من غير تعديل)

- `src/api/client.ts` بيستخدم `VITE_API_URL` والافتراضي `/api/v1`، وده يطابق الباك إند (`api/v1/auth` و `api/v1/profile` و `api/v1/Destinations`).
- الـ CORS في الباك إند (`appsettings.json`) فيه `http://localhost:5173`، وده بورت الفرونت. والـ proxy بيبعت من نفس الـ origin، فمفيش مشكلة CORS في التطوير.
- مفيش ملف `.env` في الفولدر. التعديل في `vite.config.ts` معناه إنه هيشتغل على 5010 حتى من غير `.env`.

## ملاحظات مهمة

- شغّل الباك إند بـ profile الـ `http` فقط: `dotnet run --project src\Voyara.Api --launch-profile http`. الـ profile التاني (`https`) بيفعّل `UseHttpsRedirection`، فطلبات الـ proxy على 5010 ممكن تتحوّل بـ 307 لـ `https://localhost:7217` وتبوّظ الاتصال.
- لو عندك `.env` قديم فيه `BACKEND_URL=http://localhost:5000`، غيّره لـ 5010 لأنه بيتغلّب على القيمة الافتراضية.
- الباك إند محتاج `Jwt:SigningKey` في الـ user-secrets قبل التشغيل، ومحتاج SQL Server شغال. الـ migrations والـ seeding بيتعملوا لوحدهم في Development.
- مفيش حسابات جاهزة في الـ seeding. سجّل حساب جديد من الفرونت أو من Swagger (`POST /api/v1/auth/register`).
- `FRONTEND_BACKEND_INTEGRATION_REPORT.md` لسه فيه ذكر لبورت 5000 كتاريخ للاختبار القديم، وما غيّرتوش.

## إزاي تجرّب

1. شغّل الباك إند (بورت 5010 لازم يكون فاضي).
2. من فولدر الفرونت: `npm install` ثم `npm run dev`.
3. افتح `http://localhost:5173` وجرّب تسجيل الدخول، وبص على `POST /api/v1/auth/login` في الـ Network tab.
4. لو ظهر `ECONNREFUSED` في terminal الفرونت، يبقى الباك إند مش شغّال على 5010.

## حالة التحقق

اتعدّلت الملفات بس، ولسه ما اتجرّبش تشغيل فعلي للباك إند والفرونت مع بعض.

## مكان الملف

`C:\Users\sheri\OneDrive\Desktop\DEPI_Project\frontend\v8\Voyara_Front_end\API_URL_FIX_REPORT.md`
