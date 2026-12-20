import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { z } from 'zod'
import { getErrorMessage } from '@/api/errors'
import { Icon } from '@/components/ui/Icon'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { cn } from '@/lib/cn'
import { USE_MOCKS } from '@/lib/mock'
import { paths } from '@/routes/paths'
import { DEMO_RESET_TOKEN, requestPasswordReset, resetPassword } from '../api/account'
import { emailField, newPasswordField } from '../schemas'
import { TextField } from './fields'

const requestSchema = z.object({ email: emailField })

export function RequestLinkForm({ onContinue }: { onContinue: () => void }) {
  const { t } = useTranslation()
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof requestSchema>>({ resolver: zodResolver(requestSchema), defaultValues: { email: '' } })
  const mutation = useMutation({ mutationFn: requestPasswordReset })

  return (
    <form noValidate onSubmit={handleSubmit(({ email }) => mutation.mutate(email))} className="space-y-4">
      <TextField label={t('acc.reset.accountEmail')} type="email" icon="mail" autoComplete="email" placeholder="name@example.com" error={errors.email?.message} {...register('email')} />
      {mutation.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(mutation.error, t('common.error'))}</p>}
      <SubmitButton className="w-full" isLoading={mutation.isPending}>{t('acc.reset.send')}</SubmitButton>
      {mutation.isSuccess && (
        <div role="status" className="flex gap-3 rounded-xl bg-secondary-fixed p-4 text-on-secondary-fixed">
          <Icon name="check_circle" />
          <div className="space-y-1 text-sm">
            <p className="font-bold">{t('acc.reset.inbox')}</p>
            <p>{t('acc.reset.sent')}</p>
            {/* Demo shortcut: in production the user arrives through the emailed link (?token=...) */}
            {USE_MOCKS && <button type="button" onClick={onContinue} className="font-bold underline">{t('acc.reset.continue')}</button>}
          </div>
        </div>
      )}
    </form>
  )
}

const resetSchema = z
  .object({ password: newPasswordField, confirmPassword: z.string().min(1, 'acc.errors.required') })
  .refine((values) => values.password === values.confirmPassword, { path: ['confirmPassword'], message: 'acc.errors.match' })

function Rule({ isMet, label }: { isMet: boolean; label: string }) {
  return (
    <li className={cn('flex items-center gap-2', isMet ? 'text-brand' : 'text-on-surface-variant')}>
      <Icon name={isMet ? 'check_circle' : 'radio_button_unchecked'} className="text-[16px]!" />
      {label}
    </li>
  )
}

export function NewPasswordForm({ token }: { token: string }) {
  const { t } = useTranslation()
  const { register, handleSubmit, control, formState: { errors } } = useForm<z.infer<typeof resetSchema>>({ resolver: zodResolver(resetSchema), defaultValues: { password: '', confirmPassword: '' } })
  const password = useWatch({ control, name: 'password' })
  // Only the mock flow may fall back to a demo token; the real API always needs the emailed one
  const resetToken = token || (USE_MOCKS ? DEMO_RESET_TOKEN : '')
  const mutation = useMutation({ mutationFn: (value: string) => resetPassword({ token: resetToken, newPassword: value }) })

  if (!resetToken) return <p role="alert" className="text-sm text-danger">{t('acc.reset.missingToken')}</p>

  if (mutation.isSuccess)
    return (
      <div role="status" className="space-y-4 text-center">
        <Icon name="check_circle" className="text-[48px]! text-brand" />
        <p className="font-semibold">{t('acc.reset.updated')}</p>
        <Link to={paths.signIn} className="inline-block rounded-lg bg-primary-container px-6 py-2.5 text-sm font-semibold text-white">{t('acc.reset.back')}</Link>
      </div>
    )

  return (
    <form noValidate onSubmit={handleSubmit((values) => mutation.mutate(values.password))} className="space-y-4">
      <TextField label={t('acc.reset.newPassword')} type="password" icon="key" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
      <TextField label={t('acc.confirmPassword')} type="password" icon="lock" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
      <ul className="space-y-1.5 rounded-lg bg-surface-container-low p-3 text-xs">
        <Rule isMet={password.length >= 8} label={t('acc.reset.ruleLength')} />
        <Rule isMet={/[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password) && /[^a-zA-Z0-9]/.test(password)} label={t('acc.reset.ruleMix')} />
      </ul>
      {mutation.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(mutation.error, t('common.error'))}</p>}
      <SubmitButton className="w-full" icon="task_alt" isLoading={mutation.isPending}>{t('acc.reset.submit')}</SubmitButton>
    </form>
  )
}
