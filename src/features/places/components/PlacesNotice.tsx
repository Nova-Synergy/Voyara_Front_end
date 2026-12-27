import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import type { NearbyPlacesResponse } from '../api/nearby'

interface PlacesNoticeProps {
  query: { isPending: boolean; isError: boolean; data?: NearbyPlacesResponse; refetch: () => unknown }
}

/** Loading, request-failure and partial-data messages for a nearby-places query. */
export function PlacesNotice({ query }: PlacesNoticeProps) {
  const { t } = useTranslation()

  if (query.isPending) {
    return (
      <p role="status" className="flex items-center gap-2 rounded-xl bg-surface-container-low px-4 py-3 text-body-md text-on-surface-variant">
        <Icon name="progress_activity" className="animate-spin text-[18px]!" />
        {t('places.loading')}
      </p>
    )
  }

  const message = query.isError ? 'places.failed' : query.data?.liveDataAvailable === false ? 'places.partial' : null
  if (!message) return null

  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-error-container px-4 py-3 text-body-md text-on-error-container">
      <p>{t(message)}</p>
      <button type="button" onClick={() => void query.refetch()} className="rounded-lg bg-surface-container-lowest px-3 py-1.5 text-label-md text-on-surface">
        {t('common.retry')}
      </button>
    </div>
  )
}
