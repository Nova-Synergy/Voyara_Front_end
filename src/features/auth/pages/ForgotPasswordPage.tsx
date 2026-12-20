import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { Logo } from '@/components/layout/Logo'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { APP_NAME } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { USE_MOCKS } from '@/lib/mock'
import { paths } from '@/routes/paths'
import { NewPasswordForm, RequestLinkForm } from '../components/ResetForms'

/** Step 1 requests the link. The emailed link should open /forgot-password?token=... (step 2). */
export function ForgotPasswordPage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const [step, setStep] = useState<1 | 2>(token ? 2 : 1)

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageBackground />
      <div className="text-center">
        <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-xl bg-primary-container"><Logo className="size-10" /></div>
        <p className="text-lg font-bold">{APP_NAME}</p>
        <p className="text-sm text-on-surface-variant">{t('acc.reset.portal')}</p>
      </div>
      <div className="mx-auto grid max-w-md grid-cols-2 gap-1 rounded-full bg-surface-container-high p-1.5 text-xs font-semibold">
        {([1, 2] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={step === value}
            disabled={value === 2 && !token && !USE_MOCKS}
            onClick={() => setStep(value)}
            className={cn('rounded-full py-2 disabled:opacity-50', step === value ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant')}
          >
            {t(value === 1 ? 'acc.reset.tabRequest' : 'acc.reset.tabNew')}
          </button>
        ))}
      </div>
      <section className="space-y-5 rounded-2xl border border-border/60 bg-surface-container-lowest p-6 shadow-lg sm:p-10">
        <div className="space-y-2">
          <span className="inline-block rounded-full bg-surface-container-low px-3 py-1 text-[11px] font-bold uppercase text-brand">{t('acc.reset.step', { step })}</span>
          <h1 className="text-3xl font-bold">{t(step === 1 ? 'acc.reset.title' : 'acc.reset.newTitle')}</h1>
          <p className="text-sm text-on-surface-variant">{t(step === 1 ? 'acc.reset.subtitle' : 'acc.reset.newSubtitle')}</p>
        </div>
        {step === 1 ? <RequestLinkForm onContinue={() => setStep(2)} /> : <NewPasswordForm token={token} />}
        <Link to={paths.signIn} className="flex items-center justify-center gap-2 text-xs font-semibold text-on-surface-variant">
          <Icon name="arrow_back" className="text-[16px]! rtl:-scale-x-100" />
          {t('acc.reset.back')}
        </Link>
      </section>
      <div className="flex items-center justify-between gap-3 px-2 text-sm text-on-surface-variant">
        <span>{t('acc.reset.issues')}</span>
        <Link to={paths.help} className="flex items-center gap-1.5 font-semibold text-primary"><Icon name="support_agent" className="text-[16px]!" />{t('acc.reset.dispatch')}</Link>
      </div>
    </div>
  )
}
