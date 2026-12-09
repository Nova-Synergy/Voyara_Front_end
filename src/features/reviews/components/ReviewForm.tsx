import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { getErrorMessage } from '@/api/errors'
import { Icon } from '@/components/ui/Icon'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { cn } from '@/lib/cn'
import { toIsoDate } from '@/lib/date'
import { imageError } from '@/lib/files'
import { useSaveReview } from '../hooks/useReviews'
import type { Review } from '../types'

const MAX_WORDS = 200
const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length
// Used for the date input's max attribute; validation below re-reads the date when the form is submitted
const today = toIsoDate()

const schema = z.object({
  rating: z.number().min(1, 'acc.errors.rating').max(5),
  visitDate: z.string().min(1, 'acc.errors.required').refine((date) => date <= toIsoDate(), 'acc.errors.futureDate'),
  text: z.string().trim().min(1, 'acc.errors.required').refine((text) => countWords(text) <= MAX_WORDS, 'acc.errors.words'),
})
type FormValues = z.infer<typeof schema>

interface Props {
  /** The destination from the page address. A review being edited must belong to it. */
  destinationId: string
  /** The review being edited, if any */
  review?: Review
  onDone: () => void
  onCancel: () => void
}

export function ReviewForm({ destinationId, review, onDone, onCancel }: Props) {
  const { t } = useTranslation()
  const [photo, setPhoto] = useState<File>()
  const [photoError, setPhotoError] = useState<string>()
  const mutation = useSaveReview()
  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { rating: review?.rating ?? 0, visitDate: review?.visitDate ?? '', text: review?.text ?? '' },
  })
  const text = useWatch({ control, name: 'text' })
  const words = countWords(text)

  const choosePhoto = (file?: File) => {
    const problem = file && imageError(file)
    setPhotoError(problem)
    setPhoto(problem ? undefined : file)
  }
  const error = (message?: string) => message && <p role="alert" className="mt-1 text-xs text-danger">{t(message)}</p>
  const box = 'w-full rounded-lg border border-outline bg-surface-container-low p-3 text-sm outline-primary'

  return (
    <form noValidate className="space-y-5"
      onSubmit={handleSubmit((values) => {
        // Never save an edit against a different destination than the page's
        if (review && review.destinationId !== destinationId) return
        mutation.mutate({ ...values, id: review?.id, destinationId, photo }, { onSuccess: onDone })
      })}>
      <Controller control={control} name="rating" render={({ field }) => (
        <fieldset>
          <legend className="text-xs font-semibold">{t('acc.review.rating')}</legend>
          <div className="mt-1 flex flex-wrap items-center gap-2 rounded-lg bg-surface-container-low p-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" aria-label={t('acc.review.stars', { star })} aria-pressed={field.value === star} onClick={() => field.onChange(star)} className="flex">
                <Icon name="star" className={cn('text-[30px]!', star <= field.value ? "text-tertiary-container [font-variation-settings:'FILL'_1]" : 'text-outline-variant')} />
              </button>
            ))}
            {field.value > 0 && <span className="ms-auto text-sm text-tertiary">{field.value}.0 · {t(`acc.review.levels.${field.value}`)}</span>}
          </div>
          {error(errors.rating?.message)}
        </fieldset>
      )} />
      <label className="block text-xs font-semibold">
        {t('acc.review.date')}
        <input type="date" max={today} className={cn(box, 'mt-1 font-normal')} {...register('visitDate')} />
        {error(errors.visitDate?.message)}
      </label>
      <div>
        <div className="flex justify-between text-xs">
          <label htmlFor="review-text" className="font-semibold">{t('acc.review.experience')}</label>
          <span className={cn(words > MAX_WORDS && 'text-danger')}>{t('acc.review.words', { words, max: MAX_WORDS })}</span>
        </div>
        <textarea id="review-text" rows={5} dir="auto" placeholder={t('acc.review.placeholder')} className={cn(box, 'mt-1')} {...register('text')} />
        {error(errors.text?.message)}
      </div>
      <div>
        <p className="text-xs font-semibold">{t('acc.review.photo')}</p>
        <label onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); choosePhoto(event.dataTransfer.files[0]) }}
          className="mt-1 flex cursor-pointer flex-col items-center gap-1 rounded-xl bg-surface-container-low p-6 text-center text-sm focus-within:outline-2 focus-within:outline-primary">
          <Icon name="add_a_photo" className="text-primary" />
          {t('acc.review.drop')}
          <span className="text-[11px] font-bold text-on-surface-variant">{t('acc.review.limits')}</span>
          <input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={(event) => { choosePhoto(event.target.files?.[0]); event.target.value = '' }} />
        </label>
        {review?.photoUrl && !photo && (
          <p className="mt-2 flex items-center gap-2 text-xs"><img src={review.photoUrl} alt="" className="size-10 rounded object-cover" />{t('acc.review.currentPhoto')}</p>
        )}
        {photo && (
          <p className="mt-2 flex items-center gap-2 text-xs"><Icon name="check_circle" className="text-[16px]! text-brand" /><span className="truncate">{photo.name}</span>
            <button type="button" aria-label={t('acc.review.removePhoto')} onClick={() => setPhoto(undefined)} className="flex"><Icon name="close" className="text-[16px]!" /></button>
          </p>
        )}
        {error(photoError)}
      </div>
      {mutation.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(mutation.error, t('common.error'))}</p>}
      <div className="flex items-center justify-between">
        <button type="button" onClick={onCancel} className="px-4 text-xs font-semibold">{t('acc.review.cancel')}</button>
        <SubmitButton className="px-6 text-sm" isLoading={mutation.isPending}>{t(review ? 'acc.review.update' : 'acc.review.submit')}</SubmitButton>
      </div>
    </form>
  )
}
