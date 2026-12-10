import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { getErrorMessage } from '@/api/errors'
import { Icon } from '@/components/ui/Icon'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { cn } from '@/lib/cn'
import { useMoveStop, useRemoveStop, useUpdateStopTimes } from '../hooks/useJourney'
import type { Stop, StopChip } from '../types'
import { formatTime } from '../utils'
import { StopImage } from './StopImage'

const chipTone: Record<NonNullable<StopChip['tone']>, string> = {
  neutral: 'bg-surface-container-high text-on-surface-variant',
  success: 'bg-secondary-container text-on-secondary-container',
  brand: 'bg-surface-container-high text-secondary',
}

interface Props {
  journeyId: string
  dayId: string
  stop: Stop
  index: number
  count: number
}

/** A stop in the Trip Hub, with reorder, time and remove controls */
export function StopCard({ journeyId, dayId, stop, index, count }: Props) {
  const { t, i18n } = useTranslation()
  const remove = useRemoveStop(journeyId)
  const move = useMoveStop(journeyId, dayId)
  const [isEditingTime, setEditingTime] = useState(false)
  const time = (value: string) => formatTime(value, i18n.language)
  const arrow = 'flex size-6 items-center justify-center rounded-full hover:bg-surface-container-high hover:text-on-surface disabled:opacity-30 disabled:hover:bg-transparent'

  return (
    <li className={cn('rounded-2xl bg-surface-container-lowest p-4 shadow-sm transition hover:shadow-md sm:p-5', remove.isPending && 'opacity-50')}>
      <article className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div className="flex flex-1 items-start gap-4">
          <div className="flex flex-col items-center gap-1 pt-1 text-outline">
            <button type="button" disabled={index === 0 || move.isPending} onClick={() => move.mutate({ stopId: stop.id, direction: -1 })} aria-label={t('journey.moveUp', { name: stop.name })} className={arrow}>
              <Icon name="keyboard_arrow_up" className="text-[20px]!" />
            </button>
            <span className="flex size-6 items-center justify-center rounded-full bg-surface-container-high text-label-sm font-bold text-on-surface">{index + 1}</span>
            <button type="button" disabled={index === count - 1 || move.isPending} onClick={() => move.mutate({ stopId: stop.id, direction: 1 })} aria-label={t('journey.moveDown', { name: stop.name })} className={arrow}>
              <Icon name="keyboard_arrow_down" className="text-[20px]!" />
            </button>
          </div>
          <div className="relative size-28 shrink-0 overflow-hidden rounded-xl bg-surface-container sm:size-32">
            <StopImage src={stop.imageUrl} name={stop.name} kind={stop.kind} />
            <span className="absolute start-2 top-2 rounded-full bg-surface/90 px-2 py-0.5 text-[10px] font-bold uppercase text-primary backdrop-blur-sm">{t(`journey.kinds.${stop.kind}`)}</span>
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-label-md font-bold text-primary">{time(stop.startTime)} – {time(stop.endTime)}</span>
              {stop.chips.map((chip) => (
                <span key={chip.label} className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-label-sm', chipTone[chip.tone ?? 'neutral'])}>
                  <Icon name={chip.icon} className="text-[13px]!" />{chip.label}
                </span>
              ))}
            </div>
            <h2 className="text-headline-md tracking-tight text-on-surface">{stop.name}</h2>
            {stop.description && <p className="line-clamp-2 text-body-md text-on-surface-variant">{stop.description}</p>}
            {stop.info && (
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-label-sm text-on-surface-variant">
                <span className="flex items-center gap-1 text-secondary"><Icon name={stop.info.icon} className="text-[16px]!" />{stop.info.text}</span>
                {stop.info.extra && <><span aria-hidden="true">·</span><span className="text-outline">{stop.info.extra}</span></>}
              </p>
            )}
          </div>
        </div>
        <div className="flex w-full shrink-0 items-center justify-end gap-2 pt-2 md:w-auto md:flex-col md:pt-0">
          <button type="button" aria-expanded={isEditingTime} onClick={() => setEditingTime(!isEditingTime)} className="flex h-9 items-center gap-1 rounded-lg bg-surface-container-low px-3 text-label-md text-on-surface transition-colors hover:bg-surface-container">
            <Icon name="edit_calendar" className="text-[16px]!" />{t('journey.adjustTime')}
          </button>
          {stop.action && (
            <Link to={stop.action.to} className="flex h-9 items-center gap-1 rounded-lg bg-surface-container-low px-3 text-label-md text-on-surface transition-colors hover:bg-surface-container">
              <Icon name={stop.action.icon} className="text-[16px]!" />{stop.action.label}
            </Link>
          )}
          <button type="button" disabled={remove.isPending} onClick={() => remove.mutate(stop.id)} aria-label={t('journey.removeStop', { name: stop.name })} className="flex size-9 items-center justify-center rounded-lg text-outline transition-colors hover:bg-error-container hover:text-on-error-container disabled:opacity-50">
            <Icon name="delete" className="text-[18px]!" />
          </button>
        </div>
      </article>
      {isEditingTime && <TimeEditor journeyId={journeyId} stop={stop} onClose={() => setEditingTime(false)} />}
    </li>
  )
}

function TimeEditor({ journeyId, stop, onClose }: { journeyId: string; stop: Stop; onClose: () => void }) {
  const { t } = useTranslation()
  const mutation = useUpdateStopTimes(journeyId)
  const [startTime, setStart] = useState(stop.startTime)
  const [endTime, setEnd] = useState(stop.endTime)
  const isInvalid = !startTime || !endTime || endTime <= startTime
  const box = 'h-10 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-body-md outline-primary'

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!isInvalid) mutation.mutate({ stopId: stop.id, times: { startTime, endTime } }, { onSuccess: onClose })
  }

  return (
    <form onSubmit={submit} className="mt-4 flex flex-wrap items-end gap-3 rounded-xl bg-surface-container-low p-3">
      <label className="text-xs font-semibold">{t('journey.addStop.start')}<input type="time" value={startTime} onChange={(event) => setStart(event.target.value)} className={cn(box, 'mt-1 block font-normal')} /></label>
      <label className="text-xs font-semibold">{t('journey.addStop.end')}<input type="time" value={endTime} onChange={(event) => setEnd(event.target.value)} className={cn(box, 'mt-1 block font-normal')} /></label>
      <div className="flex items-center gap-2">
        <SubmitButton icon="check" className="h-10 px-5 py-0 text-label-md" isLoading={mutation.isPending} disabled={isInvalid}>{t('journey.saveTime')}</SubmitButton>
        <button type="button" onClick={onClose} className="h-10 px-3 text-label-md text-on-surface-variant">{t('journey.cancel')}</button>
      </div>
      {isInvalid && startTime && endTime && <p role="alert" className="w-full text-xs text-danger">{t('journey.errors.timeOrder')}</p>}
      {mutation.isError && <p role="alert" className="w-full text-sm text-danger">{getErrorMessage(mutation.error, t('common.error'))}</p>}
    </form>
  )
}
