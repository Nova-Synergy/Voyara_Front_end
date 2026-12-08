import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { formatRelative } from '@/lib/date'
import type { AppNotification, NotificationType } from '../types'

const styles: Record<NotificationType, { icon: string; accent: string; edge: string }> = {
  booking: { icon: 'confirmation_number', accent: 'text-tertiary', edge: 'border-s-tertiary' },
  hours: { icon: 'schedule', accent: 'text-brand', edge: 'border-s-brand' },
  transit: { icon: 'train', accent: 'text-on-surface-variant', edge: 'border-s-outline' },
  tip: { icon: 'bookmark', accent: 'text-on-surface-variant', edge: 'border-s-outline' },
  advisory: { icon: 'local_police', accent: 'text-on-surface-variant', edge: 'border-s-outline' },
}

interface Props {
  item: AppNotification
  onRead: () => void
  onDismiss: () => void
}

export function NotificationItem({ item, onRead, onDismiss }: Props) {
  const { t, i18n } = useTranslation()
  const style = styles[item.type]
  return (
    <li className={cn('flex gap-4 rounded-xl border-s-4 bg-white p-4 shadow-sm', item.isRead ? 'border-s-transparent' : style.edge)}>
      <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-container', style.accent)}><Icon name={style.icon} /></span>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={cn('flex items-center gap-1.5 text-[11px] font-bold uppercase', style.accent)}>
            {t(`acc.notifications.types.${item.type}`)}
            {!item.isRead && <span aria-label={t('acc.notifications.unread')} className="size-1.5 rounded-full bg-current" />}
          </p>
          <time dateTime={item.createdAt} className="text-xs text-outline">{formatRelative(item.createdAt, i18n.language)}</time>
        </div>
        <p dir="auto" className="text-sm text-on-surface">{item.message}</p>
        <div className="flex flex-wrap items-center gap-4 text-xs">
          {item.action && (
            <Link to={item.action.to} onClick={onRead} className="flex items-center gap-1 font-semibold text-primary">
              {item.action.label}<Icon name="arrow_forward" className="text-[14px]! rtl:-scale-x-100" />
            </Link>
          )}
          {item.tag && <bdi className="rounded bg-surface-container px-2 py-0.5 text-on-surface-variant">{item.tag}</bdi>}
          {!item.isRead && <button type="button" onClick={onRead} className="text-brand">{t('acc.notifications.markRead')}</button>}
          <button type="button" onClick={onDismiss} className="text-outline hover:text-danger">{t('acc.notifications.dismiss')}</button>
        </div>
      </div>
    </li>
  )
}
