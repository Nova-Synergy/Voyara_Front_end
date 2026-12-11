# Voyara API Integration Report

## Environment and shared infrastructure

- **Status:** Implemented / build verification pending backend execution.
- The frontend now uses `VITE_API_URL=/api/v1` and mock mode is disabled by default.
- Axios attaches the bearer token and `Accept-Language`.
- Refresh-token storage and a 401 refresh flow were added for the documented `/auth/refresh` operation.
- Logout sends the documented `/auth/logout` payload when a refresh token is available.
- Password reset UI remains blocked because the supplied OpenAPI JSON documents no forgot/reset-password endpoints.

## Authentication

- **Status:** Implemented contract mapping; backend verification blocked by unavailable backend execution.
- `/api/v1/auth/login` maps `accessToken` or `token` to the frontend token.
- `/api/v1/auth/register` is real only when mock mode is disabled.
- Registration does not assume an automatic login; it only signs in if a token is returned.
- `/api/v1/auth/refresh` and `/api/v1/auth/logout` follow the OpenAPI contracts.

## Public destinations

- **Status:** Implemented API service; existing destination pages still contain display/sample content.
- Added typed services for `GET /api/v1/Destinations` and `GET /api/v1/Destinations/{id}`.
- The existing static destination page was not replaced to preserve UI behavior; it has not yet been switched to the live list mapping.

## Guides

- **Status:** Partially implemented.
- Guide discovery/detail services call `GET /api/v1/guides` and `GET /api/v1/guides/{id}`.
- Guide requests now map to `POST /api/v1/guide-requests` using `guideProfileId`, `date`, `startTime`, `durationHours`, `partySize`, `preferredLanguage`, and `specialRequirements`.
- Cancel uses `PUT /api/v1/guide-requests/{id}/cancel`.
- Guide request listing uses `GET /api/v1/guide-requests`.
- Chat was not marked integrated because no guide-to-chat-thread mapping is documented.

## Journeys

- **Status:** Blocked for several UI workflows.
- Live lookup now requires `/api/v1/Journeys/{id}`.
- Existing UI stop payloads use a place name rather than the documented `destinationId`; live stop creation is blocked until the UI supplies a real destination UUID.
- The JSON documents no standalone day creation endpoint.
- Stop removal requires both a journey id and item id, but the existing stop-removal function only receives an item id.
- Journey regeneration is documented as `/api/v1/Journeys/{id}/customize`, but its request/response shape and UI workflow require feature-specific mapping.

## Remaining feature status

| Area | Status | Notes |
|---|---|---|
| Profile/preferences | In Progress | `/profile` and `/profile/preferences` exist but need response mapping verification. |
| Favorites | Blocked | Supplied JSON contains no favorite endpoints. |
| Notifications | Implemented contract mapping | Uses `/notifications` and read operations. |
| Reviews | Blocked | The existing `/reviews` paths are not present in the supplied JSON. Guide reviews use `/guide-reviews`. |
| Reports | Blocked | The existing report paths are not present in the supplied JSON. |
| Place suggestions | Blocked | The existing place-suggestion paths are not present in the supplied JSON. |
| Travel assistant | Blocked | Existing `/assistant/chat` paths do not match the documented `/Assistant/conversations` operations. |
| Admin dashboard/users/destinations/guides | In Progress/Blocked | Only some UI API paths match or partial-match the JSON; undocumented admin screens must not be reported as integrated. |

## Verification

- Static build verification: passed (`npm run build`).
- Lint: passed (`npm run lint`) with existing Fast Refresh/purity warnings.
- Backend verified: not possible until the .NET backend is running and reachable at `BACKEND_URL`.
