import { useState } from 'react'
import { Button, Input, TextareaField } from '@/components/admin/AdminUi'
import type { CityReference, CityTransportCreate, CityTransportDetails, CityTransportUpdate, TransportTypeReference } from '../api/transportationLive'

type Values = CityTransportCreate
const empty: Values = { cityId: '', transportTypeId: 1, description: '', approxCost: 0, currency: 'EGP', operatingHours: '', safetyInfo: '' }

export function LiveTransitForm({ entry, types, cities, saving, error, onSave, onCancel }: { entry: CityTransportDetails | null; types: TransportTypeReference[]; cities: CityReference[]; saving: boolean; error?: string; onSave: (input: CityTransportCreate | CityTransportUpdate) => void; onCancel: () => void }) {
  const [values, setValues] = useState<Values>(entry ? { cityId: entry.cityId, transportTypeId: entry.transportTypeId, description: entry.description, approxCost: entry.approxCost, currency: entry.currency, operatingHours: entry.operatingHours, safetyInfo: entry.safetyInfo } : empty)
  const [validation, setValidation] = useState('')
  const change = <K extends keyof Values>(key: K, value: Values[K]) => setValues((old) => ({ ...old, [key]: value }))
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!entry && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(values.cityId)) { setValidation('Enter a valid city ID.'); return }
    if (!values.description.trim() || !values.operatingHours.trim() || !/^[A-Za-z]{3}$/.test(values.currency) || values.approxCost < 0 || !Number.isInteger(values.transportTypeId) || values.transportTypeId < 1) { setValidation('Check required fields, currency code, cost, and transport type ID.'); return }
    setValidation('')
    const { cityId: _cityId, transportTypeId: _typeId, ...update } = values
    onSave(entry ? update : values)
  }
  return <form onSubmit={submit} className="space-y-4" noValidate>
    {!entry && <><label className="block text-sm font-medium">City<select className="mt-1 w-full rounded-lg border border-border bg-surface-container-lowest px-3 py-2 text-ink" value={values.cityId} onChange={(e) => change('cityId', e.target.value)} required>
        <option value="">Choose city ID</option>{cities.map((city) => <option key={city.id} value={city.id}>{city.id} (country {city.countryId})</option>)}
      </select></label>
      <label className="block text-sm font-medium">Transport type<select className="mt-1 w-full rounded-lg border border-border bg-surface-container-lowest px-3 py-2 text-ink" value={values.transportTypeId} onChange={(e) => change('transportTypeId', Number(e.target.value))} required>
        {types.map((type) => <option key={type.id} value={type.id}>{type.name} ({type.code})</option>)}
      </select></label></>}
    {entry && <p className="text-xs text-muted">City {entry.cityId} · {entry.transportTypeName} (type {entry.transportTypeId})</p>}
    <TextareaField label="Description" value={values.description} onChange={(e) => change('description', e.target.value)} maxLength={2000} required />
    <div className="grid grid-cols-2 gap-3"><Input label="Approximate cost" type="number" min={0} step="0.01" value={values.approxCost} onChange={(e) => change('approxCost', Number(e.target.value))} required />
      <Input label="Currency (ISO 4217)" value={values.currency} maxLength={3} onChange={(e) => change('currency', e.target.value.toUpperCase())} required /></div>
    <Input label="Operating hours" value={values.operatingHours} maxLength={200} onChange={(e) => change('operatingHours', e.target.value)} required />
    <TextareaField label="Safety information" value={values.safetyInfo} maxLength={2000} onChange={(e) => change('safetyInfo', e.target.value)} />
    {(validation || error) && <p role="alert" className="text-sm text-danger">{validation || error}</p>}
    <div className="flex gap-2"><Button type="submit" variant="secondary" isLoading={saving}>Save</Button><Button variant="outline" onClick={onCancel}>Cancel</Button></div>
  </form>
}
