import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getErrorMessage } from '@/api/errors'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { useSavePreferences } from '../hooks/useProfile'
import type { Preferences } from '../types'
import { BudgetPicker, InterestPicker } from './PreferencePickers'

export function PreferencesTab({ preferences }: { preferences: Preferences }) {
  const { t } = useTranslation()
  const [value, setValue] = useState(preferences)
  const mutation = useSavePreferences()
  const change = (next: Preferences) => {
    mutation.reset()
    setValue(next)
  }

  return (
    <form onSubmit={(event) => { event.preventDefault(); mutation.mutate(value) }} className="space-y-5">
      <div>
        <h2 className="text-lg font-bold">{t('acc.profile.styles')}</h2>
        <p className="text-sm text-on-surface-variant">{t('acc.profile.stylesHint')}</p>
      </div>
      <InterestPicker value={value.interests} onChange={(interests) => change({ ...value, interests })} />
      <p className="text-xs font-semibold">{t('acc.profile.spend')}</p>
      <BudgetPicker value={value.budget} onChange={(budget) => change({ ...value, budget })} />
      <div className="flex flex-wrap items-center justify-end gap-3">
        {mutation.isSuccess && <p role="status" className="text-sm text-brand">{t('acc.saved')}</p>}
        {mutation.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(mutation.error, t('common.error'))}</p>}
        <SubmitButton icon="check_circle" className="px-8 text-sm" isLoading={mutation.isPending}>{t('acc.profile.savePreferences')}</SubmitButton>
      </div>
    </form>
  )
}
