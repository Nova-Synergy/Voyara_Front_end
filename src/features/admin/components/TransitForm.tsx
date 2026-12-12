import { zodResolver } from '@hookform/resolvers/zod'
import { useFieldArray, useForm, Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button, Icon, Input, SelectField, TextareaField, Toggle } from '@/components/admin/AdminUi'
import { USE_MOCKS } from '@/lib/mock'
import { TRANSIT_CITIES, TRANSIT_TYPES, type TransitEntry, type TransitInput } from '../api/transportation'

// The API stores type, city, description, one cost, hours and safety notes. The other fields exist in sample data only,
// so with the real API they are hidden instead of being silently thrown away. It has no boat or private-transfer type.
const SUPPORTED_TYPES = TRANSIT_TYPES.filter((type) => USE_MOCKS || (type !== 'boat' && type !== 'private'))
const sampleOnlyText = USE_MOCKS ? z.string().trim().min(1, 'required') : z.string()

const schema = z
  .object({
    name: sampleOnlyText,
    type: z.enum(TRANSIT_TYPES),
    city: z.enum(TRANSIT_CITIES),
    zoneDetail: z.string(),
    description: USE_MOCKS ? z.string() : z.string().trim().min(1, 'required'),
    minRate: z.number('required').min(0),
    maxRate: z.number('required').min(0),
    unit: sampleOnlyText,
    hours: z.string().trim().min(1, 'required'),
    nodes: z.array(z.object({ value: z.string() })),
    notes: z.string(),
    active: z.boolean(),
  })
  .refine((v) => !USE_MOCKS || v.maxRate >= v.minRate, { path: ['maxRate'], message: 'maxRate' })

type FormValues = z.infer<typeof schema>

const empty: FormValues = { name: '', type: 'metro', city: 'cairo', zoneDetail: '', description: '', minRate: 0, maxRate: 0, unit: '', hours: '', nodes: [], notes: '', active: true }

const toForm = (e: TransitEntry): FormValues => ({ ...e, nodes: e.nodes.map((value) => ({ value })) })

export function TransitForm({ entry, isSaving, error, onSubmit, onCancel }: { entry: TransitEntry | null; isSaving: boolean; error?: string; onSubmit: (input: TransitInput) => void; onCancel: () => void }) {
  const { t } = useTranslation()
  const { register, control, handleSubmit, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: entry ? toForm(entry) : empty })
  const nodes = useFieldArray({ control, name: 'nodes' })
  const err = (key: keyof FormValues) => (errors[key] ? t(errors[key]?.message === 'maxRate' ? 'adminTransport.maxRateError' : 'auth.required') : undefined)

  return (
    <form
      onSubmit={handleSubmit((v) => onSubmit({ ...v, nodes: v.nodes.map((n) => n.value.trim()).filter(Boolean) }))}
      className="space-y-4"
      noValidate
    >
      {USE_MOCKS && <Input label={t('adminTransport.form.name')} error={err('name')} {...register('name')} />}
      {!USE_MOCKS && entry && <p className="text-xs text-muted">The type and city of an existing entry cannot be changed.</p>}
      <div className="grid grid-cols-2 gap-3">
        {/* A locked select is made inert with CSS: `disabled` would drop its value from the form */}
        <SelectField label={t('adminTransport.form.type')} className={!USE_MOCKS && entry ? 'pointer-events-none opacity-60' : ''} tabIndex={!USE_MOCKS && entry ? -1 : undefined} {...register('type')}>
          {SUPPORTED_TYPES.map((v) => <option key={v} value={v}>{t(`adminTransport.type.${v}`)}</option>)}
        </SelectField>
        <SelectField label={t('adminTransport.form.city')} className={!USE_MOCKS && entry ? 'pointer-events-none opacity-60' : ''} tabIndex={!USE_MOCKS && entry ? -1 : undefined} {...register('city')}>
          {TRANSIT_CITIES.map((v) => <option key={v} value={v}>{t(`adminTransport.city.${v}`)}</option>)}
        </SelectField>
      </div>
      {USE_MOCKS && <Input label={t('adminTransport.form.zoneDetail')} {...register('zoneDetail')} />}
      <TextareaField label={t('adminTransport.form.description')} error={err('description')} {...register('description')} />
      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-medium">{t('adminTransport.form.cost')}</legend>
        <div className={USE_MOCKS ? 'grid grid-cols-3 gap-3' : ''}>
          <Input label={USE_MOCKS ? t('adminTransport.form.min') : 'Approximate cost'} type="number" min={0} step="any" error={err('minRate')} {...register('minRate', { valueAsNumber: true })} />
          {USE_MOCKS && <Input label={t('adminTransport.form.max')} type="number" min={0} step="any" error={err('maxRate')} {...register('maxRate', { valueAsNumber: true })} />}
          {USE_MOCKS && <Input label={t('adminTransport.form.unit')} error={err('unit')} {...register('unit')} />}
        </div>
      </fieldset>
      <Input label={t('adminTransport.form.hours')} error={err('hours')} {...register('hours')} />

      {USE_MOCKS && <fieldset className="space-y-2">
        <legend className="mb-1 flex w-full items-center justify-between text-sm font-medium">
          {t('adminTransport.form.nodes')}
          <span className="text-xs text-muted">{t('adminTransport.nodesCount', { count: nodes.fields.length })}</span>
        </legend>
        {nodes.fields.map((field, index) => (
          <div key={field.id} className="flex items-center gap-2">
            <input aria-label={t('adminTransport.form.node', { n: index + 1 })} className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-brand" {...register(`nodes.${index}.value`)} />
            <button type="button" aria-label={t('adminUi.delete')} onClick={() => nodes.remove(index)} className="text-muted hover:text-danger"><Icon name="close" /></button>
          </div>
        ))}
        <button type="button" onClick={() => nodes.append({ value: '' })} className="flex items-center gap-1 text-sm font-semibold text-brand">
          <Icon name="add_circle" className="text-[18px]!" />{t('adminTransport.form.addNode')}
        </button>
      </fieldset>}

      <TextareaField label={t('adminTransport.form.notes')} {...register('notes')} />
      {USE_MOCKS && <Controller control={control} name="active" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label={t('adminTransport.form.active')} description={t('adminTransport.form.activeHint')} />} />}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" variant="secondary" isLoading={isSaving}><Icon name="save" className="me-1 align-middle text-[18px]!" />{t('adminTransport.form.save')}</Button>
        <Button variant="outline" onClick={onCancel}>{t('adminUi.cancel')}</Button>
      </div>
    </form>
  )
}
