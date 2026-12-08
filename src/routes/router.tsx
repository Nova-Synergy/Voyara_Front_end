import { createBrowserRouter } from 'react-router'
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
      // Public pages, e.g. { path: paths.signIn, element: <SignInPage /> }
      {
        element: <ProtectedRoute />,
        children: [
          // Pages that require login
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
