# Voyara API integration

The API client uses `VITE_API_URL` (default `/api/v1`) and sends the stored bearer token plus the current `Accept-Language`. The development proxy forwards `/api` to `BACKEND_URL`. The app now uses the live API unless `VITE_USE_MOCKS=true` is set. This mapping uses the updated Swagger contract supplied as `swagger_2.json` (151 paths, 213 schemas).

Set `BACKEND_URL` to the running backend URL, then run `npm install` and `npm run dev`. The supplied contract is preserved as `docs/swagger.json`.

## Connected page groups

| Frontend pages | Swagger endpoints used |
|---|---|
| Sign in, sign up | `POST /auth/login`, `POST /auth/register` |
| Profile and onboarding | `GET/PUT /profile`, `PUT /profile/preferences`, `/profile/photo`, `/profile/interests` |
| Notifications | `GET /notifications`, `PATCH /notifications/{id}/read`, `PATCH /notifications/read-all` |
| Favorites and destination detail actions | `GET /favorites`, `POST/DELETE /favorites/{destinationId}` |
| Review destination lookup and submit/edit/delete | `GET /Destinations/{id}`, `POST /reviews`, `PUT/DELETE /reviews/{id}` |
| Guide directory and requests | `GET /guides`, `GET /guides/{id}`, `GET/POST /guide-requests`, `PUT /guide-requests/{id}/cancel` |
| Guide chat | `GET/POST /chat-threads/{id}/messages` |
| Reports | `POST /reports` |
| Safety/help | `/offline/information`, `/safety-guides`, `/destinations/{id}/safety` |
| Journey and trip planning | `/Journeys/*`, `/Trips/*`, `/Recommendations/*` |
| Admin destinations, guide/reports/place/review moderation, dashboard | `/admin/AdminDestinations/*`, `/admin/guides/*`, `/admin/reports/*`, `/admin/place-suggestions/*`, `/admin/reviews/*`, `/admin/dashboard/statistics*` |
| Admin transport, taxonomy and safety content | `/transportations/*`, `/admin/{kind}/*`, `/admin/countries/*`, `/admin/cities/*`, `/admin/categories/*`, `/admin/safety-guides/*`, `/admin/embassies/*`, `/admin/emergency-contacts/*` |

## Contract alignment and limits

- Favorites use destination IDs in the path and resolve each favorite's destination details because the API returns favorite IDs only. Guide requests use `PUT` for cancellation; guide chat uses chat-thread IDs; place suggestions use the `/place-suggestions` resource.
- Profile editing now sends the JSON `fullName`/`nationalityCode` contract and uploads a selected photo separately to `/profile/photo`. The activity-history API is not present, so the activity panel returns an empty visit list rather than calling a nonexistent route.
- The supplied Swagger file has no forgot-password or reset-password endpoints. Those forms remain sample-only; live mode returns a clear unsupported-endpoint error.
- The supplied Swagger file has no `GET /reviews/mine` route, so the live personal review list is empty. The review form submits JSON as defined by the contract; review photo attachments are not supported by this API.
- The supplied Swagger file has no review-list route for a destination that matches the current detail page preview; use destination detail summary data or add the endpoint before showing live review cards.
- Pages whose current UI is composed of hard-coded design/sample content are not made dynamic merely by the presence of an endpoint in Swagger. In particular, destination browse/detail collections, Around Me, culture/safety content panels, dining/stays, Fair Price, AI assistant conversation screens, place-suggestion forms, and several admin views still require DTO mapping and page-level wiring. The contract has no corresponding Fair Price route, and the contact/legal pages have no API requirement.
- Admin review list/count/batch actions, AI telemetry/settings, several dashboard cards, and some taxonomy screens have no matching endpoint in this Swagger contract. These screens cannot be fully live without backend endpoints or a redesign around the available operations.
- API DTOs are not completely described in the supplied Swagger responses, so runtime payload shapes should be confirmed against a running backend before production use.

## Mock data

To use the existing local sample interactions, set `VITE_USE_MOCKS=true`. Mock data is held in memory and does not reach the backend.
