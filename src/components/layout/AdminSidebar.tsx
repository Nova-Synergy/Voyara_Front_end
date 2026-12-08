import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { APP_NAME } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { paths } from '@/routes/paths'
import { Logo } from './Logo'
import { adminNav } from './navigation'

export function AdminSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  return (
    <aside className={cn('fixed inset-y-0 start-0 z-50 w-72 flex-col overflow-y-auto bg-brand text-white lg:flex', isOpen ? 'flex' : 'hidden')}>
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5">
        <Logo />
        <div>
          <p className="text-lg font-extrabold leading-none tracking-widest">{APP_NAME}</p>
          <p className="mt-1 text-[10px] font-semibold uppercase text-gold-light">{t('admin.console')}</p>
        </div>
        <button type="button" aria-label={t('nav.menu')} onClick={onClose} className="ms-auto lg:hidden"><Icon name="close" /></button>
      </div>
      <nav className="flex flex-col gap-6 px-3 py-5">
        {adminNav.map((group) => (
          <div key={group.key} className="flex flex-col gap-1">
            <span className="px-3 text-[11px] font-bold uppercase text-white/55">{t(group.key)}</span>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === paths.adminDashboard}
                onClick={onClose}
                className={({ isActive }) =>
                  cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium', isActive ? 'bg-gold text-ink' : 'text-white/85 hover:bg-white/10')
                }
              >
                <Icon name={item.icon} className="text-[20px]!" />
                {t(item.key)}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  )
}
