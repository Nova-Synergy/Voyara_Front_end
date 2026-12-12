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
import { LiveDestinationFormPage } from '@/features/admin/pages/LiveDestinationFormPage'
import { LiveDestinationsPage } from '@/features/admin/pages/LiveDestinationsPage'
import { LiveTaxonomyPage } from '@/features/admin/pages/LiveTaxonomyPage'
import { LiveAiPage } from '@/features/admin/pages/LiveAiPage'
import { USE_MOCKS } from '@/lib/mock'
import { paths } from './paths'

// Sample-data mode keeps the design screens; otherwise these three talk to the admin API
const AiManagement = USE_MOCKS ? AiManagementPage : LiveAiPage
const Taxonomy = USE_MOCKS ? TaxonomyPage : LiveTaxonomyPage
const Destinations = USE_MOCKS ? DestinationsPage : LiveDestinationsPage
const DestinationForm = USE_MOCKS ? DestinationFormPage : LiveDestinationFormPage

/** Spread these inside the AdminLayout children in src/routes/router.tsx. */
export const adminRoutes = [
  { path: paths.adminDashboard, element: <DashboardPage /> },
  { path: paths.adminUsers, element: <UsersPage /> },
  { path: paths.adminTaxonomy, element: <Taxonomy /> },
  { path: paths.adminDestinations, element: <Destinations /> },
  { path: '/admin/destinations/new', element: <DestinationForm /> },
  { path: paths.adminDestinationForm, element: <DestinationForm /> },
  { path: paths.adminReviews, element: <ReviewModerationPage /> },
  { path: paths.adminPlaceRequests, element: <PlaceRequestsPage /> },
  { path: paths.adminReports, element: <ReportsQueuePage /> },
  { path: paths.adminSettings, element: <SettingsPage /> },
  { path: paths.adminTourGuides, element: <TourGuidesPage /> },
  { path: paths.adminTransportation, element: <TransportationPage /> },
  { path: paths.adminCultureRules, element: <CultureRulesPage /> },
  { path: paths.adminAi, element: <AiManagement /> },
]
