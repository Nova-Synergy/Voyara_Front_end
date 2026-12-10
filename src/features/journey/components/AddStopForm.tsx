import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { getErrorMessage } from '@/api/errors'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { cn } from '@/lib/cn'
import { useAddStop } from '../hooks/useJourney'

const schema = z
  .object({
    name: z.string().trim().min(1, 'acc.errors.required').max(80, 'journey.errors.name'),
    startTime: z.string().min(1, 'acc.errors.required'),
    endTime: z.string().min(1, 'acc.errors.required'),
  })
  .refine((values) => !values.startTime || !values.endTime || values.endTime > values.startTime, { path: ['endTime'], message: 'journey.errors.timeOrder' })
type FormValues = z.infer<typeof schema>

const box = 'h-11 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-body-md text-on-surface outline-primary'

interface Props {
  journeyId: string
  dayId: string
  onClose: () => void
}

export function AddStopForm({ journeyId, dayId, onClose }: Props) {
  const { t } = useTranslation()
  const mutation = useAddStop(journeyId)
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', startTime: '09:00', endTime: '10:00' },
  })
  const error = (message?: string) => message && <p role="alert" className="mt-1 text-xs text-danger">{t(message)}</p>

  return (
    <form
      noValidate
      aria-label={t('journey.addStop.title')}
      className="space-y-4 rounded-2xl bg-surface-container-low p-4 sm:p-5"
      onSubmit={handleSubmit((input) => mutation.mutate({ dayId, input }, { onSuccess: onClose }))}
    >
      <h3 className="text-headline-sm text-on-surface">{t('journey.addStop.title')}</h3>
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <label className="block text-xs font-semibold">
          {t('journey.addStop.name')}
          <input type="text" dir="auto" placeholder={t('journey.addStop.namePlaceholder')} className={cn(box, 'mt-1 font-normal')} {...register('name')} />
          {error(errors.name?.message)}
        </label>
        <label className="block text-xs font-semibold">
          {t('journey.addStop.start')}
          <input type="time" className={cn(box, 'mt-1 font-normal')} {...register('startTime')} />
          {error(errors.startTime?.message)}
        </label>
        <label className="block text-xs font-semibold">
          {t('journey.addStop.end')}
          <input type="time" className={cn(box, 'mt-1 font-normal')} {...register('endTime')} />
          {error(errors.endTime?.message)}
        </label>
      </div>
      {mutation.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(mutation.error, t('common.error'))}</p>}
      <div className="flex items-center justify-end gap-2">
        <button type="button" onClick={onClose} className="h-10 rounded-lg px-4 text-label-md text-on-surface-variant hover:bg-surface-container-high">{t('journey.cancel')}</button>
        <SubmitButton icon="add" className="h-10 px-5 py-0 text-label-md" isLoading={mutation.isPending}>{t('journey.addStop.submit')}</SubmitButton>
      </div>
    </form>
  )
}
