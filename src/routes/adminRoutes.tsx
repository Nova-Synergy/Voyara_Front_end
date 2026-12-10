import { DashboardPage } from '@/features/admin/pages/DashboardPage'
import { DestinationFormPage } from '@/features/admin/pages/DestinationFormPage'
import { DestinationsPage } from '@/features/admin/pages/DestinationsPage'
import { ReviewModerationPage } from '@/features/admin/pages/ReviewModerationPage'
import { PlaceRequestsPage } from '@/features/admin/pages/PlaceRequestsPage'
import { ReportsQueuePage } from '@/features/admin/pages/ReportsQueuePage'
import { TransportationPage } from '@/features/admin/pages/TransportationPage'
import { AiManagementPage } from '@/features/admin/pages/AiManagementPage'
import { CultureRulesPage } from '@/features/admin/pages/CultureRulesPage'
import { TourGuidesPage } from '@/features/admin/pages/TourGuidesPage'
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
  { path: paths.adminReviews, element: <ReviewModerationPage /> },
  { path: paths.adminPlaceRequests, element: <PlaceRequestsPage /> },
  { path: paths.adminReports, element: <ReportsQueuePage /> },
  { path: paths.adminSettings, element: <SettingsPage /> },
  { path: paths.adminTourGuides, element: <TourGuidesPage /> },
  { path: paths.adminTransportation, element: <TransportationPage /> },
  { path: paths.adminCultureRules, element: <CultureRulesPage /> },
  { path: paths.adminAi, element: <AiManagementPage /> },
]
