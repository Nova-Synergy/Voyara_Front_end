import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { budgets, interests } from '../interests'
import type { Budget } from '../types'

export function InterestPicker({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const { t } = useTranslation()
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id])
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {interests.map((interest) => {
        const isOn = value.includes(interest.id)
        return (
          <button key={interest.id} type="button" aria-pressed={isOn} onClick={() => toggle(interest.id)}
            className={cn('flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-start text-xs font-semibold transition', isOn ? 'bg-primary-container text-white' : 'bg-surface-container-high text-on-surface')}>
            <Icon name={interest.icon} className={cn('text-[18px]!', !isOn && 'text-brand')} />
            <span className="flex-1">{t(`acc.interests.${interest.id}`)}</span>
            <Icon name={isOn ? 'check' : 'add'} className="text-[16px]!" />
          </button>
        )
      })}
    </div>
  )
}

export function BudgetPicker({ value, onChange }: { value: Budget; onChange: (value: Budget) => void }) {
  const { t } = useTranslation()
  return (
    <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-container p-1">
      {budgets.map((budget) => (
        <button key={budget.id} type="button" aria-pressed={value === budget.id} onClick={() => onChange(budget.id)}
          className={cn('flex flex-col items-center gap-1 rounded-lg px-2 py-2.5 text-xs font-semibold', value === budget.id ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface')}>
          <Icon name={budget.icon} className="text-[18px]!" />
          <span>{t(`acc.budget.${budget.id}`)} <bdi>({budget.symbol})</bdi></span>
        </button>
      ))}
    </div>
  )
}
