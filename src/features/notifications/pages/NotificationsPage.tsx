import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { cn } from '@/lib/cn'
import { USE_MOCKS } from '@/lib/mock'
import { NotificationItem } from '../components/NotificationItem'
import { useNotifications } from '../hooks/useNotifications'
import type { AppNotification } from '../types'

const filters = {
  all: () => true,
  unread: (item: AppNotification) => !item.isRead,
  transit: (item: AppNotification) => item.type === 'transit',
}
type Filter = keyof typeof filters

export function NotificationsPage() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<Filter>('all')
  const { query, readAll, read, dismiss, isBusy } = useNotifications()
  const items = query.data ?? []
  const visible = items.filter(filters[filter])

  return (
    <div className="mx-auto max-w-[776px] space-y-5">
      <PageBackground />
      <header className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-border/50 bg-surface-container-lowest p-6 shadow-sm">
        <div>
          <p className="text-[11px] font-bold uppercase text-outline">{t('acc.notifications.kicker')}</p>
          <h1 className="text-3xl font-bold">{t('acc.notifications.title')}</h1>
          <p className="text-sm text-on-surface-variant">{t('acc.notifications.subtitle')}</p>
        </div>
        <button type="button" disabled={readAll.isPending || !items.some(filters.unread)} onClick={() => readAll.mutate()}
          className="flex items-center gap-2 rounded-lg bg-surface-container px-4 py-2.5 text-xs font-semibold disabled:opacity-50">
          <Icon name="done_all" className="text-[16px]! text-primary" />{t('acc.notifications.markAll')}
        </button>
      </header>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(filters) as Filter[]).map((key) => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}
            className={cn('flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold', filter === key ? 'bg-brand text-white dark:bg-[#0e7476]' : 'bg-surface-container-lowest text-on-surface')}>
            {t(`acc.notifications.filters.${key}`)}
            <span className={cn('rounded-full px-1.5', filter === key ? 'bg-white/20' : 'bg-surface-container')}>{items.filter(filters[key]).length}</span>
          </button>
        ))}
      </div>
      {(readAll.isError || read.isError || dismiss.isError) && <p role="alert" className="text-sm text-danger">{t('common.error')}</p>}
      {query.isPending ? <LoadingState /> : query.isError ? <ErrorState onRetry={() => void query.refetch()} /> : visible.length === 0 ? <EmptyState /> : (
        <ul className="space-y-2">
          {visible.map((item) => (
            <NotificationItem
              key={item.id}
              item={item}
              isBusy={isBusy(item.id)}
              onRead={() => read.mutate(item.id)}
              onDismiss={USE_MOCKS ? () => dismiss.mutate(item.id) : undefined}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
