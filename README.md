# Voyara Client

React + TypeScript + Tailwind CSS frontend for the Voyara .NET backend.

## Getting Started

**Node.js 22.22 or later is required.** Verify your installed version using `node -v`.

```bash
npm install
cp .env.example .env
npm run dev
```

For Windows CMD, use:

```cmd
copy .env.example .env
```

The application will be available at:

`http://localhost:5173`

Update `BACKEND_URL` in your `.env` file to match your backend URL, then restart the development server using `npm run dev`.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Run type checking and generate the production build |
| `npm run lint` | Run code quality checks |
| `npm run api:types` | Generate TypeScript types from Swagger (the backend must be running; update the port in `package.json` if necessary) |

## Project Structure

```text
src/
  api/          Axios configuration and error handling
  app/          Application providers
  components/   Shared components (ui, feedback, and layout)
  features/     Feature-specific modules: api, components, hooks, pages
  i18n/         Translations (en, ar)
  layouts/      Shared application layouts
  lib/          Shared utilities and configurations
  hooks/        Shared React hooks
  types/        Shared TypeScript types
  routes/       Routing and public pages
  styles/       Tailwind configuration and design colors
```

## Team Guidelines

- Keep each feature inside its own folder. Only shared components should be placed in `components`.
- All API requests must go through the API client in `src/api/client.ts` and use React Query.
- Every user-facing text string must be added to both `en.json` and `ar.json`.
- Use logical CSS properties such as `ms-`, `me-`, `ps-`, `pe-`, and `text-start` instead of `left` and `right` to ensure proper RTL support.
- Use colors defined in `@theme` (such as `bg-primary` and `bg-brand`). Avoid hardcoding color values directly in pages.
- Every data-driven screen must handle the following states:
  - Loading
  - Error
  - Empty
- Each task must be developed in a separate branch following the naming convention `feature/<name>`, then submitted through a Pull Request (PR).

## Adding a New Page

1. Create the API function inside `features/<name>/api`.
2. Create a React Query hook using `useQuery` or `useMutation` inside `features/<name>/hooks`.
3. Create the page inside `features/<name>/pages`.
4. Register the new route in `src/routes/router.tsx`. Wrap it inside `ProtectedRoute` if authentication is required.

## Backend Integration

- The Axios client defaults to `/api/v1`; the Vite development proxy forwards `/api` to `BACKEND_URL`.
- Login reads the backend's `accessToken`. Registration returns a user record and then directs the user to sign in.
- Mock mode is enabled by default. Set `VITE_USE_MOCKS=false` to use the configured backend; mock-only success does not verify a live endpoint.
- Several feature endpoints and DTOs still need backend reconciliation. See [PAGES.md](./PAGES.md#backend-integration-status) for the inspected route contracts and known limitations.
- See [API_INTEGRATION.md](./API_INTEGRATION.md) for the supplied Swagger contract mapping, configuration, and remaining page-level work.
- **Product branding:** Verify the product name in `src/lib/brand.ts` and `index.html`. The current design still uses the name `VOYARA`.

## Design Guidelines

- The Stitch design code for each screen is available inside the `design/` directory for reference only. The overall page breakdown is documented in `PAGES.md`.
- Colors, fonts, and spacing should match the original Stitch designs. You can reuse the existing CSS classes, but remember to:
  - Change `class` to `className`.
  - Close any unclosed JSX tags.
- To override icon sizes, use `!` in Tailwind classes (e.g., `text-[18px]!`) because the icon font CSS may override Tailwind styles.
- Do not copy the navbar, footer, or sidebar from the Stitch designs. These components are already implemented in the shared layouts.
- In admin pages and other screens, replace any hardcoded hexadecimal colors with the corresponding theme tokens:
  - `#0e696b` → `brand`
  - `#c9932e` → `gold`
  - `#faf6ef` → `sand`

