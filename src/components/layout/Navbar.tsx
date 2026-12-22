import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { useAuth } from '@/features/auth/context'
import { useProfile } from '@/features/profile/hooks/useProfile'
import { getInitials } from '@/features/profile/utils'
import { cn } from '@/lib/cn'
import { paths } from '@/routes/paths'
import { Dropdown } from './Dropdown'
import { LanguageButton } from './LanguageButton'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'
import { expertsMenu, mainNav } from './navigation'

const linkBase = 'whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors hover:bg-sand hover:text-brand'
const linkState = (isActive: boolean) => (isActive ? 'bg-brand/10 font-semibold text-brand' : 'text-muted')
const linkClass = ({ isActive }: { isActive: boolean }) => cn(linkBase, linkState(isActive))
const menuItemClass = 'flex w-full items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-muted hover:bg-sand hover:text-brand'
const iconButtonClass = 'relative flex size-9 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-brand'

export function Navbar() {
  const { t } = useTranslation()
  const { pathname, key } = useLocation()
  const { isAuthenticated, isAdmin, signOut } = useAuth()
  const [menuOpenedAt, setMenuOpenedAt] = useState<string | null>(null)
  const isMenuOpen = menuOpenedAt === key
  // Same query as the Profile page, so a name or photo change shows here too.
  // /profile is tourist-only on the backend, so an admin account would only get a 403 here on every page.
  const { data: profile } = useProfile(isAuthenticated && !isAdmin)

  const expertLinks = expertsMenu.map((item) => (
    <Link key={item.to} to={item.to} className={menuItemClass}>
      <Icon name={item.icon} className="text-[18px]! text-brand" />
      {t(item.key)}
    </Link>
  ))

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface-container-lowest/95 shadow-sm backdrop-blur transition-colors duration-200">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to={paths.destinations} className="flex shrink-0 items-center gap-2.5">
          <Logo />
          <span className="relative inline-flex items-center">
            <span className="font-serif text-xl font-semibold tracking-[0.04em] text-brand">Voyara</span>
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
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {mainNav.map((item) =>
            item.to === paths.guides ? (
              <Dropdown key={item.to} className={cn(linkBase, linkState(pathname.startsWith(paths.guides)))} trigger={t(item.key)}>
                <Link to={paths.guides} className={menuItemClass}>
                  <Icon name="badge" className="text-[18px]! text-brand" />
                  {t('nav.findGuide')}
                </Link>
                {expertLinks}
              </Dropdown>
            ) : (
              <NavLink key={item.to} to={item.to} className={linkClass}>{t(item.key)}</NavLink>
            ),
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:block"><LanguageButton /></div>
          <ThemeToggle />
          <Link to={paths.notifications} aria-label={t('nav.notifications')} className={iconButtonClass}>
            <Icon name="notifications" className="text-[20px]!" />
            <span className="absolute end-2 top-2 size-2 rounded-full bg-gold ring-2 ring-surface-container-lowest" />
          </Link>
          <div className="border-s border-border ps-2">
            {isAuthenticated ? (
              <Dropdown
                align="end"
                label={t('nav.userMenu')}
                className="text-muted"
                trigger={
                  profile?.avatarUrl ? (
                    <img src={profile.avatarUrl} alt="" className="size-8 rounded-full object-cover" />
                  ) : (
                    <span className="flex size-8 items-center justify-center rounded-full bg-brand text-xs font-bold text-white dark:bg-[#0e7476]">
                      {profile ? getInitials(profile.fullName) : <Icon name="person" className="text-[18px]!" />}
                    </span>
                  )
                }
              >
                {isAdmin ? (
                  <Link to={paths.adminDashboard} className={menuItemClass}>
                    <Icon name="admin_panel_settings" className="text-[18px]! text-brand" />
                    {t('admin.dashboard')}
                  </Link>
                ) : (
                  <Link to={paths.profile} className={menuItemClass}>
                    <Icon name="account_circle" className="text-[18px]! text-brand" />
                    {t('nav.profile')}
                  </Link>
                )}
                <button type="button" onClick={signOut} className={menuItemClass}>
                  <Icon name="logout" className="text-[18px]! text-brand" />
                  {t('nav.logout')}
                </button>
              </Dropdown>
            ) : (
              <Link to={paths.signIn} className="whitespace-nowrap text-sm font-semibold text-brand">{t('nav.login')}</Link>
            )}
          </div>
          <button type="button" aria-label={t('nav.menu')} aria-expanded={isMenuOpen} onClick={() => setMenuOpenedAt(isMenuOpen ? null : key)} className={cn(iconButtonClass, 'xl:hidden')}>
            <Icon name="menu" />
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <nav className="flex flex-col gap-1 border-t border-border bg-surface-container-lowest p-3 xl:hidden">
          {mainNav.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>{t(item.key)}</NavLink>
          ))}
          <div className="ps-3">{expertLinks}</div>
          <div className="border-t border-border pt-3 sm:hidden"><LanguageButton /></div>
        </nav>
      )}
    </header>
  )
}
