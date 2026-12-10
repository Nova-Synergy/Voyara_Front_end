import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { SelectField, TextareaField, Toggle } from '@/components/admin/AdminUi'
import { cn } from '@/lib/cn'
import { RULE_CATEGORIES, RULE_SCOPES, SCOPE_TARGETS, type CultureRule, type CultureRuleInput } from '../api/cultureRules'

const scopeIcons = { country: 'public', city: 'location_city', specific: 'pin_drop' } as const

const schema = z.object({
  title: z.string().trim().min(1),
  reference: z.string().trim().min(1),
  category: z.enum(RULE_CATEGORIES),
  scope: z.enum(RULE_SCOPES),
  scopeTarget: z.string().min(1),
  lastReviewed: z.string().min(1),
  authority: z.string().trim().min(1),
  fullText: z.string().trim().min(1),
  source: z.string(),
  touristSummary: z.string().trim().min(1).max(220),
  status: z.enum(['active', 'draft', 'archived']),
})

const empty: CultureRuleInput = { title: '', reference: '', category: 'photography', scope: 'country', scopeTarget: 'Egypt-wide', lastReviewed: new Date().toISOString().slice(0, 10), authority: '', fullText: '', source: '', touristSummary: '', status: 'draft' }

export function RuleForm({ rule, isSaving, error, onSubmit, onCancel }: { rule: CultureRule | null; isSaving: boolean; error?: string; onSubmit: (input: CultureRuleInput) => void; onCancel: () => void }) {
  const { t } = useTranslation()
  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm<CultureRuleInput>({ resolver: zodResolver(schema), defaultValues: rule ?? empty })
  const scope = useWatch({ control, name: 'scope' })
  const summary = useWatch({ control, name: 'touristSummary' })
  const required = t('auth.required')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input label={t('adminCulture.form.title')} error={errors.title && required} {...register('title')} />
      <div className="grid grid-cols-2 gap-3">
        <Input label={t('adminCulture.form.reference')} error={errors.reference && required} {...register('reference')} />
        <Input label={t('adminCulture.form.lastReviewed')} type="date" error={errors.lastReviewed && required} {...register('lastReviewed')} />
      </div>
      <SelectField label={t('adminCulture.form.category')} {...register('category')}>
        {RULE_CATEGORIES.map((c) => <option key={c} value={c}>{t(`adminCulture.category.${c}`)}</option>)}
      </SelectField>

      <fieldset>
        <legend className="mb-1 text-sm font-medium">{t('adminCulture.form.scope')}</legend>
        <div className="grid grid-cols-3 gap-2">
          {RULE_SCOPES.map((s) => (
            <label key={s} className={cn('flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-3 text-center text-xs font-semibold', scope === s ? 'border-brand bg-brand/5 text-brand' : 'border-border text-muted')}>
              <input type="radio" value={s} className="sr-only" {...register('scope', { onChange: () => setValue('scopeTarget', SCOPE_TARGETS[s][0]) })} />
              <Icon name={scopeIcons[s]} />
              {t(`adminCulture.scopeOption.${s}`)}
            </label>
          ))}
        </div>
        <SelectField label={t('adminCulture.form.scopeTarget')} className="mt-2" {...register('scopeTarget')}>
          {[...new Set([...SCOPE_TARGETS[scope], ...(rule && rule.scope === scope ? [rule.scopeTarget] : [])])].map((v) => <option key={v} value={v}>{v}</option>)}
        </SelectField>
      </fieldset>

      <TextareaField label={t('adminCulture.form.fullText')} className="min-h-32" error={errors.fullText && required} {...register('fullText')} />
      <Input label={t('adminCulture.form.authority')} error={errors.authority && required} {...register('authority')} />
      <Input label={t('adminCulture.form.source')} {...register('source')} />
      <div>
        <TextareaField label={t('adminCulture.form.summary')} maxLength={220} error={errors.touristSummary && required} {...register('touristSummary')} />
        <p className="mt-1 flex justify-between text-xs text-muted"><span>{t('adminCulture.form.summaryHint')}</span><span>{summary?.length ?? 0}/220</span></p>
      </div>
      <Controller
        control={control}
        name="status"
        render={({ field }) => (
          <Toggle checked={field.value === 'active'} onChange={(on) => field.onChange(on ? 'active' : 'draft')} label={t('adminCulture.form.publishing')} description={field.value === 'archived' ? t('adminCulture.status.archived') : t(field.value === 'active' ? 'adminCulture.form.live' : 'adminCulture.form.notLive')} />
        )}
      />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" variant="secondary" isLoading={isSaving}><Icon name="save" className="me-1 align-middle text-[18px]!" />{t('adminCulture.form.save')}</Button>
        <Button variant="outline" onClick={onCancel}>{t('adminUi.cancel')}</Button>
      </div>
    </form>
  )
}
