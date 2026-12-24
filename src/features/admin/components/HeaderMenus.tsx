import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { useAuth } from '@/features/auth/context'
import { cn } from '@/lib/cn'
import { formatRelative } from '@/lib/date'
import { paths } from '@/routes/paths'
import { USE_MOCKS } from '@/lib/mock'
import { dashboardApi, REPORT_STATUS_NAMES, REVIEW_STATUS_NAMES, statusCount, SUGGESTION_STATUS_NAMES } from '../api/dashboard'
import { initialAdminNotifications } from '../mock/adminMockData'
import { useCurrentAdmin } from '../hooks/useUsers'
import type { AdminNotification } from '../types'

interface PopoverProps {
  label: string
  wrapperClassName?: string
  triggerClassName: string
  panelClassName: string
  trigger: ReactNode
  children: (close: () => void) => ReactNode
}

/** Click to open. Closes on outside click, Escape or page change. */
function HeaderPopover({ label, wrapperClassName, triggerClassName, panelClassName, trigger, children }: PopoverProps) {
  const { key } = useLocation()
  // Remember the page the menu was opened on, so navigating closes it
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const isOpen = openedAt === key
  const ref = useRef<HTMLDivElement>(null)
  const close = () => setOpenedAt(null)

  useEffect(() => {
    if (!isOpen) return
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpenedAt(null)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenedAt(null)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [isOpen])

  return (
    <div ref={ref} className={cn('relative', wrapperClassName)}>
      <button type="button" aria-label={label} aria-haspopup="true" aria-expanded={isOpen} onClick={() => setOpenedAt(isOpen ? null : key)} className={triggerClassName}>
        {trigger}
      </button>
      {isOpen && <div className={cn('z-50 rounded-xl border border-border bg-surface-container-lowest shadow-lg', panelClassName)}>{children(close)}</div>}
    </div>
  )
}

const toneStyles: Record<AdminNotification['tone'], string> = {
  coral: 'bg-[#fde7e1] text-[#a03818] dark:bg-primary-fixed dark:text-on-primary-fixed',
  gold: 'bg-[#fff0cc] text-[#8c4a00] dark:bg-tertiary-fixed dark:text-on-tertiary-fixed',
  teal: 'bg-[#d8f1f1] text-[#0e696b] dark:bg-secondary-container dark:text-on-secondary-container',
}

/** With a real API there is no admin notification feed, so the bell lists the moderation queues that have work. */
function useAdminNotifications(): AdminNotification[] {
  const stats = useQuery({ queryKey: ['admin', 'dashboard'], queryFn: dashboardApi.get, enabled: !USE_MOCKS }).data
  if (USE_MOCKS) return initialAdminNotifications
  if (!stats) return []
  const queues = [
    { id: 'reviews', count: statusCount(stats.community.reviewsByStatus, REVIEW_STATUS_NAMES, 'Pending'), title: 'Reviews waiting for moderation', icon: 'rate_review', tone: 'gold' as const, to: paths.adminReviews },
    { id: 'places', count: statusCount(stats.community.suggestionsByStatus, SUGGESTION_STATUS_NAMES, 'Pending'), title: 'Place suggestions waiting', icon: 'add_location_alt', tone: 'teal' as const, to: paths.adminPlaceRequests },
    { id: 'reports', count: statusCount(stats.reports.byStatus, REPORT_STATUS_NAMES, 'Reported'), title: 'New reports', icon: 'flag', tone: 'coral' as const, to: paths.adminReports },
  ]
  return queues
    .filter((queue) => queue.count > 0)
    .map(({ count, ...queue }) => ({ ...queue, id: `${queue.id}-${count}`, detail: `${count} pending`, minutesAgo: 0 }))
}

export function AdminNotificationsMenu() {
  const { t, i18n } = useTranslation()
  const [now] = useState(() => Date.now())
  const [readIds, setReadIds] = useState<string[]>([])
  const notifications = useAdminNotifications()
  const unread = notifications.filter((item) => !readIds.includes(item.id)).length

  return (
    <HeaderPopover
      label={t('admin.notifications.title')}
      triggerClassName="relative flex size-9 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-container-low hover:text-primary"
      panelClassName="fixed inset-x-4 top-full mt-2 sm:absolute sm:inset-x-auto sm:end-0 sm:w-96"
      trigger={
        <>
          <Icon name="notifications" className="text-[20px]!" />
          {unread > 0 && <span aria-label={t('admin.notifications.unreadCount', { count: unread })} className="absolute end-2 top-2 size-2 rounded-full bg-primary-container ring-2 ring-surface-container-lowest" />}
        </>
      }
    >
      {(close) => (
        <>
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <p className="text-sm font-bold text-ink">
              {t('admin.notifications.title')}
              {unread > 0 && <span className="ms-2 rounded-full bg-primary-fixed px-2 py-0.5 text-[11px] font-bold text-primary">{unread}</span>}
            </p>
            <button
              type="button"
              disabled={unread === 0}
              onClick={() => setReadIds(notifications.map((item) => item.id))}
              className="cursor-pointer text-xs font-semibold text-brand hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t('admin.notifications.markAllRead')}
            </button>
          </div>
          <ul className="max-h-96 divide-y divide-border overflow-y-auto">
            {notifications.map((item) => {
              const isRead = readIds.includes(item.id)
              return (
                <li key={item.id}>
                  <Link
                    to={item.to}
                    onClick={() => {
                      setReadIds((ids) => (ids.includes(item.id) ? ids : [...ids, item.id]))
                      close()
                    }}
                    className={cn('flex gap-3 px-4 py-3 transition-colors hover:bg-surface-container-low', !isRead && 'bg-surface-container-low/60')}
                  >
                    <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', toneStyles[item.tone])}>
                      <Icon name={item.icon} className="text-[18px]!" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <b className="truncate text-[13px] text-ink">{item.title}</b>
                        {!isRead && <span aria-label={t('admin.notifications.unread')} className="size-1.5 shrink-0 rounded-full bg-primary-container" />}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">{item.detail}</span>
                      {USE_MOCKS && <time dateTime={new Date(now - item.minutesAgo * 60_000).toISOString()} className="mt-1 block text-[11px] text-outline">
                        {formatRelative(new Date(now - item.minutesAgo * 60_000).toISOString(), i18n.language, now)}
                      </time>}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </HeaderPopover>
  )
}

const itemClass = 'flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-start text-[13px] font-medium text-ink/85 transition-colors hover:bg-surface-container-low hover:text-primary'

export function AdminAccountMenu() {
  const { t } = useTranslation()
  const { signOut } = useAuth()
  const navigate = useNavigate()
  // Identity comes from the signed-in account (GET /users/me), not from a hard-coded demo profile
  const me = useCurrentAdmin()
  const displayName = me.data?.fullName ?? me.data?.email ?? ''
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'A'

  return (
    <HeaderPopover
      label={t('admin.account.menu')}
      wrapperClassName="border-s border-border ps-2"
      triggerClassName="flex cursor-pointer items-center gap-2.5 rounded-full transition-colors hover:opacity-80"
      panelClassName="absolute end-0 top-full mt-2 w-64"
      trigger={
        <>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold leading-none text-white dark:bg-[#0e7476]">{initials}</span>
          <span className="hidden flex-col text-start md:flex">
            <span className="text-xs font-semibold leading-tight text-ink">{displayName}</span>
            <span className="text-[11px] leading-tight text-muted">{t('adminAccount.role')}</span>
          </span>
        </>
      }
    >
      {(close) => (
        <div role="menu">
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white dark:bg-[#0e7476]">{initials}</span>
            <span className="min-w-0">
              <b className="block truncate text-sm text-ink">{displayName}</b>
              <small className="block truncate text-xs text-muted">{me.data?.email ?? t('adminAccount.role')}</small>
            </span>
          </div>
          <div className="py-1.5">
            {/* /profile is tourist-only on the server, so admins get the settings page instead */}
            <Link role="menuitem" to={paths.adminSettings} onClick={close} className={itemClass}>
              <Icon name="settings" className="text-[18px]! text-brand" />
              {t('admin.settings')}
            </Link>
          </div>
          <div className="border-t border-border py-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                close()
                signOut()
                void navigate(paths.signIn)
              }}
              className={cn(itemClass, 'text-danger hover:text-danger')}
            >
              <Icon name="logout" className="text-[18px]!" />
              {t('admin.account.signOut')}
            </button>
          </div>
        </div>
      )}
    </HeaderPopover>
  )
}
