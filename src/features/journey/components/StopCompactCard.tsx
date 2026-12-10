import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import type { Stop } from '../types'
import { formatTime } from '../utils'
import { StopImage } from './StopImage'

interface Props {
  stop: Stop
  index: number
  isRemoving: boolean
  onRemove: () => void
}

/** One stop of the day on the My Journey page */
export function StopCompactCard({ stop, index, isRemoving, onRemove }: Props) {
  const { t, i18n } = useTranslation()
  const tag = stop.chips?.[0]?.label
  return (
    <li className={cn('flex items-center justify-between gap-4 rounded-xl bg-surface-container-lowest p-4 shadow-sm transition hover:shadow-md', isRemoving && 'opacity-50')}>
      <div className="flex min-w-0 items-center gap-4">
        <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-surface-container"><StopImage src={stop.imageUrl} name={stop.name} kind={stop.kind} /></div>
        <div className="flex min-w-0 flex-col">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-primary">{tag ? `${formatTime(stop.startTime ?? stop.time, i18n.language)} · ${tag}` : formatTime(stop.startTime ?? stop.time, i18n.language)}</span>
            <span aria-hidden="true" className="text-label-sm text-outline">·</span>
            <span className="text-label-sm text-on-surface-variant">{t('journey.stopNumber', { number: index + 1 })}</span>
          </div>
          <h2 className="truncate text-headline-sm text-on-surface">{stop.name}</h2>
          {stop.location && <p className="truncate text-label-md text-secondary">{stop.location}</p>}
        </div>
      </div>
      <button type="button" disabled={isRemoving} onClick={onRemove} aria-label={t('journey.removeStop', { name: stop.name })} className="flex size-10 shrink-0 items-center justify-center rounded-lg text-outline transition-colors hover:bg-error-container/40 hover:text-error disabled:opacity-50">
        <Icon name="delete" className="text-[20px]!" />
      </button>
    </li>
  )
}
