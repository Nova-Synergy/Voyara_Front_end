import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { GuideAvatar } from '@/features/guides/components/GuideAvatar'
import { RequestStatusBadge } from '@/features/guides/components/StatusBadges'
import { useMyRequests } from '@/features/guides/hooks/useGuides'
import { guideChatPath, guideProfilePath } from '@/features/guides/links'
import { formatDay, formatTime } from '@/lib/date'
import { paths } from '@/routes/paths'

/** The user's guide requests with the next step for each: open the chat, wait, or find another guide */
export function GuideRequestsPanel() {
  const { t, i18n } = useTranslation()
  const query = useMyRequests()
  const linkClass = 'text-label-md font-semibold text-secondary hover:underline'

  return (
    <section aria-labelledby="journey-guide-requests" className="space-y-3 rounded-xl border border-border/50 bg-surface-container-lowest p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 id="journey-guide-requests" className="text-headline-sm">{t('journey.requests.title')}</h2>
        <Link to={paths.guides} className={linkClass}>{t('journey.requests.find')}</Link>
      </div>
      {query.isPending && <LoadingState />}
      {query.isError && <ErrorState onRetry={() => void query.refetch()} />}
      {query.data?.length === 0 && <p className="py-2 text-sm text-on-surface-variant">{t('journey.requests.empty')}</p>}
      <ul className="space-y-3">
        {query.data?.map((request) => (
          <li key={request.id} className="space-y-2 rounded-lg bg-surface-container-low p-3">
            <div className="flex items-center gap-3">
              <GuideAvatar name={request.guideName} src={request.guideAvatarUrl} className="size-9 rounded-full text-xs" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{request.guideName}</p>
                <p className="truncate text-label-sm text-on-surface-variant">{request.tourTitle}</p>
              </div>
              <RequestStatusBadge status={request.status} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-label-sm text-on-surface-variant">
                <Icon name="calendar_today" className="text-[14px]!" />
                {formatDay(request.startsAt, i18n.language)} · {formatTime(request.startsAt, i18n.language)}
              </span>
              {request.status === 'accepted' && <Link to={guideChatPath(request.guideId)} className={linkClass}>{t('journey.requests.chat')}</Link>}
              {request.status === 'pending' && <Link to={guideProfilePath(request.guideId)} className={linkClass}>{t('journey.requests.view')}</Link>}
              {(request.status === 'declined' || request.status === 'cancelled') && <Link to={paths.guides} className={linkClass}>{t('journey.requests.another')}</Link>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
