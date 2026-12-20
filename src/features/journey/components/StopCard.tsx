import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { guideChatPath } from '@/features/guides/links'
import { cn } from '@/lib/cn'
import type { JourneyStop } from '../types'
import { formatClock } from '../utils'

function StopImage({ src, name }: { src: string | null; name: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <div role="img" aria-label={name} className="flex size-full items-center justify-center bg-sand text-brand/40"><Icon name="temple_hindu" className="text-[32px]!" /></div>
  return <img src={src} alt={name} loading="lazy" onError={() => setFailed(true)} className="size-full object-cover" />
}

interface Props {
  stop: JourneyStop
  index: number
  onRemove?: () => void
  isRemoving?: boolean
  journeyId?: string
  dayId?: string
  count?: number
}

export function StopCard({ stop, index, onRemove, isRemoving = false }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <li className={cn('flex items-center justify-between gap-4 rounded-xl border border-border/50 bg-surface-container-lowest p-4 shadow-sm transition hover:shadow-md', isRemoving && 'opacity-50')}>
      <div className="flex min-w-0 items-center gap-4">
        <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-surface-container"><StopImage src={stop.imageUrl} name={stop.name} /></div>
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-primary">{formatClock(stop.time, i18n.language)} · {stop.note}</span>
            <span className="text-label-sm text-on-surface-variant">{t('journey.stop', { number: index + 1 })}</span>
          </div>
          <h3 className="truncate text-headline-sm">{stop.name}</h3>
          <p className="truncate text-label-md text-secondary">{stop.location}</p>
          {stop.guide && (
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-secondary">
                <Icon name="person" className="text-[13px]!" />
                {t('journey.guideAssigned', { name: stop.guide.name })}
              </span>
              <Link to={guideChatPath(stop.guide.id)} className="inline-flex items-center gap-1 text-label-md font-semibold text-secondary hover:underline">
                <Icon name="chat" className="text-[16px]!" />
                {t('journey.contactGuide')}
              </Link>
            </div>
          )}
        </div>
      </div>
      <button type="button" aria-label={t('journey.remove', { name: stop.name })} disabled={isRemoving} onClick={onRemove}
        className="flex size-10 shrink-0 items-center justify-center rounded-lg text-outline transition-colors hover:bg-error-container/40 hover:text-error disabled:opacity-50">
        <Icon name="delete" className="text-[20px]!" />
      </button>
    </li>
  )
}
