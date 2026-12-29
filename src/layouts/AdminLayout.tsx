import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet, useLocation } from 'react-router'
import { AdminSidebar } from '@/components/layout/AdminSidebar'
import { Footer } from '@/components/layout/Footer'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { adminNav } from '@/components/layout/navigation'
import { Icon } from '@/components/ui/Icon'
import { AdminAccountMenu, AdminNotificationsMenu } from '@/features/admin/components/HeaderMenus'
import { paths } from '@/routes/paths'

function useAdminCrumb() {
  const { pathname } = useLocation()
  const { t } = useTranslation()
  if (pathname === paths.adminDashboard) return 'Egypt Infrastructure'
  if (pathname.startsWith('/admin/destinations')) return t('admin.destinations')
  for (const group of adminNav) {
    for (const item of group.items) {
      if (item.to !== paths.adminDashboard && pathname.startsWith(item.to)) return t(item.key)
    }
  }
  return t('admin.console')
}

export function AdminLayout() {
  const { t, i18n } = useTranslation()
  const [isOpen, setOpen] = useState(false)
  const crumb = useAdminCrumb()
  const { pathname } = useLocation()
  const language = i18n.language.toUpperCase()

  return (
    <div className="min-h-screen bg-sand font-sans text-ink antialiased transition-colors duration-200">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-surface-container-lowest focus:px-4 focus:py-2 focus:font-semibold focus:text-ink focus:shadow-lg">{t('admin.skipToContent')}</a>
      <AdminSidebar isOpen={isOpen} onClose={() => setOpen(false)} />
      <div className="flex min-h-screen flex-col lg:ps-72">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-surface-container-lowest/95 px-4 shadow-[0_1px_12px_rgba(15,23,42,0.04)] backdrop-blur-md transition-colors duration-200 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label={t(isOpen ? 'admin.closeNavigation' : 'admin.openNavigation')}
              aria-expanded={isOpen}
              aria-controls="admin-sidebar"
              onClick={() => setOpen((open) => !open)}
              className="flex size-9 shrink-0 items-center justify-center rounded-lg text-ink transition-colors hover:bg-surface-container-low lg:hidden"
            >
              <Icon name="menu" className="text-[22px]!" />
            </button>
            <div className="flex min-w-0 items-center gap-2 truncate text-xs text-muted sm:text-sm">
              <Icon name="admin_panel_settings" className="shrink-0 text-[18px]! text-brand" />
              <Link to={paths.adminDashboard} className="shrink-0 font-medium transition-colors hover:text-brand hover:underline">{t('admin.console')}</Link>
              <span className="text-outline-variant" aria-hidden="true">/</span>
              <Link to={pathname} aria-current="page" className="truncate font-semibold text-ink transition-colors hover:text-brand hover:underline">{crumb}</Link>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <Link to={paths.home} className="hidden items-center gap-1.5 text-xs font-semibold text-brand transition-colors duration-150 hover:text-primary sm:inline-flex">
              <Icon name="open_in_new" className="text-[16px]!" />
              <span>Back to live site</span>
            </Link>
            <div className="hidden h-4 w-px bg-border sm:block" />
            <button
              type="button"
              aria-label="Select Currency and Language"
              onClick={() => void i18n.changeLanguage(i18n.language === 'ar' ? 'en' : 'ar')}
              className="hidden h-8 items-center gap-1.5 rounded-full border border-border bg-sand/80 px-3 text-xs font-semibold text-ink transition-colors hover:bg-sand md:inline-flex"
            >
              <Icon name="language" className="text-[15px]! text-brand" />
              <span>EGP · {language}</span>
            </button>
            <ThemeToggle />
            <AdminNotificationsMenu />
            <AdminAccountMenu />
          </div>
        </header>
        <main id="admin-main" tabIndex={-1} className="mx-auto w-full max-w-[1440px] flex-1 bg-sand px-5 pt-6 pb-10 transition-colors duration-200 sm:px-8 sm:pt-7 sm:pb-12">
          <Outlet />
        </main>
        <Footer brand="Voyara" year={2025} contentClassName="py-10" />
      </div>
    </div>
  )
}
