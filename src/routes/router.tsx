import { createBrowserRouter, Navigate, Outlet } from 'react-router'
import { AiVoyaraWidget } from '@/features/ai/components/AiVoyaraWidget'
import { AssistantPage } from '@/features/ai/pages/AssistantPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { OnboardingPage } from '@/features/auth/pages/OnboardingPage'
import { SignInPage } from '@/features/auth/pages/SignInPage'
import { SignUpPage } from '@/features/auth/pages/SignUpPage'
import { FavoritesPage } from '@/features/favorites/pages/FavoritesPage'
import { DestinationsPage } from '@/features/destinations/pages/DestinationsPage'
import { AroundMePage } from '@/features/around-me/pages/AroundMePage'
import { GuideChatPage } from '@/features/guides/pages/GuideChatPage'
import { GuideDashboardPage } from '@/features/guides/pages/GuideDashboardPage'
import { GuideRequestPage } from '@/features/guides/pages/GuideRequestPage'
import { CulturePage } from '@/features/culture/pages/CulturePage'
import { MyJourneyPage } from '@/features/journey/pages/MyJourneyPage'
import { TripHubPage } from '@/features/journey/pages/TripHubPage'
import { DiningStaysPage } from '@/features/places/pages/DiningStaysPage'
import { NotificationsPage } from '@/features/notifications/pages/NotificationsPage'
import { ProfilePage } from '@/features/profile/pages/ProfilePage'
import { WriteReviewPage } from '@/features/reviews/pages/WriteReviewPage'
import { DestinationDetailsPage } from '@/features/destinations/pages/DestinationDetailsPage'
import { ReportPage } from '@/features/reports/pages/ReportPage'
import { HelpSafetyPage } from '@/features/help/pages/HelpSafetyPage'
import { FairPricePage } from '@/features/ai/pages/FairPricePage'
import { AiVoyaraReviewPage } from '@/features/ai/pages/AiVoyaraReviewPage'
import { SuggestPlacePage } from '@/features/places/pages/SuggestPlacePage'
import { ContactPage } from '@/features/legal/pages/ContactPage'
import { PrivacyPage } from '@/features/legal/pages/PrivacyPage'
import { TermsPage } from '@/features/legal/pages/TermsPage'
import { AdminLayout } from '@/layouts/AdminLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { NotFoundPage } from './NotFoundPage'
import { paths } from './paths'
import { AdminRoute } from './AdminRoute'
import { ProtectedRoute } from './ProtectedRoute'
import { adminRoutes } from './adminRoutes'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <><Outlet /><AiVoyaraWidget /></>,
    children: [
      { path: paths.aiWidgetReview, element: <AiVoyaraReviewPage /> },
      {
        element: <MainLayout />,
        children: [
          { path: paths.home, element: <Navigate to={paths.destinations} replace /> },
          // Public pages
          { path: paths.signIn, element: <SignInPage /> },
          { path: paths.signUp, element: <SignUpPage /> },
          { path: paths.forgotPassword, element: <ForgotPasswordPage /> },
          { path: paths.destinations, element: <DestinationsPage /> },
          { path: paths.destinationDetails, element: <DestinationDetailsPage /> },
          { path: paths.aroundMe, element: <AroundMePage /> },
          // Guides: browsing and a guide's profile are public, requesting and chatting need login
          { path: paths.guides, element: <GuideDashboardPage /> },
          { path: paths.guideDetails, element: <GuideRequestPage /> },
          { path: paths.culture, element: <CulturePage /> },
          { path: paths.diningStays, element: <DiningStaysPage /> },
          { path: paths.help, element: <HelpSafetyPage /> },
          { path: paths.terms, element: <TermsPage /> },
          { path: paths.privacy, element: <PrivacyPage /> },
          { path: paths.contact, element: <ContactPage /> },
          {
            element: <ProtectedRoute />,
            children: [
              // Pages that require login
              { path: paths.onboarding, element: <OnboardingPage /> },
              { path: paths.assistant, element: <AssistantPage /> },
              { path: paths.notifications, element: <NotificationsPage /> },
              { path: paths.profile, element: <ProfilePage /> },
              { path: paths.favorites, element: <FavoritesPage /> },
              { path: paths.journey, element: <MyJourneyPage /> },
              { path: paths.tripHub, element: <TripHubPage /> },
              { path: paths.guideChat, element: <GuideChatPage /> },
              { path: paths.writeReview, element: <WriteReviewPage /> },
              { path: paths.report, element: <ReportPage /> },
              { path: paths.suggestPlace, element: <SuggestPlacePage /> },
              { path: paths.fairPrice, element: <FairPricePage /> },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      {
        element: <AdminRoute />,
        children: [{ element: <AdminLayout />, children: adminRoutes }],
      },
    ],
  },
])
