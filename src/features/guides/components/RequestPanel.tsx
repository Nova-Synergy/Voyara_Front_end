import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { z } from 'zod'
import { getErrorMessage } from '@/api/errors'
import { LoadingState } from '@/components/feedback/States'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { useAuth } from '@/features/auth/context'
import { formatDate, formatTime, toIsoDate } from '@/lib/date'
import { paths } from '@/routes/paths'
import { useCancelRequest, useCreateRequest, useRequestForGuide } from '../hooks/useGuides'
import { guideChatPath } from '../links'
import type { GuideDetails, TimeSlot } from '../types'
import { RequestStatusBadge } from './StatusBadges'

export const REQUEST_PANEL_ID = 'request-panel'

const timeSlots: TimeSlot[] = ['morning', 'afternoon', 'evening']

/** Error messages are translation keys */
const schema = z.object({
  tourTitle: z.string().trim().min(1, 'guides.errors.required').max(80, 'guides.errors.tooLong'),
  date: z.string().min(1, 'guides.errors.required').refine((date) => date >= toIsoDate(), 'guides.errors.pastDate'),
  timeSlot: z.enum(['morning', 'afternoon', 'evening']),
  groupSize: z.number('guides.errors.groupSize').int('guides.errors.groupSize').min(1, 'guides.errors.groupSize').max(20, 'guides.errors.groupSize'),
  note: z.string().trim().max(500, 'guides.errors.tooLong'),
})
type FormValues = z.infer<typeof schema>

const card = 'rounded-2xl border border-border bg-surface-container-lowest p-6 shadow-sm'
const fieldBox = 'mt-1 w-full rounded-lg border border-outline bg-surface-container-low p-2.5 text-sm font-normal outline-primary'

interface Props {
  guide: GuideDetails
  /** A date picked from the availability widget */
  preferredDate: string
}

export function RequestPanel({ guide, preferredDate }: Props) {
  const { t, i18n } = useTranslation()
  const { isAuthenticated } = useAuth()
  const query = useRequestForGuide(guide.id, isAuthenticated)
  const create = useCreateRequest()
  const cancel = useCancelRequest()
  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { tourTitle: '', date: preferredDate, timeSlot: 'morning', groupSize: 2, note: '' },
  })

  // Choosing a day in the availability widget fills the date field
  useEffect(() => {
    if (preferredDate) setValue('date', preferredDate, { shouldValidate: false })
  }, [preferredDate, setValue])

  const error = (message?: string) => message && <p role="alert" className="mt-1 text-xs text-danger">{t(message)}</p>

  const wrap = (children: ReactNode) => (
    <section id={REQUEST_PANEL_ID} aria-labelledby="request-panel-title" className={card}>
      <h3 id="request-panel-title" className="mb-4 flex items-center gap-2 text-base font-bold">
        <Icon name="event_available" className="text-primary" />
        {t('guides.request.title')}
      </h3>
      {children}
    </section>
  )

  if (!isAuthenticated) {
    return wrap(
      <div className="space-y-3">
        <p className="text-sm text-on-surface-variant">{t('guides.request.signInText')}</p>
        <Link to={paths.signIn} className="block rounded-xl bg-primary-container py-3 text-center text-sm font-bold text-white hover:bg-primary">{t('guides.request.signIn')}</Link>
      </div>,
    )
  }
  if (query.isPending) return wrap(<LoadingState />)
  if (query.isError) return wrap(
    <div role="alert" className="space-y-3 text-center">
      <p className="text-sm text-danger">{t('common.error')}</p>
      <Button variant="outline" onClick={() => void query.refetch()}>{t('common.retry')}</Button>
    </div>,
  )

  const request = query.data
  if (request && (request.status === 'pending' || request.status === 'accepted')) {
    return wrap(
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <RequestStatusBadge status={request.status} />
          <span className="text-xs text-on-surface-variant">{t('guides.request.people', { count: request.groupSize })}</span>
        </div>
        <div className="space-y-1">
          <p className="font-bold">{request.tourTitle}</p>
          <p className="flex items-center gap-1.5 text-sm text-on-surface-variant">
            <Icon name="calendar_today" className="text-[16px]!" />
            {formatDate(request.startsAt, i18n.language)} · {formatTime(request.startsAt, i18n.language)}
          </p>
          {request.meetingPoint && (
            <p className="flex items-center gap-1.5 text-sm text-on-surface-variant">
              <Icon name="pin_drop" className="text-[16px]!" />
              {request.meetingPoint}
            </p>
          )}
        </div>
        {request.status === 'accepted' ? (
          <Link to={guideChatPath(guide.id)} className="flex items-center justify-center gap-2 rounded-xl bg-primary-container py-3 text-sm font-bold text-white hover:bg-primary">
            <Icon name="chat_bubble" className="text-[18px]!" />
            {t('guides.request.openChat')}
          </Link>
        ) : (
          <>
            <p className="text-xs text-on-surface-variant">{t('guides.request.pendingText')}</p>
            <Button variant="outline" className="w-full" isLoading={cancel.isPending} onClick={() => cancel.mutate(request.id)}>{t('guides.request.cancel')}</Button>
            {cancel.isError && <p role="alert" className="text-xs text-danger">{getErrorMessage(cancel.error, t('common.error'))}</p>}
          </>
        )}
        <Link to={paths.journey} className="block text-center text-xs font-semibold text-brand hover:underline">{t('guides.request.seeJourney')}</Link>
      </div>,
    )
  }

  return wrap(
    <form noValidate className="space-y-4"
      onSubmit={handleSubmit((values) => create.mutate({ ...values, guideId: guide.id }, { onSuccess: () => reset({ ...values, note: '' }) }))}>
      {request && (
        <p role="status" className="rounded-lg bg-surface-container-low p-3 text-xs text-on-surface-variant">
          {t(`guides.request.previous.${request.status === 'declined' ? 'declined' : 'cancelled'}`)}
        </p>
      )}
      <label className="block text-xs font-semibold">
        {t('guides.request.tourTitle')}
        <input type="text" maxLength={80} placeholder={t('guides.request.tourPlaceholder')} className={fieldBox} {...register('tourTitle')} />
        {error(errors.tourTitle?.message)}
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-xs font-semibold">
          {t('guides.request.date')}
          <input type="date" min={toIsoDate()} className={fieldBox} {...register('date')} />
          {error(errors.date?.message)}
        </label>
        <label className="block text-xs font-semibold">
          {t('guides.request.time')}
          <select className={fieldBox} {...register('timeSlot')}>
            {timeSlots.map((slot) => <option key={slot} value={slot}>{t(`guides.request.slots.${slot}`)}</option>)}
          </select>
        </label>
      </div>
      <label className="block text-xs font-semibold">
        {t('guides.request.groupSize')}
        <input type="number" min={1} max={20} inputMode="numeric" className={fieldBox} {...register('groupSize', { valueAsNumber: true })} />
        {error(errors.groupSize?.message)}
      </label>
      <label className="block text-xs font-semibold">
        {t('guides.request.note')}
        <textarea rows={3} maxLength={500} placeholder={t('guides.request.notePlaceholder')} className={fieldBox} {...register('note')} />
        {error(errors.note?.message)}
      </label>
      {create.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(create.error, t('common.error'))}</p>}
      <SubmitButton isLoading={create.isPending} icon="send" className="w-full">{t('guides.request.submit')}</SubmitButton>
    </form>,
  )
}
