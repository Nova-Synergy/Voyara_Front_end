import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { SelectField, Toggle } from '@/components/admin/AdminUi'
import type { AiConfig } from '../api/ai'

const schema = z.object({
  maxMessagesPerSession: z.number('required').int().min(5).max(100),
  rateLimitPerIp: z.number('required').int().min(10).max(300),
  fairPriceVision: z.boolean(),
  emergencyAutoEscalation: z.boolean(),
  multilingualFallback: z.boolean(),
  retentionDays: z.union([z.literal(30), z.literal(60), z.literal(90)]),
})

const toggles = ['fairPriceVision', 'emergencyAutoEscalation', 'multilingualFallback'] as const

export function AiConfigForm({ config, isSaving, saved, error, onSubmit }: { config: AiConfig; isSaving: boolean; saved: boolean; error?: string; onSubmit: (config: AiConfig) => void }) {
  const { t } = useTranslation()
  const { register, control, handleSubmit, formState: { errors } } = useForm<AiConfig>({ resolver: zodResolver(schema), defaultValues: config })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-6" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Input label={t('adminAi.config.maxMessages')} type="number" min={5} max={100} error={errors.maxMessagesPerSession && t('adminAi.config.range', { min: 5, max: 100 })} {...register('maxMessagesPerSession', { valueAsNumber: true })} />
          <p className="mt-1 text-xs text-muted">{t('adminAi.config.maxMessagesHint')}</p>
        </div>
        <div>
          <Input label={t('adminAi.config.rateLimit')} type="number" min={10} max={300} error={errors.rateLimitPerIp && t('adminAi.config.range', { min: 10, max: 300 })} {...register('rateLimitPerIp', { valueAsNumber: true })} />
          <p className="mt-1 text-xs text-muted">{t('adminAi.config.rateLimitHint')}</p>
        </div>
      </div>
      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-bold">{t('adminAi.config.switches')}</legend>
        {toggles.map((name) => (
          <Controller key={name} control={control} name={name} render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label={t(`adminAi.config.${name}`)} description={t(`adminAi.config.${name}Hint`)} />} />
        ))}
      </fieldset>
      <SelectField label={t('adminAi.config.retention')} {...register('retentionDays', { valueAsNumber: true })}>
        {([30, 60, 90] as const).map((d) => <option key={d} value={d}>{t(`adminAi.config.retention${d}`)}</option>)}
      </SelectField>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex items-center gap-3">
        <Button type="submit" variant="secondary" isLoading={isSaving}><Icon name="save" className="me-1 align-middle text-[18px]!" />{t('adminAi.config.apply')}</Button>
        {saved && <span role="status" className="text-sm text-success">{t('adminAi.config.saved')}</span>}
      </div>
    </form>
  )
}
