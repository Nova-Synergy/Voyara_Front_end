import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { useUserLocation } from './context'
import { formatDistance, LOW_ACCURACY_METERS } from './geo'

export function UseLocationButton() {
  const { t } = useTranslation()
  const { status, coords, requestLocation } = useUserLocation()
  const loading = status === 'loading'

  return (
    <button
      type="button"
      onClick={requestLocation}
      disabled={loading}
      className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary-container px-4 text-label-md text-on-primary shadow-sm transition hover:bg-primary disabled:cursor-wait disabled:opacity-70"
    >
      <Icon name={loading ? 'progress_activity' : 'my_location'} className={cn('text-[18px]!', loading && 'animate-spin')} />
      {loading ? t('around.locating') : coords ? t('location.update') : t('around.useLocation')}
    </button>
  )
}

/** Permission, timeout, HTTPS and low-accuracy messages. `showFallback` adds which position is being used instead. */
export function LocationMessages({ showFallback = true }: { showFallback?: boolean }) {
  const { t } = useTranslation()
  const { status, coords, accuracy, insecureContext } = useUserLocation()
  const problem =
    status === 'denied' ? 'location.denied'
      : status === 'timeout' ? 'location.timeout'
        : status === 'unavailable' ? (insecureContext ? 'location.insecure' : 'location.unavailable')
          : null

  return (
    <>
      {problem && (
        <p role="alert" className="rounded-lg bg-error-container px-4 py-3 text-body-md text-on-error-container">
          {t(problem)}
          {showFallback && ` ${t(coords ? 'location.keptLast' : 'location.usingDefault')}`}
        </p>
      )}
      {coords && accuracy !== null && accuracy > LOW_ACCURACY_METERS && (
        <p role="status" className="rounded-lg bg-tertiary-fixed px-4 py-3 text-body-md text-on-tertiary-fixed-variant">
          {t('location.lowAccuracy', { distance: formatDistance(accuracy / 1000, t) })}
        </p>
      )}
    </>
  )
}

/** Says which position a map is using, with the button and any messages. */
export function LocationBar() {
  const { t } = useTranslation()
  const { isDefault } = useUserLocation()

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-2 text-label-md text-on-surface-variant">
          <Icon name={isDefault ? 'location_city' : 'my_location'} className="text-[18px]! text-secondary" />
          {t(isDefault ? 'location.defaultLabel' : 'location.yourLabel')}
        </p>
        <UseLocationButton />
      </div>
      <LocationMessages />
    </div>
  )
}
