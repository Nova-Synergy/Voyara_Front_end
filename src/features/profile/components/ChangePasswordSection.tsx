import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import axios from 'axios'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { getErrorMessage } from '@/api/errors'
import { Icon } from '@/components/ui/Icon'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { changePassword } from '@/features/auth/api/account'
import { useAuth } from '@/features/auth/context'
import { TextField } from '@/features/auth/components/fields'
import { newPasswordField } from '@/features/auth/schemas'

const schema = z
  .object({
    currentPassword: z.string().min(1, 'acc.errors.required'),
    newPassword: newPasswordField.max(128, 'acc.errors.passwordRules'),
    confirmNewPassword: z.string().min(1, 'acc.errors.required'),
  })
  .refine((values) => values.newPassword === values.confirmNewPassword, { path: ['confirmNewPassword'], message: 'acc.errors.match' })
  .refine((values) => !values.currentPassword || values.newPassword !== values.currentPassword, { path: ['newPassword'], message: 'acc.errors.samePassword' })
type FormValues = z.infer<typeof schema>

const emptyValues: FormValues = { currentPassword: '', newPassword: '', confirmNewPassword: '' }

function isWrongCurrentPassword(error: unknown) {
  return axios.isAxiosError(error) && (error.response?.data as { errorCode?: string } | undefined)?.errorCode === 'Auth.InvalidCurrentPassword'
}

export function ChangePasswordSection() {
  const { t } = useTranslation()
  const { signOut } = useAuth()
  const [isOpen, setOpen] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: emptyValues })
  // gcTime 0: the typed passwords must not stay in the mutation cache after the form is gone
  const mutation = useMutation({ mutationFn: changePassword, gcTime: 0, onSuccess: () => reset(emptyValues) })

  const toggle = () => {
    reset(emptyValues)
    mutation.reset()
    setOpen(!isOpen)
  }

  return (
    <section className="space-y-4 rounded-xl bg-surface-container-low p-4">
      <div className="flex flex-wrap items-center gap-4">
        <Icon name="lock_reset" className="text-on-surface-variant" />
        <p className="flex-1 font-semibold">{t('acc.profile.security')}</p>
        {!mutation.isSuccess && (
          <button type="button" aria-expanded={isOpen} disabled={mutation.isPending} onClick={toggle} className="rounded-lg bg-surface-container-lowest px-4 py-2 text-sm text-on-surface shadow-sm transition-colors hover:bg-surface-container">
            {t('acc.profile.changePassword')}
          </button>
        )}
      </div>
      {mutation.isSuccess ? (
        // The server ended every session, so the person has to sign in with the new password
        <div role="status" className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-brand">{t('acc.profile.passwordChanged')}</p>
          <button type="button" onClick={signOut} className="rounded-lg bg-primary-container px-4 py-2 text-sm font-semibold text-white">{t('acc.profile.signInAgain')}</button>
        </div>
      ) : isOpen && (
        <form noValidate onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <TextField label={t('acc.profile.currentPassword')} type="password" autoComplete="current-password" error={errors.currentPassword?.message} {...register('currentPassword')} />
            <TextField label={t('acc.reset.newPassword')} type="password" autoComplete="new-password" error={errors.newPassword?.message} {...register('newPassword')} />
            <TextField label={t('acc.confirmPassword')} type="password" autoComplete="new-password" error={errors.confirmNewPassword?.message} {...register('confirmNewPassword')} />
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            {mutation.isError && (
              <p role="alert" className="text-sm text-danger">
                {isWrongCurrentPassword(mutation.error) ? t('acc.errors.currentPassword') : getErrorMessage(mutation.error, t('common.error'))}
              </p>
            )}
            <SubmitButton icon="save" className="px-8 text-sm" isLoading={mutation.isPending}>{t('acc.profile.save')}</SubmitButton>
          </div>
        </form>
      )}
    </section>
  )
}
