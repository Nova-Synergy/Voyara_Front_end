import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getErrorMessage, UserFacingError } from '@/api/errors'
import {
  Badge, Button, Dialog, IconButton, Input, PageHeader, QueryBoundary, SelectField, TableCard, Tabs, tdClass, thClass, Toggle,
} from '@/components/admin/AdminUi'
import {
  categoriesAdminApi, categoryLabel, citiesAdminApi, cityLabel, countriesAdminApi,
  type Category, type City, type Country,
} from '../api/catalog'

type Kind = 'countries' | 'cities' | 'categories'
type Editing =
  | { kind: 'countries'; item: Country | null }
  | { kind: 'cities'; item: City | null }
  | { kind: 'categories'; item: Category | null }

const countryName = (isoCode: string, language: string) => {
  try {
    return new Intl.DisplayNames([language], { type: 'region' }).of(isoCode) ?? isoCode
  } catch {
    return isoCode
  }
}

/** Countries, cities and categories from the admin API. The API has no delete: entries are activated or deactivated. */
export function LiveTaxonomyPage() {
  const { t, i18n } = useTranslation()
  const queryClient = useQueryClient()
  const [kind, setKind] = useState<Kind>('cities')
  const [editing, setEditing] = useState<Editing | null>(null)

  const countries = useQuery({ queryKey: ['admin', 'countries'], queryFn: countriesAdminApi.list })
  const cities = useQuery({ queryKey: ['admin', 'cities'], queryFn: citiesAdminApi.list })
  const categories = useQuery({ queryKey: ['admin', 'categories'], queryFn: categoriesAdminApi.list })

  const toggle = useMutation({
    mutationFn: (run: () => Promise<unknown>) => run(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  })

  const countryOf = (id: number) => countries.data?.find((item) => item.id === id)

  const row = (key: string | number, cells: string[], isActive: boolean, onEdit: () => void, onToggle: () => Promise<unknown>) => (
    <tr key={key} className="hover:bg-sand/60">
      {cells.map((cell, index) => <td key={index} className={`${tdClass} ${index === 0 ? 'font-semibold' : ''}`}>{cell}</td>)}
      <td className={tdClass}><Badge tone={isActive ? 'success' : 'neutral'}>{isActive ? 'Active' : 'Inactive'}</Badge></td>
      <td className={tdClass}>
        <div className="flex gap-1">
          <IconButton icon="edit" label="Edit" onClick={onEdit} />
          <IconButton icon={isActive ? 'toggle_on' : 'toggle_off'} label={isActive ? 'Deactivate' : 'Activate'} disabled={toggle.isPending} onClick={() => toggle.mutate(onToggle)} />
        </div>
      </td>
    </tr>
  )

  const table = (columns: string[], rows: React.ReactNode) => (
    <table className="w-full min-w-[40rem]">
      <thead className="border-b border-border bg-sand">
        <tr>{[...columns, t('adminUi.status'), t('adminUi.actions')].map((column) => <th key={column} className={thClass}>{column}</th>)}</tr>
      </thead>
      <tbody className="divide-y divide-border">{rows}</tbody>
    </table>
  )

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Master data"
        title="Taxonomy"
        subtitle="Countries, cities and destination categories used across the catalog."
        actions={<Button onClick={() => setEditing({ kind, item: null })}>Add {kind === 'countries' ? 'country' : kind === 'cities' ? 'city' : 'category'}</Button>}
      />

      <div className="mb-4">
        <Tabs<Kind>
          value={kind}
          onChange={setKind}
          items={[
            { key: 'countries', label: 'Countries', count: countries.data?.length },
            { key: 'cities', label: 'Cities', count: cities.data?.length },
            { key: 'categories', label: 'Categories', count: categories.data?.length },
          ]}
        />
      </div>

      {toggle.isError && <p role="alert" className="mb-4 rounded-lg bg-danger/10 px-4 py-2 text-sm text-danger">{getErrorMessage(toggle.error, t('common.error'))}</p>}

      <TableCard>
        {kind === 'countries' && (
          <QueryBoundary query={countries} isEmpty={(d) => d.length === 0}>
            {(data) => table(['Country', 'ISO', 'Currency', 'Time zone'], data.map((item) => row(
              item.id,
              [countryName(item.isoCode, i18n.language), item.isoCode, item.defaultCurrency, item.timeZone],
              item.isActive,
              () => setEditing({ kind: 'countries', item }),
              () => countriesAdminApi.setActive(item.id, !item.isActive),
            )))}
          </QueryBoundary>
        )}
        {kind === 'cities' && (
          <QueryBoundary query={cities} isEmpty={(d) => d.length === 0}>
            {(data) => table(['City', 'Country', 'Coordinates'], data.map((item) => {
              const country = countryOf(item.countryId)
              return row(
                item.id,
                [cityLabel(item), country ? countryName(country.isoCode, i18n.language) : '—', `${item.latitude}, ${item.longitude}`],
                item.isActive,
                () => setEditing({ kind: 'cities', item }),
                () => citiesAdminApi.setActive(item.id, !item.isActive),
              )
            }))}
          </QueryBoundary>
        )}
        {kind === 'categories' && (
          <QueryBoundary query={categories} isEmpty={(d) => d.length === 0}>
            {(data) => table(['Category', 'Code', 'Icon'], data.map((item) => row(
              item.id,
              [categoryLabel(item), item.code, item.icon],
              item.isActive,
              () => setEditing({ kind: 'categories', item }),
              () => categoriesAdminApi.setActive(item.id, !item.isActive),
            )))}
          </QueryBoundary>
        )}
      </TableCard>

      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing?.item ? 'Edit entry' : 'New entry'}>
        {editing && <EntryForm key={`${editing.kind}-${editing.item?.id ?? 'new'}`} editing={editing} countries={countries.data ?? []} onDone={() => setEditing(null)} />}
      </Dialog>
    </div>
  )
}

function EntryForm({ editing, countries, onDone }: { editing: Editing; countries: Country[]; onDone: () => void }) {
  const { t, i18n } = useTranslation()
  const queryClient = useQueryClient()
  const country = editing.kind === 'countries' ? editing.item : null
  const city = editing.kind === 'cities' ? editing.item : null
  const category = editing.kind === 'categories' ? editing.item : null

  const [form, setForm] = useState({
    isoCode: country?.isoCode ?? '',
    currency: country?.defaultCurrency ?? '',
    timeZone: country?.timeZone ?? '',
    countryId: String(city?.countryId ?? countries[0]?.id ?? ''),
    latitude: String(city?.latitude ?? ''),
    longitude: String(city?.longitude ?? ''),
    code: category?.code ?? '',
    icon: category?.icon ?? '',
    isActive: category?.isActive ?? true,
  })
  const set = (patch: Partial<typeof form>) => setForm((current) => ({ ...current, ...patch }))

  const save = useMutation({
    mutationFn: async () => {
      if (editing.kind === 'countries') {
        const input = { defaultCurrency: form.currency.trim().toUpperCase(), timeZone: form.timeZone.trim() }
        if (country) await countriesAdminApi.update(country.id, input)
        else await countriesAdminApi.create({ isoCode: form.isoCode.trim().toUpperCase(), ...input })
      } else if (editing.kind === 'cities') {
        const point = { latitude: Number(form.latitude), longitude: Number(form.longitude) }
        if (form.latitude.trim() === '' || form.longitude.trim() === '') throw new UserFacingError('Latitude and longitude are required.')
        if (city) await citiesAdminApi.update(city.id, point)
        else await citiesAdminApi.create({ countryId: Number(form.countryId), ...point })
      } else if (category) {
        await categoriesAdminApi.update(category.id, { icon: form.icon.trim(), isActive: form.isActive })
      } else {
        await categoriesAdminApi.create({ code: form.code.trim(), icon: form.icon.trim(), isActive: form.isActive })
      }
    },
    onSuccess: onDone,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate()
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {editing.kind === 'countries' && (
        <>
          <Input label="ISO code (2 letters)" maxLength={2} disabled={country !== null} value={form.isoCode} onChange={(e) => set({ isoCode: e.target.value })} />
          <Input label="Default currency (3 letters)" maxLength={3} value={form.currency} onChange={(e) => set({ currency: e.target.value })} />
          <Input label="Time zone (e.g. Africa/Cairo)" maxLength={64} value={form.timeZone} onChange={(e) => set({ timeZone: e.target.value })} />
        </>
      )}
      {editing.kind === 'cities' && (
        <>
          <SelectField label="Country" disabled={city !== null} value={form.countryId} onChange={(e) => set({ countryId: e.target.value })}>
            {countries.map((item) => <option key={item.id} value={item.id}>{countryName(item.isoCode, i18n.language)}</option>)}
          </SelectField>
          <Input label="Latitude" type="number" step="any" value={form.latitude} onChange={(e) => set({ latitude: e.target.value })} />
          <Input label="Longitude" type="number" step="any" value={form.longitude} onChange={(e) => set({ longitude: e.target.value })} />
        </>
      )}
      {editing.kind === 'categories' && (
        <>
          <Input label="Code (e.g. museum)" maxLength={50} disabled={category !== null} value={form.code} onChange={(e) => set({ code: e.target.value })} />
          <Input label="Icon" maxLength={200} value={form.icon} onChange={(e) => set({ icon: e.target.value })} />
          <Toggle label="Active" checked={form.isActive} onChange={(isActive) => set({ isActive })} />
        </>
      )}
      {save.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(save.error, t('common.error'))}</p>}
      <Button type="submit" variant="secondary" isLoading={save.isPending}>Save</Button>
    </form>
  )
}
