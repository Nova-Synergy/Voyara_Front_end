import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { getErrorMessage } from '@/api/errors'
import type { Blueprint, Step } from '../assistantTypes'
import { isComplete } from '../flow'

interface Props {
  blueprint: Blueprint
  isGenerating: boolean
  error: unknown
  onEdit: (step: Exclude<Step, 'done'>) => void
  onGenerate: () => void
}

export function BlueprintPanel({ blueprint, isGenerating, error, onEdit, onGenerate }: Props) {
  const { t } = useTranslation()
  const label = (value: string) => t(`assistant.chips.${value}`)

  const rows: Array<{ field: string; step: Exclude<Step, 'done'>; icon: string; tone: string; value: string }> = [
    { field: 'destination', step: 'destination', icon: 'location_on', tone: 'text-primary', value: blueprint.destination },
    { field: 'duration', step: 'days', icon: 'calendar_today', tone: 'text-secondary', value: blueprint.days ? t('assistant.daysValue', { count: blueprint.days }) : '' },
    { field: 'interests', step: 'interests', icon: 'museum', tone: 'text-tertiary', value: blueprint.interests.map(label).join(', ') },
    { field: 'pace', step: 'style', icon: 'pace', tone: 'text-secondary', value: blueprint.pace ? label(blueprint.pace) : '' },
    { field: 'transit', step: 'style', icon: 'directions_car', tone: 'text-primary', value: blueprint.transit.map(label).join(' + ') },
    { field: 'budget', step: 'budget', icon: 'payments', tone: 'text-tertiary', value: blueprint.budget ? label(blueprint.budget) : '' },
  ]

  return (
    <aside aria-label={t('assistant.preview')} className="flex flex-col gap-4 lg:sticky lg:top-20 lg:col-span-5">
      <div className="flex flex-col rounded-2xl bg-surface-container-lowest p-4 shadow-sm md:p-6">
        <div className="mb-3 flex items-start justify-between pb-2">
          <div>
            <p className="text-label-sm uppercase tracking-wider text-secondary">{t('assistant.livePreview')}</p>
            <h2 className="text-headline-sm text-on-surface">{t('assistant.blueprint')}</h2>
            <p className="text-body-md text-on-surface-variant">{t('assistant.blueprintHint')}</p>
          </div>
          <span aria-hidden="true" className="flex rounded-lg bg-surface-container p-2 text-secondary"><Icon name="route" className="text-[22px]!" /></span>
        </div>

        <ul className="mb-5 flex flex-col gap-1">
          {rows.map((row) => (
            <li key={row.field} className="flex items-center justify-between gap-2 rounded-xl bg-surface-container-low p-2.5 transition-colors hover:bg-surface-container">
              <div className="flex min-w-0 items-center gap-3">
                <Icon name={row.icon} className={`text-[20px]! ${row.tone}`} />
                <div className="min-w-0">
                  <p className="text-label-sm text-outline">{t(`assistant.fields.${row.field}`)}</p>
                  <p dir="auto" className="truncate text-body-md-medium text-on-surface">{row.value || <span className="text-outline">{t('assistant.notSet')}</span>}</p>
                </div>
              </div>
              <button type="button" onClick={() => onEdit(row.step)} aria-label={t('assistant.edit', { field: t(`assistant.fields.${row.field}`) })} className="flex size-8 shrink-0 items-center justify-center rounded-lg text-outline transition-colors hover:bg-surface-container-high hover:text-primary">
                <Icon name="edit" className="text-[18px]!" />
              </button>
            </li>
          ))}
        </ul>

        {blueprint.destination && (
          <div className="relative mb-4 flex h-24 items-end overflow-hidden rounded-xl bg-linear-to-br from-secondary to-primary-container p-3 text-on-primary">
            <Icon name="map" className="absolute end-3 top-2 text-[56px]! opacity-20" />
            <span dir="auto" className="relative text-label-sm">{t('assistant.corridor', { name: blueprint.destination })}</span>
          </div>
        )}

        {error !== null && error !== undefined && <p role="alert" className="mb-3 text-sm text-danger">{getErrorMessage(error, t('common.error'))}</p>}
        <SubmitButton type="button" icon="east" disabled={!isComplete(blueprint)} isLoading={isGenerating} onClick={onGenerate} className="h-12 text-headline-sm">
          {t('assistant.generate')}
        </SubmitButton>
        <p className="mt-2.5 text-center text-code-sm text-outline">{isComplete(blueprint) ? t('assistant.generateHint') : t('assistant.generateLocked')}</p>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-surface-container-low p-4 text-on-surface">
        <Icon name="verified_user" className="text-[24px]! text-secondary" />
        <div className="min-w-0">
          <p className="text-label-md text-on-surface">{t('assistant.verifiedTitle')}</p>
          <p className="text-body-md text-on-surface-variant">{t('assistant.verifiedText')}</p>
        </div>
      </div>
    </aside>
  )
}
