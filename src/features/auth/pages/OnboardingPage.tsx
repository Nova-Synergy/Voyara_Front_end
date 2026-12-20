import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { getErrorMessage } from '@/api/errors'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { BudgetPicker, InterestPicker } from '@/features/profile/components/PreferencePickers'
import { useSavePreferences } from '@/features/profile/hooks/useProfile'
import type { Budget } from '@/features/profile/types'
import { paths } from '@/routes/paths'

export function OnboardingPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [selected, setSelected] = useState<string[]>([])
  const [budget, setBudget] = useState<Budget>('moderate')
  const mutation = useSavePreferences()

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        mutation.mutate({ interests: selected, budget }, { onSuccess: () => void navigate(paths.home) })
      }}
      className="mx-auto max-w-[608px] space-y-6 rounded-2xl border border-border/60 bg-surface-container-lowest p-6 shadow-xl sm:p-10"
    >
      <PageBackground />
      <div className="space-y-2">
        <div className="flex justify-between text-[11px] font-bold text-on-surface-variant">
          <span className="flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-1 uppercase"><Icon name="tune" className="text-[14px]! text-brand" />{t('acc.onboarding.step')}</span>
          <span>{t('acc.onboarding.complete')}</span>
        </div>
        <div className="h-1.5 rounded-full bg-primary-container" />
      </div>
      <div>
        <h1 className="text-3xl font-bold">{t('acc.onboarding.title')}</h1>
        <p className="mt-1 text-sm text-on-surface-variant">{t('acc.onboarding.subtitle')}</p>
      </div>
      <fieldset>
        <legend className="mb-2 text-xs font-semibold">{t('acc.onboarding.interests')}</legend>
        <InterestPicker value={selected} onChange={setSelected} />
      </fieldset>
      <fieldset>
        <legend className="text-xs font-semibold">{t('acc.onboarding.budget')}</legend>
        <p className="mb-2 text-sm text-on-surface-variant">{t('acc.onboarding.budgetHint')}</p>
        <BudgetPicker value={budget} onChange={setBudget} />
      </fieldset>
      {mutation.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(mutation.error, t('common.error'))}</p>}
      {selected.length === 0 && <p className="text-xs text-on-surface-variant">{t('acc.onboarding.pickOne')}</p>}
      <div className="flex items-center justify-between">
        <Link to={paths.home} className="px-4 text-xs font-semibold text-on-surface-variant">{t('acc.onboarding.skip')}</Link>
        <SubmitButton disabled={selected.length === 0} isLoading={mutation.isPending} className="px-7 text-sm">{t('acc.onboarding.finish')}</SubmitButton>
      </div>
      <p className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-on-surface-variant"><Icon name="verified_user" className="text-[14px]! text-brand" />{t('acc.onboarding.later')}</p>
    </form>
  )
}
