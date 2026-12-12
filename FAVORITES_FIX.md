# Favorites page fix

Date: 2026-12-12

## Problem

On the Favorites page the cards rendered, but the picture did not load and there was no price or other details.

## Root cause

The real-API branch of `getFavorites()` in `src/features/favorites/api/favorites.ts` ignored most of what the backend sends:

1. `GET /favorites` already returns each favorite's `name`, `coverImageUrl`, `price`, `currency` and a nested `destination` card (see `Voyara.Application/Community/DTOs/FavoriteResponse.cs`). The frontend read only `destinationId`.
2. It then called `GET /Destinations/{id}` for every favorite. That endpoint returns the plain `DestinationResponse` (name, description, latitude, longitude, status). It has no image, rating, price or city.
3. The mapper hardcoded `imageUrl: null`, `rating: 0`, `priceFrom: 0`, `isOpen: false`, and showed raw coordinates as the location.

Result: every card showed the placeholder icon, "0 EGP", rating 0 and a "Closed" badge. The mock data path looked fine, which hid the problem.

## Changes

All files are under `Voyara_Front_end/src/features/favorites/`.

### `types.ts`

`rating`, `priceFrom` and `isOpen` are now optional, and `currency` was added. "Unknown" is now `undefined` instead of a fake `0` or `false`.

```ts
export interface FavoritePlace {
  id: string
  name: string
  location: string            // empty when the API gives no city/area
  imageUrl: string | null
  rating?: number
  priceFrom?: number
  currency?: string
  isOpen?: boolean
}
```

### `api/favorites.ts`

`getFavorites()` now maps the `/favorites` response directly (with the nested `destination` as a fallback) and no longer makes one request per card.

```ts
return data.items.map((item) => {
  const card = item.destination
  const price = item.price ?? card?.price ?? null
  return {
    id: item.destinationId,
    name: item.name ?? card?.name ?? '',
    location: '',
    imageUrl: item.coverImageUrl ?? card?.coverImageUrl ?? null,
    priceFrom: price ?? undefined,
    currency: item.currency ?? card?.currency ?? undefined,
  }
})
```

The mock branch (`USE_MOCKS`) and `addFavorite` / `removeFavorite` are unchanged.

### `components/FavoriteCard.tsx`

- Location line is shown only when `location` is not empty.
- Rating is shown only when it is greater than 0.
- Price block is shown only when `priceFrom` is defined, and uses the API currency (falls back to EGP).
- Open/Closed badge is shown only when `isOpen` is defined.
- `PlaceImage` has `key={place.imageUrl ?? 'none'}` so its "failed to load" state resets when the URL changes.

## What to expect now

| Field | Result |
| --- | --- |
| Image, name | Shown when the destination has an image saved. The seed data includes image URLs. |
| Price | Hidden for now. `CatalogSeedModule.cs` never creates ticket prices, so the backend sends `null`. |
| Rating | Hidden. Not in the favorites response, and seeded destinations have no reviews. |
| City / location | Hidden. Not in the favorites response. |
| Open / closed | Hidden. Not in the favorites response, and no opening hours are seeded. |

## How to verify

1. Restart the backend so the startup seeder can update existing seed destinations.
2. Reload the Favorites page and inspect the `/favorites` response.
3. The old Giza cover URL, `https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e`, returns HTTP 404. The seed now uses `https://images.unsplash.com/photo-1568322445389-f64ac2515020` as its cover; it returns HTTP 200.
4. The seeder fills missing seed images and corrects the cover when the gallery still exactly matches the seed image set. It preserves custom galleries.

## Not done yet

- **Prices:** add ticket prices to the seed data (or through the admin API) so `price` is no longer null.
- **Rating, city, open status:** add them to `FavoriteResponse.From(...)` in the backend, then map them in `getFavorites()`.
- **`DestinationDetailsPage.tsx`:** it reads `coverImageUrl` and `averageRating` from `GET /Destinations/{id}`, which does not return them, so it always shows the fallback image and a rating of 0. It needs a similar fix.

## Notes

- `npm run build` and the focused backend database-seeder integration test pass.
- Making `rating`, `priceFrom` and `isOpen` optional could surface type errors if other files use `FavoritePlace` and assume they are always set.
