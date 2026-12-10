import { DashboardPage } from '@/features/admin/pages/DashboardPage'
import { DestinationFormPage } from '@/features/admin/pages/DestinationFormPage'
import { DestinationsPage } from '@/features/admin/pages/DestinationsPage'
import { SettingsPage } from '@/features/admin/pages/SettingsPage'
import { TaxonomyPage } from '@/features/admin/pages/TaxonomyPage'
import { UsersPage } from '@/features/admin/pages/UsersPage'
import { paths } from './paths'

/** Spread these inside the AdminLayout children in src/routes/router.tsx. */
export const adminRoutes = [
  { path: paths.adminDashboard, element: <DashboardPage /> },
  { path: paths.adminUsers, element: <UsersPage /> },
  { path: paths.adminTaxonomy, element: <TaxonomyPage /> },
  { path: paths.adminDestinations, element: <DestinationsPage /> },
  { path: '/admin/destinations/new', element: <DestinationFormPage /> },
  { path: paths.adminDestinationForm, element: <DestinationFormPage /> },
  { path: paths.adminSettings, element: <SettingsPage /> },
]
