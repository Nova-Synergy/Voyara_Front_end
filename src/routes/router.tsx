import { createBrowserRouter } from 'react-router'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { OnboardingPage } from '@/features/auth/pages/OnboardingPage'
import { SignInPage } from '@/features/auth/pages/SignInPage'
import { SignUpPage } from '@/features/auth/pages/SignUpPage'
import { FavoritesPage } from '@/features/favorites/pages/FavoritesPage'
import { NotificationsPage } from '@/features/notifications/pages/NotificationsPage'
import { ProfilePage } from '@/features/profile/pages/ProfilePage'
import { WriteReviewPage } from '@/features/reviews/pages/WriteReviewPage'
import { AdminLayout } from '@/layouts/AdminLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { HomePage } from './HomePage'
import { NotFoundPage } from './NotFoundPage'
import { paths } from './paths'
import { ProtectedRoute } from './ProtectedRoute'

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: paths.home, element: <HomePage /> },
      // Public pages
      { path: paths.signIn, element: <SignInPage /> },
      { path: paths.signUp, element: <SignUpPage /> },
      { path: paths.forgotPassword, element: <ForgotPasswordPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          // Pages that require login
          { path: paths.onboarding, element: <OnboardingPage /> },
          { path: paths.notifications, element: <NotificationsPage /> },
          { path: paths.profile, element: <ProfilePage /> },
          { path: paths.favorites, element: <FavoritesPage /> },
          { path: paths.writeReview, element: <WriteReviewPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    // TODO: also check the admin role once the token format is known
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          // Admin pages, e.g. { path: paths.adminReports, element: <ReportsQueuePage /> }
        ],
      },
    ],
  },
])
