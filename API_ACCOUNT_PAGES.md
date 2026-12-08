# الـ APIs المفترضة لصفحات الحساب

دي **افتراضات** لحد ما تتراجع مع Swagger. المسارات بعد `/api`. للتشغيل على الباك الحقيقي: `VITE_USE_MOCKS=false` في `.env`.

| الصفحة | الطلبات | ملف الـ types |
|---|---|---|
| Sign In | `POST /auth/login` | `features/auth/types.ts` |
| Sign Up | `POST /auth/register` | `features/auth/types.ts` |
| Forgot / Reset | `POST /auth/forgot-password` ، `POST /auth/reset-password` | `features/auth/types.ts` |
| Onboarding | `PUT /profile/preferences` | `features/profile/types.ts` |
| Profile | `GET /profile` ، `PUT /profile` (FormData) ، `PUT /profile/preferences` ، `GET /profile/visits` | `features/profile/types.ts` |
| Notifications | `GET /notifications` ، `POST /notifications/read-all` ، `POST /notifications/{id}/read` ، `DELETE /notifications/{id}` | `features/notifications/types.ts` |
| Favorites | `GET /favorites` ، `DELETE /favorites/{id}` | `features/favorites/types.ts` |
| Review | `GET /destinations/{id}` ، `GET /reviews/mine` ، `POST /reviews` ، `PUT /reviews/{id}` (FormData) ، `DELETE /reviews/{id}` | `features/reviews/types.ts` |

رابط استعادة كلمة المرور في الإيميل المفروض يفتح: `/forgot-password?token=...`
