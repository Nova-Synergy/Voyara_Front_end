import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'
import { getErrorMessage } from '@/api/errors'
import { Logo } from '@/components/layout/Logo'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { APP_NAME } from '@/lib/brand'
import { paths } from '@/routes/paths'
import { register as registerAccount } from '../api/account'
import hero from '../assets/signup-hero.jpg'
import { SelectField, TextField } from '../components/fields'
import { useAuth } from '../context'
import { countryOptions, languageOptions } from '../options'
import { emailField, newPasswordField } from '../schemas'

const schema = z
  .object({
    fullName: z.string().trim().min(3, 'acc.errors.fullName'),
    email: emailField,
    password: newPasswordField,
    confirmPassword: z.string().min(1, 'acc.errors.required'),
    country: z.string(),
    language: z.string(),
    terms: z.boolean().refine(Boolean, 'acc.errors.terms'),
  })
  .refine((values) => values.password === values.confirmPassword, { path: ['confirmPassword'], message: 'acc.errors.match' })
type FormValues = z.infer<typeof schema>

export function SignUpPage() {
  const { t, i18n } = useTranslation()
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '', country: 'EG', language: i18n.language, terms: false },
  })
  const mutation = useMutation({
    mutationFn: ({ fullName, email, password, country, language }: FormValues) =>
      registerAccount({ fullName, email, password, country, language }),
    onSuccess: ({ token }) => {
      signIn(token)
      void navigate(paths.onboarding, { replace: true })
    },
  })

  return (
    <div className="grid overflow-hidden rounded-2xl bg-white shadow-xl lg:grid-cols-12">
      <PageBackground />
      <aside className="hidden flex-col justify-between gap-8 bg-linear-to-br from-primary-container to-primary p-12 text-white lg:col-span-5 lg:flex">
        <div className="flex items-center gap-3">
          <Logo />
          <div>
            <p className="text-lg font-bold leading-tight">{APP_NAME}</p>
            <p className="text-[11px] font-semibold uppercase text-white/70">{t('acc.signUp.portal')}</p>
          </div>
        </div>
        <div className="space-y-4">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">{t('acc.signUp.badge')}</span>
          <h2 className="text-3xl font-bold">{t('acc.signUp.heroTitle')}</h2>
          <p className="text-sm text-white/80">{t('acc.signUp.heroText')}</p>
        </div>
        <figure className="relative overflow-hidden rounded-xl">
          <img src={hero} alt="" className="h-60 w-full object-cover" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 p-4">
            <p className="text-[11px] font-bold uppercase text-secondary-fixed">{t('acc.signUp.network')}</p>
            <p className="text-sm">{t('acc.signUp.cities')}</p>
          </figcaption>
        </figure>
        <p className="text-xs font-semibold text-white/70">EGP · USD · EUR</p>
      </aside>

      <section className="p-6 sm:p-12 lg:col-span-7">
        <h1 className="text-2xl font-bold text-on-surface">{t('acc.signUp.title')}</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          {t('acc.signUp.haveAccount')} <Link to={paths.signIn} className="text-primary underline">{t('acc.signUp.signIn')}</Link>
        </p>
        <form noValidate onSubmit={handleSubmit((values) => mutation.mutate(values))} className="mt-6 space-y-4">
          <TextField label={t('acc.fullName')} autoComplete="name" placeholder={t('acc.signUp.namePlaceholder')} error={errors.fullName?.message} {...register('fullName')} />
          <TextField label={t('acc.email')} type="email" autoComplete="email" placeholder="name@example.com" error={errors.email?.message} {...register('email')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label={t('acc.password')} type="password" autoComplete="new-password" placeholder="••••••••" error={errors.password?.message} {...register('password')} />
            <TextField label={t('acc.confirmPassword')} type="password" autoComplete="new-password" placeholder="••••••••" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
          </div>
          <p className="flex items-center gap-1.5 text-xs text-on-surface-variant"><Icon name="info" className="text-[14px]! text-primary" />{t('acc.errors.passwordRules')}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label={t('acc.country')} options={countryOptions(i18n.language)} {...register('country')} />
            <SelectField label={t('acc.language')} options={languageOptions} {...register('language')} />
          </div>
          <div>
            <label className="flex items-center gap-2.5 text-sm text-on-surface-variant">
              <input type="checkbox" className="size-4 accent-primary" {...register('terms')} />
              <span>
                {t('acc.signUp.agree')} <Link to={paths.terms} className="text-primary underline">{t('footer.terms')}</Link> {t('acc.signUp.and')}{' '}
                <Link to={paths.privacy} className="text-primary underline">{t('footer.privacy')}</Link>
              </span>
            </label>
            {errors.terms?.message && <p role="alert" className="mt-1 text-xs text-danger">{t(errors.terms.message)}</p>}
          </div>
          {mutation.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(mutation.error, t('common.error'))}</p>}
          <SubmitButton className="w-full" isLoading={mutation.isPending}>{t('acc.signUp.submit')}</SubmitButton>
        </form>
        <div className="mt-8 flex flex-wrap justify-center gap-4 text-[11px] font-bold text-on-surface-variant">
          <span className="flex items-center gap-1.5"><Icon name="lock" className="text-[14px]! text-brand" />{t('acc.ssl')}</span>
          <span className="flex items-center gap-1.5"><Icon name="support_agent" className="text-[14px]! text-brand" />{t('acc.signUp.hotline')}</span>
        </div>
      </section>
    </div>
  )
}
