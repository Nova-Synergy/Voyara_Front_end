# Voyara Frontend Pages and Workflows

This document records the routes and frontend behavior that exist in this repository. A route being present does not mean its live backend workflow is complete; see [Backend integration status](#backend-integration-status) before relying on an API-backed feature.

## Architecture

- `src/main.tsx` loads the global styles and translations, then mounts the router inside `Providers`.
- `src/app/providers.tsx` supplies the React Query client and authentication context.
- `src/routes/router.tsx` owns route registration. `src/routes/paths.ts` contains the shared path constants; `src/routes/adminRoutes.tsx` maps admin routes to screens.
- Feature code lives in `src/features/<feature>/` and is organized into pages, components, hooks, API clients, and types. API requests use the Axios client in `src/api/client.ts`.
- `MainLayout` renders the user navbar, page outlet, and shared footer. `AdminLayout` renders the admin sidebar/header, page outlet, and the same footer.
- Shared feedback, form, layout, and UI components are in `src/components/`.

```mermaid
flowchart TD
  Browser --> Main["src/main.tsx"]
  Main --> I18n["i18next resources"]
  Main --> Providers["QueryClientProvider + AuthProvider"]
  Providers --> Router["React Router"]
  Router --> UserLayout["MainLayout"]
  Router --> AdminGate["AdminRoute"]
  AdminGate --> AdminLayout["AdminLayout"]
  UserLayout --> FeaturePages["Feature pages and shared Footer"]
  AdminLayout --> FeaturePages
  FeaturePages --> Hooks["Feature hooks"]
  Hooks --> Services["Feature API services"]
  Services --> Axios["src/api/client.ts"]
  Axios --> Backend["Configured /api/v1 backend"]
```

### Styling, localization, and application state

- The user-facing pages use Tailwind CSS and the Voyara color, type, and spacing tokens in `src/styles/index.css`. The admin stylesheet is imported from `src/features/admin/styles/admin.css`.
- English and Arabic resources are composed in `src/i18n/index.ts` from the root, account, around-me, guide/journey, admin, and legal locale files. Changing to Arabic sets the document language and RTL direction.
- No app-wide dark-theme toggle or dark color-token set was found in the inspected frontend.
- React Query manages server/sample data. Forms commonly use React Hook Form and Zod. `AuthProvider` reads the token from `localStorage` or `sessionStorage`.
- `VITE_USE_MOCKS` defaults to enabled unless explicitly set to `false`. A successful mock flow is not evidence that the matching live API works.

## Registered routes

The access column describes the frontend route boundary. Backend authorization remains authoritative.

### Public and shared-layout routes

| Route | Page | Access / behavior |
|---|---|---|
| `/` | Home redirect | Public; redirects to `/destinations`. |
| `/login` | Sign in | Public. |
| `/register` | Sign up | Public. |
| `/forgot-password` | Password recovery | Public; live reset endpoints are not present in the inspected backend. |
| `/destinations` | Destination discovery | Public. |
| `/destinations/:id` | Destination details | Public. |
| `/around-me` | Nearby places | Public. |
| `/guides` | Guide directory | Public. |
| `/guides/:id` | Guide profile/request page | Public page; request actions require authentication. |
| `/culture` | Culture and customs | Public. |
| `/dining-stays` | Dining and stays | Public. |
| `/help` | Help and traveler safety | Public. |
| `/terms` | Terms & Conditions | Public. |
| `/privacy` | Privacy Policy | Public. |
| `/contact` | Contact Us | Public; the form validates locally and does not send or save a message. |
| `*` | Not Found | Public fallback inside `MainLayout`. |

### Authenticated user routes

These are nested under `ProtectedRoute` and require an authenticated token.

| Route | Page |
|---|---|
| `/onboarding` | Interest selection |
| `/assistant` | Travel assistant |
| `/notifications` | Notifications |
| `/profile` | Profile and preferences |
| `/favorites` | Favorites |
| `/journey` | My Journey |
| `/journey/:id` | Trip Hub |
| `/guides/:id/chat` | Guide chat |
| `/destinations/:id/review` | Write/edit a review |
| `/report` | Report content (uses `type` and `id` query parameters) |
| `/suggest-place` | Suggest a place |
| `/fair-price` | Fair Price AI preview |

### Admin routes

Admin routes are nested under `AdminRoute`, then rendered inside `AdminLayout`. Anonymous visitors are sent to `/login`; authenticated non-admins are sent to `/destinations`. The frontend checks the token role claim for navigation only; the backend must still authorize every API request.

| Route | Page |
|---|---|
| `/admin` | Dashboard overview |
| `/admin/users` | User management |
| `/admin/taxonomy` | Taxonomy management |
| `/admin/destinations` | Destination list |
| `/admin/destinations/new` | Create destination |
| `/admin/destinations/:id` | Edit destination |
| `/admin/reviews` | Review moderation |
| `/admin/place-requests` | Place suggestion queue |
| `/admin/reports` | Reports queue |
| `/admin/settings` | System settings |
| `/admin/tour-guides` | Guide management |
| `/admin/transportation` | Transportation management |
| `/admin/culture-rules` | Culture and rules management |
| `/admin/ai` | AI management |

`/ai-widget-review` is registered outside both page layouts and has no `ProtectedRoute` wrapper.

The constants `/places/:id` and `/travel-tips` exist in `src/routes/paths.ts`, but no route for either path is registered. Do not treat them as available pages.

## Shared footer

Both `MainLayout` and `AdminLayout` render `src/components/layout/Footer.tsx`. Its `footerColumns` navigation includes:

| Label | Route |
|---|---|
| Terms & Conditions | `/terms` |
| Privacy Policy | `/privacy` |
| Contact Us | `/contact` |

Because these routes are public, the links remain usable from either layout without authentication.

## User workflows

```mermaid
flowchart LR
  Guest["Guest"] --> Browse["Browse destinations and guides"]
  Guest --> Register["Register"]
  Register --> MockFlow{"Mock mode?"}
  MockFlow -->|Yes| Onboarding["Onboarding"]
  MockFlow -->|No| SignIn["Sign in after registration"]
  SignIn --> Onboarding
  Onboarding --> Explore["Explore destinations"]
  Explore --> Favorite["Save favorites"]
  Explore --> Plan["Plan or open a journey"]
  Explore --> Guide["Request a guide"]
  Guide --> Accepted{"Guide accepts?"}
  Accepted --> Chat["Guide chat"]
  Plan --> TripHub["Trip Hub"]
  Explore --> Review["Review or report content"]
```

### Authentication behavior

- The frontend posts credentials to `/auth/login`. The backend returns an access/refresh-token pair; the frontend now consumes `accessToken`.
- Real registration returns a user record, not a token. The frontend shows a registration confirmation on the sign-in page. Mock registration retains its sample-token flow.
- Protected-route redirects preserve the attempted path, query, and hash so sign-in can return the user to the requested page. The registration terms checkbox is client-side only; the inspected registration DTO has no consent field.
- Tokens are stored under `voyara.token` in local or session storage according to the Remember me choice. A `401` response clears stored tokens and navigates to `/login`.
- Refresh-token rotation and server logout are not currently connected in the frontend.

### Admin access behavior

`AdminRoute` permits the mock admin token or a JWT whose role claim is `Admin`. The standard mock login produces a non-admin token; admin-page checks should use an explicitly admin-role token. This client-side check is not a security control for backend data.

## Backend integration status

The backend comparison below is based on the controller routes and request/response types inspected in the adjacent `Voyara_Backend` repository. Relative paths omit the configured `/api/v1` prefix.

| Feature | Frontend behavior | Inspected backend contract / status |
|---|---|---|
| API base and dev proxy | Axios defaults to `/api/v1`; Vite proxies `/api` to `BACKEND_URL`. | Matches controller prefix `api/v1`. Configure `VITE_API_URL` and `BACKEND_URL` for the deployment. |
| Login and registration | Login uses `accessToken`; registration handles the returned user DTO. | Matches `POST /auth/login` and `POST /auth/register`. Refresh and logout are not connected. |
| Password reset | Frontend calls `/auth/forgot-password` and `/auth/reset-password`. | No matching endpoints were found in the inspected `AuthController`; it exposes `/auth/refresh` and `/auth/logout` instead. |
| Notifications | Live list reads the paged response and presents title/body; read actions use `PATCH`. Dismiss is shown only in mock mode. | Matches paged `GET /notifications`, `PATCH /notifications/{id}/read`, and `PATCH /notifications/read-all`. No user notification DELETE route exists. |
| Reports | Live mode submits a report without fetching target details. Destination/review/content kinds are mapped to the backend enum and optional details to `comment`. | Matches `POST /reports`. The backend has no `/reports/target` route; target preview is sample-only. |
| Favorites | Frontend currently expects an array of fully populated places and posts a body to `/favorites`. | Backend returns a paged list containing favorite and destination IDs; add uses `POST /favorites/{destinationId}`. The live list/add contracts need reconciliation before this page can be considered integrated. |
| Guide directory and requests | Guide directory calls `/guides`; request and cancellation flows use frontend-specific DTOs and paths. | Directory route exists, but the per-guide request lookup `/guides/{id}/request` does not. Create payloads differ from `CreateGuideRequestRequest`; cancellation is `PUT /guide-requests/{id}/cancel`. |
| Guide chat | Frontend addresses messages by guide ID under `/guides/{id}/messages`. | Backend addresses messages by accepted chat-thread ID under `/chat-threads/{id}/messages`; the real chat workflow needs thread-ID plumbing. |
| Journeys and Trip Hub | Frontend uses `/journey`, `/journey/{id}/days`, `/stops`, and `/regenerate`. | Backend uses `/journeys/{id}`, `/journeys/generate`, `/journeys/{id}/items`, and `/journeys/{id}/customize`, among other routes. Payloads and returned journey shapes also differ. |
| Place suggestions | Frontend posts multipart data with a photo to `/places/suggestions` and lists `/places/suggestions/mine`. | Backend uses `/place-suggestions`, returns paged data, accepts JSON name/description/coordinates/reason, and has no photo field in the inspected request contract. |
| Reviews | Frontend expects `/reviews/mine` and submits multipart forms. | No `/reviews/mine` route was found. Backend create/update use JSON request DTOs; user routes are `POST /reviews`, `PUT /reviews/{id}`, and `DELETE /reviews/{id}`. |
| Profile | Frontend includes profile and preference calls plus `/profile/visits`. | Profile and preferences routes exist, but the frontend's multipart profile shape and visits route do not match the inspected backend contract. The backend exposes a separate photo route. |
| AI assistant | Mock mode is a guided scripted conversation. Live calls target `/assistant/chat` and `/assistant/generate`. | Backend exposes conversation endpoints under `/assistant/conversations`; journey generation is under `/journeys/generate`. Live AI integration is not aligned. |
| Admin screens | Admin routes are now role-gated. Several screens use local/sample data or service paths that differ from the backend. | Examples: place queue uses `/admin/place-requests` vs `/admin/place-suggestions`; guide management uses `/admin/tour-guides` vs `/admin/guides`; transportation uses `/admin/transportation` vs `/transportations`; culture rules uses `/admin/culture-rules` vs the backend `culture`, `customs`, and `local-rules` routes. Admin reports also use summary/batch actions not present in the inspected controller. |
| Contact form | Validates name, email, subject, and message, then shows an explicit not-sent state. | No contact endpoint or verified support email/phone/address was found. No submission is claimed. |

### Sample and placeholder behavior

- Mock mode is the default (`VITE_USE_MOCKS` is not `false`). Mock responses are local in-memory sample data and are not persisted to the backend.
- The Fair Price page is an illustrative preview; uploaded images are not analyzed and prices are not live market data.
- The Assistant's mock conversation is scripted. It does not provide a live AI response.
- Contact and report-target detail previews are frontend-only. The report submission itself can use the backend when mock mode is disabled and the target ID is a valid backend identifier.
- Several admin pages and other feature screens are still sample, local-state, or placeholder implementations; verify each service contract before enabling live mode.

## Verification commands

| Command | Result |
|---|---|
| `npm run build` | TypeScript project build and Vite production build. |
| `npm run lint` | Oxlint. Existing warnings include impure `Date` use in the footer and Fast Refresh export warnings. |
| `npm run test` | Not available; no test script or frontend test/spec files were found in `package.json` and the inspected source tree. |

For browser verification, test public routes by direct URL and refresh; verify admin routes with anonymous, regular-user, and admin-role tokens; and test both English and Arabic because Arabic sets RTL. Mock-mode checks validate frontend behavior only, not live API compatibility.