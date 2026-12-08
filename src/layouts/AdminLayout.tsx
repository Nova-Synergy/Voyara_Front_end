import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet } from 'react-router'
import { AdminSidebar } from '@/components/layout/AdminSidebar'
import { LanguageButton } from '@/components/layout/LanguageButton'
import { Icon } from '@/components/ui/Icon'
import { paths } from '@/routes/paths'

export function AdminLayout() {
  const { t } = useTranslation()
  const [isOpen, setOpen] = useState(false)
  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar isOpen={isOpen} onClose={() => setOpen(false)} />
      <div className="flex min-h-screen flex-col lg:ps-72">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-white px-4">
          <button type="button" aria-label={t('nav.menu')} onClick={() => setOpen(true)} className="lg:hidden"><Icon name="menu" /></button>
          <span className="text-sm font-semibold">{t('admin.console')}</span>
          <div className="ms-auto flex items-center gap-3">
            <Link to={paths.home} className="text-xs font-semibold text-brand">{t('admin.backToSite')}</Link>
            <LanguageButton />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
