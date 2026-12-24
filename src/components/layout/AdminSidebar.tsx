import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { useCurrentAdmin } from '@/features/admin/hooks/useUsers'
import { useAuth } from '@/features/auth/context'
import { MOCK_ADMIN_ACCOUNT } from '@/features/auth/mockAdmin'
import { USE_MOCKS } from '@/lib/mock'
import { cn } from '@/lib/cn'
import { paths } from '@/routes/paths'
import { Logo } from './Logo'
import { adminNav } from './navigation'

export function AdminSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const { signOut } = useAuth()
  // The signed-in account (GET /users/me). The hard-coded demo profile is only for the sample-data mode.
  const me = useCurrentAdmin()
  const displayName = USE_MOCKS ? MOCK_ADMIN_ACCOUNT.displayName : (me.data?.fullName ?? me.data?.email ?? '')
  const initials = USE_MOCKS
    ? MOCK_ADMIN_ACCOUNT.initials
    : displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'A'

  return (
    <aside
      id="admin-sidebar"
      className={cn(
        'fixed inset-y-0 start-0 z-50 h-full w-72 flex-col justify-between border-r border-white/10 bg-[#0e696b] font-sans text-white shadow-[2px_0_16px_rgba(30,36,43,0.08)] transition-colors duration-200 dark:border-border dark:bg-[#0b2e30] lg:flex',
        isOpen ? 'flex' : 'hidden',
      )}
    >
      <div className="flex flex-1 flex-col overflow-y-auto">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
          <Link to={paths.adminDashboard} className="group flex items-center gap-3 focus:outline-none" onClick={onClose}>
            <Logo framed className="size-9 shrink-0 transition-transform duration-200 group-hover:scale-105" />
            <div className="flex flex-col">
              <span className="relative inline-flex w-fit items-center">
                <span className="font-serif text-xl font-semibold tracking-[0.04em] text-white">Voyara</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 28 10"
                  fill="none"
                  className="pointer-events-none absolute -top-2 left-1/2 h-2.5 w-7 -translate-x-1/2 text-gold"
                >
                  <path d="M14 8V4m0 0C11.8 1.3 8.7 1.3 6 3.4c2.4 2.6 5.2 2.9 8 1m0-1c2.2-2.7 5.3-2.7 8-.6-2.4 2.6-5.2 2.9-8 1" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="14" cy="3" r="1" fill="currentColor" />
                </svg>
              </span>
              <span className="mt-1 text-[10px] font-semibold uppercase leading-none tracking-widest text-[#e5b95c]">Admin Console</span>
            </div>
          </Link>
          <button
            type="button"
            aria-label={t('admin.closeNavigation')}
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <Icon name="close" className="text-[20px]!" />
          </button>
        </div>

        <nav aria-label={t('admin.navigation')} className="flex flex-col gap-6 px-3 py-5">
          {adminNav.map((group, index) => (
            <div key={group.key} className={cn('flex flex-col gap-1', index > 0 && 'border-t border-white/10 pt-4')}>
              <span className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-white/55">{t(group.key)}</span>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === paths.adminDashboard}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150',
                      isActive ? 'font-semibold shadow-sm bg-[#c9932e] text-[#1e242b] dark:bg-slate-600 dark:text-white dark:shadow-sm' : 'font-medium text-white/85 hover:text-white hover:bg-white/10 dark:hover:bg-slate-700/40',
                    )
                  }
                >
                  <Icon name={item.icon} className="text-[20px]!" />
                  <span>{t(item.key)}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </div>

      <div className="shrink-0 border-t border-white/10 bg-black/15 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#c9932e] text-xs font-bold text-[#1e242b] ring-2 ring-white/20">{initials}</div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold leading-tight text-white">{displayName}</span>
              <span className="truncate text-xs leading-tight text-white/75">Lead Admin</span>
            </div>
          </div>
          <Link
            to={paths.signIn}
            aria-label="Sign out"
            onClick={() => signOut()}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Icon name="logout" className="text-[18px]!" />
          </Link>
        </div>
      </div>
    </aside>
  )
}

