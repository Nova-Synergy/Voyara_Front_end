# Frontend-Backend Integration Report

## 1. Integration Summary

The frontend is configured for the supplied Swagger contract at `docs/swagger.json` and uses the existing Axios/React Query architecture. Live API mode is the default; mock mode remains available only through `VITE_USE_MOCKS=true`.

Implemented core infrastructure includes environment-based API URLs, bearer-token attachment, language headers, centralized ProblemDetails errors, refresh-token storage, 401 refresh handling, protected routes, and backend logout.

Feature modules already contained contract-oriented service files for authentication, profile, favorites, destinations, guides, journeys, notifications, reviews, reports, place suggestions, AI, and admin operations. Live destination list/detail pages now consume the destination API.

## 2. Modified Files

- `src/api/client.ts` - Added refresh-token rotation, queued 401 retries, token cleanup, bearer and language interceptors.
- `src/lib/storage.ts` - Added refresh-token persistence with the existing local/session storage model.
- `src/features/auth/types.ts` - Added optional refresh-token data to the login response.
- `src/features/auth/api/login.ts` - Mapped Swagger `accessToken` and `refreshToken` login fields.
- `src/features/auth/api/account.ts` - Kept live registration and replaced the unused reset-email parameter while preserving unsupported reset behavior.
- `src/features/auth/AuthProvider.tsx` - Added refresh-token storage and backend logout best-effort call.
- `src/features/auth/context.ts` - Extended sign-in context typing for refresh-token storage.
- `src/features/auth/pages/SignInPage.tsx` - Passed refresh tokens into the authentication provider.
- `src/features/destinations/api/destinations.ts` - Added Swagger destination summary/detail fields.
- `src/features/destinations/pages/DestinationsPage.tsx` - Connected browsing/search/paging to `/api/v1/Destinations`.
- `src/features/destinations/pages/DestinationDetailsPage.tsx` - Replaced static detail lookup with `GET /api/v1/Destinations/{id}`.
- `src/features/notifications/api/notifications.ts` - Corrected notification paging to use Swagger's one-based `page` value.
- `FRONTEND_BACKEND_INTEGRATION_REPORT.md` - Added this integration report.

## 3. API Integration Mapping

| Feature | Endpoints | Methods | Status |
|---|---|---|---|
| Authentication | `/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/logout` | POST | Implemented; backend not running, so live requests not executed |
| Current profile | `/profile`, `/profile/preferences`, `/profile/photo`, `/profile/interests` | GET, PUT, DELETE | Implemented contract mapping |
| Profile activity | No endpoint | - | Intentionally empty; no visit-history endpoint exists |
| Favorites | `/favorites`, `/favorites/{destinationId}` | GET, POST, DELETE | Implemented contract mapping |
| Destination catalog | `/Destinations`, `/Destinations/{id}` | GET | Live UI integration implemented |
| Destination coordinates/culture/safety/reviews | `/Destinations/{id}/coordinates`, `/destinations/{destinationId}/culture-rules`, `/destinations/{destinationId}/safety`, `/destinations/{destinationId}/reviews` | GET | Services/pages require final DTO verification |
| Notifications | `/notifications`, `/notifications/{id}/read`, `/notifications/read-all`, `/notifications/preferences` | GET, PATCH, PUT | Implemented contract mapping |
| Guide discovery | `/guides`, `/guides/{id}`, `/guides/{id}/reviews`, `/guides/me` | GET | Implemented/partially mapped |
| Guide profiles | `/guides/profile`, `/guides/profile/submit` | POST, PUT | Service mapping exists |
| Guide requests | `/guide-requests`, `/guide-requests/incoming`, `/guide-requests/{id}*` | GET, POST, PUT | Implemented contract mapping |
| Guide chat | `/chat-threads/{id}/messages` | GET, POST | Implemented contract mapping |
| AI assistant | `/Assistant/conversations` and nested conversation operations | GET, POST, PUT | Implemented contract mapping |
| Reviews | `/reviews`, `/reviews/{id}`, `/guide-reviews`, destination reviews | POST, PUT, DELETE, GET | Partially implemented |
| Reports | `/reports` and `/admin/reports` operations | POST, GET | Partial service integration |
| Place suggestions | `/place-suggestions` and `/admin/place-suggestions` operations | GET, POST, PUT, DELETE | Partial service integration |
| Trips and journeys | `/Trips`, `/Journeys/{id}` and nested item/cost/offline operations | GET, POST, PUT, DELETE | Partial service integration |
| Recommendations and Fair Price | `/Recommendations/destinations`, `/Recommendations/journeys`, `/Recommendations/activities`, `/Recommendations/feedback` | GET, POST | Contract services exist; Fair Price UI is not a dedicated backend workflow |
| Culture/safety/offline | `/awareness-articles`, `/safety-guides`, `/offline/*`, culture rules | GET, POST, PUT, DELETE | Partial mapping |
| Currencies/map | `/currencies`, `/currencies/rates`, `/currencies/convert`, `/map/destinations`, `/map/destinations/nearby` | GET | Service integration is partial |
| Admin dashboard | `/admin/dashboard/statistics*` | GET | Partial UI integration |
| Admin users | `/admin/users*` | GET, POST, DELETE | Partial service integration |
| Admin destinations | `/admin/AdminDestinations*`, destination translations | POST, PUT, GET, DELETE | Partial service integration |
| Admin guides/reports/reviews/place suggestions | `/admin/guides*`, `/admin/reports*`, `/admin/reviews*`, `/admin/place-suggestions*` | GET, POST | Partial service integration |
| Admin taxonomy | `/admin/categories*`, `/admin/countries*`, `/admin/cities*`, `/admin/languages*`, `/admin/{kind}*` | GET, POST, PUT, PATCH, DELETE | Partial service integration |
| Admin safety/embassy/emergency/transport | `/admin/safety-guides*`, `/admin/embassies*`, `/admin/emergency-contacts*`, `/transportations*` | GET, POST, PUT, DELETE | Partial service integration |
| Admin audit | `/admin/audit-logs` | GET | Partial service integration |

## 4. Authentication

Swagger login and refresh responses provide `accessToken`, `refreshToken`, and expiry fields. The login service maps the access token to the existing frontend token, stores refresh tokens for a non-mock flow, attaches the access bearer token to Axios requests, and retries one 401 with `/auth/refresh`.

The authenticated refresh flow rotates both tokens. Failure clears both token stores and redirects to login unless already there. Logout calls `/auth/logout` with the refresh token before clearing local authentication.

Admin routes derive the JWT `role` claim on the frontend for route UX, but backend authorization remains the security boundary. Mock admin tokens are used only when mock mode is enabled.

## 5. Successfully Tested Features

- `npm run build` - Passed.
- Vite dev server startup - Passed.
- Frontend route HTML at `/destinations` - Passed.
- Backend reachability: Not verified because nothing is listening on `localhost:5000`.
- API proxy: A destination request reached Vite but returned 502 because the backend was unavailable.
- Live login/register/destination/CRUD/browser-network operations: Not executed against a running ASP.NET backend.

## 6. Remaining Bugs

- Some API DTO response shapes are still typed from frontend assumptions and may differ from runtime ASP.NET payloads.
- Many detail/list UI screens still need page-level response mapping even when a service exists.
- JWT parsing is not a backend authorization replacement and may fail for opaque or different server token formats.
- Some static design arrays remain outside the live destination browse/detail flows and need full cleanup if they are considered feature data.
- Notification dismissal cannot be implemented because Swagger has no delete/dismiss operation.
- Password reset UI remains unsupported because Swagger contains no forgot/reset-password endpoints.

## 7. Missing Endpoints

The supplied Swagger JSON documents no:

- Forgot-password or reset-password endpoints.
- Visit/activity-history endpoint.
- Notification dismiss/delete endpoint.
- Destination fair-price submission endpoint.
- Dedicated review-list endpoint for the personal `/reviews/mine` experience.
- Activity or visit-history route.
- Several UI-only sample features have no corresponding backend operations.

The frontend deliberately reports these operations as unsupported instead of inventing routes or fake success responses.

## 8. Contract Mismatches

- The login response is `AuthTokensResponse` with `accessToken` and `refreshToken`; it is not `{ token }`.
- Registration returns `RegisteredUserResponse` and does not imply that authentication tokens were issued.
- Destination summaries use GUID IDs and include `averageRating`, `reviewCount`, `coverImageUrl`, `status`, `latitude`, and `longitude`; the former static UI fields are UI-only presentation mappings.
- Tourist profile IDs use `userId`, while UI member IDs were previously sample values.
- Profile budget values use Economy/Standard/Premium mappings, while frontend values use budget/moderate/luxury.
- Notification paging is one-based according to the Swagger contract.
- Guide request creation uses `guideProfileId`, `date`, `startTime`, `durationHours`, `partySize`, `preferredLanguage`, and `specialRequirements`.
- Guide cancellation is `PUT`, not `DELETE`.
- Favorites use destination GUIDs in the path.
- Swagger uses both `/Destinations` and lowercase `/destinations/{id}` route forms for detail/subresources; exact case is preserved in destination calls.

## 9. Remaining Work

1. Start the ASP.NET backend and verify Swagger/runtime DTO values.
2. Exercise login, registration, refresh, logout, and protected/admin routes.
3. Replace remaining static/design-only content with real API-backed state where Swagger provides operations.
4. Finish page-level mapping for assistant, culture, safety, trips, journeys, reviews, reports, place suggestions, and admin screens.
5. Verify all GUID, enum, nullable, paging, and date/time payload mappings against live responses.
6. Run browser Network-tab checks for every implemented CRUD flow.
7. Add backend endpoints for forgot/reset password and visit history if product requirements need them.
