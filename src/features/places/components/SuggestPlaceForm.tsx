import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { getErrorMessage } from '@/api/errors'
import { Icon } from '@/components/ui/Icon'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { cn } from '@/lib/cn'
import { imageError } from '@/lib/files'
import { useSubmitSuggestion } from '../hooks/useSuggestions'
import { REGIONS } from '../suggestionTypes'

const MAX_SENTENCES = 2
const MAX_REASON = 140
const sentenceCount = (text: string) => text.split(/[.!?؟]+/).filter((part) => part.trim()).length

const schema = z.object({
  name: z.string().trim().min(1, 'acc.errors.required').max(80, 'suggest.errors.nameLength'),
  region: z.enum(REGIONS, 'acc.errors.required'),
  description: z.string().trim().min(1, 'acc.errors.required').refine((text) => sentenceCount(text) <= MAX_SENTENCES, 'suggest.errors.sentences'),
  latitude: z.number({ error: 'suggest.errors.latitude' }).min(-90, 'suggest.errors.latitudeRange').max(90, 'suggest.errors.latitudeRange'),
  longitude: z.number({ error: 'suggest.errors.longitude' }).min(-180, 'suggest.errors.longitudeRange').max(180, 'suggest.errors.longitudeRange'),
  reason: z.string().trim().min(1, 'acc.errors.required').max(MAX_REASON, 'suggest.errors.reasonLength'),
  photo: z.instanceof(File, { error: 'suggest.errors.photo' }),
})
type FormValues = z.infer<typeof schema>

const control =
  'w-full rounded-lg bg-surface-container-lowest text-body-md text-on-surface shadow-sm outline-none ring-1 ring-outline-variant placeholder:text-on-surface-variant/50 focus:ring-2 focus:ring-primary-container'

function Field({ id, label, hint, error, children }: { id: string; label: string; hint: string; error?: string; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex items-center justify-between gap-2 text-label-md text-on-surface">
        <span>{label}</span>
        <span className="text-label-sm text-on-surface-variant">{hint}</span>
      </label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="text-xs text-danger">{t(error)}</p>}
    </div>
  )
}

const icon = (name: string) => <Icon name={name} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[18px]! text-on-surface-variant" />

export function SuggestPlaceForm() {
  const { t } = useTranslation()
  const mutation = useSubmitSuggestion()
  const { register, handleSubmit, control: formControl, setError, clearErrors, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', region: undefined, description: '', reason: '' },
  })

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={handleSubmit((values) => {
        mutation.mutate(values, { onSuccess: () => reset() })
      })}
    >
      <Field id="place-name" label={t('suggest.form.name')} hint={t('suggest.form.nameHint')} error={errors.name?.message}>
        <div className="relative">
          {icon('temple_hindu')}
          <input id="place-name" type="text" aria-invalid={Boolean(errors.name)} placeholder={t('suggest.form.namePlaceholder')} className={cn(control, 'h-11 ps-10 pe-3')} {...register('name')} />
        </div>
      </Field>

      <Field id="place-region" label={t('suggest.form.region')} hint={t('suggest.form.regionHint')} error={errors.region?.message}>
        <div className="relative">
          {icon('pin_drop')}
          <select id="place-region" defaultValue="" aria-invalid={Boolean(errors.region)} className={cn(control, 'h-11 cursor-pointer appearance-none ps-10 pe-9')} {...register('region')}>
            <option value="" disabled>{t('suggest.form.regionPlaceholder')}</option>
            {REGIONS.map((region) => <option key={region} value={region}>{t(`suggest.regions.${region}`)}</option>)}
          </select>
          <Icon name="expand_more" className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[20px]! text-on-surface-variant" />
        </div>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="place-latitude" label={t('suggest.form.latitude')} hint={t('suggest.form.latitudeHint')} error={errors.latitude?.message}>
          <div className="relative">
            {icon('my_location')}
            <input id="place-latitude" type="number" min="-90" max="90" step="any" inputMode="decimal" aria-invalid={Boolean(errors.latitude)} placeholder={t('suggest.form.latitudePlaceholder')} className={cn(control, 'h-11 ps-10 pe-3')} {...register('latitude', { valueAsNumber: true })} />
          </div>
        </Field>
        <Field id="place-longitude" label={t('suggest.form.longitude')} hint={t('suggest.form.longitudeHint')} error={errors.longitude?.message}>
          <div className="relative">
            {icon('explore')}
            <input id="place-longitude" type="number" min="-180" max="180" step="any" inputMode="decimal" aria-invalid={Boolean(errors.longitude)} placeholder={t('suggest.form.longitudePlaceholder')} className={cn(control, 'h-11 ps-10 pe-3')} {...register('longitude', { valueAsNumber: true })} />
          </div>
        </Field>
      </div>

      <Field id="place-description" label={t('suggest.form.description')} hint={t('suggest.form.descriptionHint')} error={errors.description?.message}>
        <textarea id="place-description" rows={3} dir="auto" aria-invalid={Boolean(errors.description)} placeholder={t('suggest.form.descriptionPlaceholder')} className={cn(control, 'resize-none p-3')} {...register('description')} />
      </Field>

      <Controller control={formControl} name="photo" render={({ field }) => {
        const choose = (file?: File) => {
          if (!file) return
          const problem = imageError(file, 10 * 1024 * 1024, 'suggest.errors.photoSize')
          if (problem) {
            setError('photo', { message: problem })
            return
          }
          clearErrors('photo')
          field.onChange(file)
        }
        const message = errors.photo?.message
        return (
          <div className="flex flex-col gap-1.5">
            <p className="flex items-center justify-between gap-2 text-label-md text-on-surface">
              <span>{t('suggest.form.photo')}</span>
              <span className="text-label-sm text-on-surface-variant">{t('suggest.form.photoHint')}</span>
            </p>
            <label
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => { event.preventDefault(); choose(event.dataTransfer.files[0]) }}
              className="group flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl bg-surface-container-low p-4 text-center transition-colors hover:bg-surface-container focus-within:outline-2 focus-within:outline-primary"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-surface-container-lowest text-primary-container shadow-sm">
                <Icon name={field.value ? 'check_circle' : 'cloud_upload'} className="text-[24px]!" />
              </span>
              <span className="text-label-md text-on-surface">{field.value ? t('suggest.form.photoSelected', { name: field.value.name }) : t('suggest.form.photoPrompt')}</span>
              <span className="text-body-md text-on-surface-variant">{t('suggest.form.photoDrop')}</span>
              <input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={(event) => { choose(event.target.files?.[0]); event.target.value = '' }} />
            </label>
            {message && <p role="alert" className="text-xs text-danger">{t(message)}</p>}
          </div>
        )
      }} />

      <Field id="place-reason" label={t('suggest.form.reason')} hint={t('suggest.form.reasonHint')} error={errors.reason?.message}>
        <div className="relative">
          {icon('lightbulb')}
          <input id="place-reason" type="text" dir="auto" aria-invalid={Boolean(errors.reason)} placeholder={t('suggest.form.reasonPlaceholder')} className={cn(control, 'h-11 ps-10 pe-3')} {...register('reason')} />
        </div>
      </Field>

      <div className="flex flex-col gap-2 pt-1">
        {mutation.isSuccess && (
          <p role="status" className="flex items-center gap-2 rounded-lg bg-secondary-fixed p-3 text-sm text-on-secondary-fixed">
            <Icon name="check_circle" className="text-[18px]!" />{t('suggest.form.sent')}
          </p>
        )}
        {mutation.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(mutation.error, t('common.error'))}</p>}
        <SubmitButton className="h-12 shadow-md" isLoading={mutation.isPending}>{t('suggest.form.submit')}</SubmitButton>
        <p className="text-center text-code-sm text-on-surface-variant">{t('suggest.form.reviewNote')}</p>
      </div>
    </form>
  )
}
