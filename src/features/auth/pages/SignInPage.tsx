import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { z } from 'zod'
import { getErrorMessage } from '@/api/errors'
import { Logo } from '@/components/layout/Logo'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { isAdminToken } from '@/lib/auth'
import { APP_NAME } from '@/lib/brand'
import { USE_MOCKS } from '@/lib/mock'
import { paths } from '@/routes/paths'
import { login } from '../api/login'
import { TextField } from '../components/fields'
import { useAuth } from '../context'
import { emailField } from '../schemas'

const schema = z.object({
  email: USE_MOCKS ? z.string().min(1, 'acc.errors.required') : emailField,
  password: z.string().min(1, 'acc.errors.required'),
  remember: z.boolean(),
})
type FormValues = z.infer<typeof schema>

export function SignInPage() {
  const { t } = useTranslation()
  const { signIn, isAdmin } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const navigationState = location.state as {
    registrationComplete?: boolean
    from?: { pathname?: string; search?: string; hash?: string }
  } | null
  const registrationComplete = navigationState?.registrationComplete === true
  const returnPath = navigationState?.from?.pathname
  const returnTo = returnPath?.startsWith('/') && !returnPath.startsWith('//') && returnPath !== paths.signIn
    ? `${returnPath}${navigationState?.from?.search ?? ''}${navigationState?.from?.hash ?? ''}`
    : paths.home
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', remember: true },
  })
  const mutation = useMutation({
    mutationFn: ({ email, password }: FormValues) => login({ email, password }),
    onSuccess: ({ token, refreshToken }, values) => {
      signIn(token, values.remember, refreshToken)
      // Admins always land on the admin dashboard; everyone else goes to onboarding or where they came from
      if (isAdminToken(token)) {
        void navigate(paths.adminDashboard, { replace: true })
        return
      }
      void navigate(registrationComplete ? paths.onboarding : returnTo, { replace: true })
    },
  })

  // An admin who is already signed in has nothing to do on the sign-in page
  if (isAdmin) return <Navigate to={paths.adminDashboard} replace />

  return (
    <div className="mx-auto max-w-[480px]">
      <PageBackground />
      <div className="overflow-hidden rounded-xl border border-border/60 bg-surface-container-lowest shadow-xl">
        <div className="space-y-6 p-6 sm:p-10">
          <div className="space-y-2 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-xl bg-primary-container"><Logo className="size-10" /></div>
            <h1 className="text-2xl font-bold text-on-surface">{t('acc.signIn.title', { name: APP_NAME })}</h1>
            <p className="text-sm text-on-surface-variant">{t('acc.signIn.subtitle')}</p>
          </div>
          {mutation.isError && (
            <div role="alert" className="flex items-center gap-3 rounded-lg bg-error-container p-3.5 text-sm text-on-error-container">
              <Icon name="error" className="text-[20px]!" />
              <p className="flex-1">{getErrorMessage(mutation.error, t('acc.signIn.failed'))}</p>
              <button type="button" aria-label={t('acc.close')} onClick={() => mutation.reset()} className="flex"><Icon name="close" className="text-[18px]!" /></button>
            </div>
          )}
          {registrationComplete && <p role="status" className="rounded-lg bg-secondary-fixed p-3 text-sm text-on-secondary-fixed">{t('acc.signIn.registered')}</p>}
          <form noValidate onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
            <TextField
              label={t(USE_MOCKS ? 'acc.signIn.emailOrUsername' : 'acc.email')}
              type={USE_MOCKS ? 'text' : 'email'}
              icon="mail"
              autoComplete={USE_MOCKS ? 'username' : 'email'}
              placeholder={USE_MOCKS ? t('acc.signIn.identifierPlaceholder') : 'name@example.com'}
              error={errors.email?.message}
              {...register('email')}
            />
            <TextField label={t('acc.password')} type="password" icon="lock" autoComplete="current-password" placeholder="••••••••" error={errors.password?.message} {...register('password')} />
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-on-surface-variant">
                <input type="checkbox" className="size-4 accent-primary" {...register('remember')} />
                {t('acc.signIn.remember')}
              </label>
              <Link to={paths.forgotPassword} className="font-medium text-primary">{t('acc.signIn.forgot')}</Link>
            </div>
            <SubmitButton className="w-full" isLoading={mutation.isPending}>{t('acc.signIn.submit')}</SubmitButton>
          </form>
        </div>
        <p className="bg-surface p-5 text-center text-sm text-on-surface-variant">
          {t('acc.signIn.noAccount')} <Link to={paths.signUp} className="font-semibold text-primary">{t('acc.signIn.signUp')}</Link>
        </p>
      </div>
      <div className="mt-8 flex justify-center gap-6 text-xs font-semibold">
        <span className="flex items-center gap-1.5 text-brand"><Icon name="verified_user" className="text-[16px]!" />{t('acc.partner')}</span>
        <span className="flex items-center gap-1.5 text-on-surface-variant"><Icon name="lock" className="text-[16px]!" />{t('acc.ssl')}</span>
      </div>
    </div>
  )
}
