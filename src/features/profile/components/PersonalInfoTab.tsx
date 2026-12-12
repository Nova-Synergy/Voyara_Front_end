import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { z } from 'zod'
import { getErrorMessage } from '@/api/errors'
import { Icon } from '@/components/ui/Icon'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { SelectField, TextField } from '@/features/auth/components/fields'
import { countryOptions, languageOptions } from '@/features/auth/options'
import { imageError } from '@/lib/files'
import { paths } from '@/routes/paths'
import { useUpdateProfile } from '../hooks/useProfile'
import type { Profile } from '../types'

const schema = z.object({ fullName: z.string().trim().min(3, 'acc.errors.fullName'), country: z.string(), language: z.string() })
type FormValues = z.infer<typeof schema>

export function PersonalInfoTab({ profile }: { profile: Profile }) {
  const { t, i18n } = useTranslation()
  const [photo, setPhoto] = useState<File>()
  const [photoError, setPhotoError] = useState<string>()
  const mutation = useUpdateProfile()
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: profile.fullName, country: profile.country, language: profile.language },
  })

  const submit = (values: FormValues) =>
    mutation.mutate({ ...values, photo }, {
      onSuccess: () => {
        // The photo is saved now, so a later save must not upload it again
        setPhoto(undefined)
        // The site is translated to English and Arabic only
        if (languageOptions.some((option) => option.value === values.language)) void i18n.changeLanguage(values.language)
      },
    })

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="space-y-5">
      <div>
        <h2 className="text-lg font-bold">{t('acc.profile.account')}</h2>
        <p className="text-sm text-on-surface-variant">{t('acc.profile.accountHint')}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <TextField label={t('acc.fullName')} error={errors.fullName?.message} {...register('fullName')} />
        <div className="space-y-1.5">
          <p className="text-xs font-semibold">{t('acc.profile.picture')}</p>
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg bg-surface-container-low px-3 py-2 text-sm focus-within:outline-2 focus-within:outline-primary">
            <span className="truncate text-on-surface-variant">{photo?.name ?? t('acc.profile.noFile')}</span>
            <span className="shrink-0 rounded bg-surface-container-high px-3 py-1 text-xs font-semibold">{t('acc.profile.changePhoto')}</span>
            <input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={(event) => {
              const file = event.target.files?.[0]
              const problem = file && imageError(file)
              setPhotoError(problem)
              setPhoto(problem ? undefined : file)
              // Clear the input so picking the same file again still fires onChange
              event.target.value = ''
            }} />
          </label>
          {photoError && <p role="alert" className="text-xs text-danger">{t(photoError)}</p>}
        </div>
        <SelectField label={t('acc.country')} options={countryOptions(i18n.language)} {...register('country')} />
        <SelectField label={t('acc.language')} options={languageOptions} {...register('language')} />
      </div>
      <div className="flex flex-wrap items-center gap-4 rounded-xl bg-surface-container-low p-4">
        <Icon name="lock_reset" className="text-on-surface-variant" />
        <p className="flex-1 font-semibold">{t('acc.profile.security')}</p>
        <Link to={paths.forgotPassword} className="rounded-lg bg-white px-4 py-2 text-sm shadow-sm">{t('acc.profile.changePassword')}</Link>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3">
        {mutation.isSuccess && <p role="status" className="text-sm text-brand">{t('acc.saved')}</p>}
        {mutation.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(mutation.error, t('common.error'))}</p>}
        <SubmitButton icon="save" className="px-8 text-sm" isLoading={mutation.isPending}>{t('acc.profile.save')}</SubmitButton>
      </div>
    </form>
  )
}
