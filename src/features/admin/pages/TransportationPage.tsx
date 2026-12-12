import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Badge, Button, Dialog, FilterBar, Icon, IconButton, PageHeader, QueryBoundary, SearchBox, SelectField, StatCard, TableCard, Tabs, tdClass, thClass,
} from '@/components/admin/AdminUi'
import { getErrorMessage } from '@/api/errors'
import { downloadCsv } from '@/lib/download'
import { formatNumber } from '@/lib/format'
import { USE_MOCKS } from '@/lib/mock'
import { TRANSIT_CITIES, TRANSIT_TYPES, type TransitCity, type TransitEntry, type TransitType } from '../api/transportation'
import { TransitForm } from '../components/TransitForm'
import { useSaveTransit, useTransportation } from '../hooks/useTransportation'
import { LiveTransportationPage } from './LiveTransportationPage'

const typeIcons: Record<TransitType, string> = { metro: 'train', bus: 'directions_bus', taxi: 'local_taxi', rideHail: 'local_taxi', boat: 'sailing', private: 'airport_shuttle', tram: 'tram' }
type StatusFilter = 'all' | 'active' | 'inactive'

export function TransportationPage() {
  return USE_MOCKS ? <MockTransportationPage /> : <LiveTransportationPage />
}

function MockTransportationPage() {
  const { t } = useTranslation()
  const query = useTransportation()
  const save = useSaveTransit()
  const [city, setCity] = useState<TransitCity | ''>('')
  const [type, setType] = useState<TransitType | ''>('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<TransitEntry | 'new' | null>(null)
  const [error, setError] = useState<string>()

  const all = query.data ?? []
  const stats = {
    active: all.filter((e) => e.active).length,
    cities: new Set(all.map((e) => e.city)).size,
    nodes: all.reduce((sum, e) => sum + e.nodes.length, 0),
  }
  const rows = all.filter((e) => {
    const q = search.trim().toLowerCase()
    return (!city || e.city === city) && (!type || e.type === type) && (status === 'all' || (status === 'active') === e.active) && (!q || [e.name, e.zoneDetail, e.description].some((v) => v.toLowerCase().includes(q)))
  })

  const close = () => { setEditing(null); setError(undefined) }
  const open = (target: TransitEntry | 'new') => { setError(undefined); setEditing(target) }

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow={t('adminTransport.eyebrow')}
        title={t('adminTransport.title')}
        subtitle={t('adminTransport.subtitle')}
        actions={
          <>
            <Button variant="outline" disabled={all.length === 0} onClick={() => downloadCsv('transportation.csv', all.map((e) => ({ id: e.id, name: e.name, type: e.type, city: e.city, min: e.minRate, max: e.maxRate, unit: e.unit, hours: e.hours, active: e.active })))}>
              <Icon name="file_download" className="me-1 align-middle text-[18px]!" />{t('adminTransport.export')}
            </Button>
            <Button onClick={() => open('new')}><Icon name="add" className="me-1 align-middle text-[18px]!" />{t('adminTransport.new')}</Button>
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="commute" label={t('adminTransport.stat.active')} value={stats.active} hint={t('adminTransport.stat.registered', { count: all.length })} />
        <StatCard icon="map" label={t('adminTransport.stat.coverage')} value={stats.cities} hint={t('adminTransport.stat.governorates')} />
        <StatCard icon="price_change" label={t('adminTransport.stat.tariff')} value="100%" hint={t('adminTransport.stat.regulated')} />
        <StatCard icon="hub" label={t('adminTransport.stat.nodes')} value={formatNumber(stats.nodes)} hint={t('adminTransport.stat.docks')} />
      </div>

      <FilterBar>
        <SelectField label={t('adminTransport.form.city')} value={city} onChange={(e) => setCity(e.target.value as TransitCity | '')}>
          <option value="">{t('adminTransport.allCities')}</option>
          {TRANSIT_CITIES.map((v) => <option key={v} value={v}>{t(`adminTransport.city.${v}`)}</option>)}
        </SelectField>
        <SelectField label={t('adminTransport.form.type')} value={type} onChange={(e) => setType(e.target.value as TransitType | '')}>
          <option value="">{t('adminTransport.allTypes')}</option>
          {TRANSIT_TYPES.map((v) => <option key={v} value={v}>{t(`adminTransport.type.${v}`)}</option>)}
        </SelectField>
        <Tabs items={(['all', 'active', 'inactive'] as const).map((k) => ({ key: k, label: t(`adminTransport.statusFilter.${k}`) }))} value={status} onChange={setStatus} />
        <SearchBox label={t('adminTransport.search')} value={search} onChange={(e) => setSearch(e.target.value)} />
      </FilterBar>

      <TableCard>
        <QueryBoundary query={query} isEmpty={() => rows.length === 0}>
          {() => (
            <>
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <h2 className="flex items-center gap-2 font-bold"><Icon name="directions_transit" className="text-brand" />{t('adminTransport.registry')}</h2>
                <span className="text-xs text-muted">{t('adminTransport.entries', { count: rows.length })}</span>
              </div>
              <table className="w-full min-w-[52rem]">
                <thead className="border-b border-border bg-sand">
                  <tr>
                    {(['system', 'zone', 'tariff', 'schedule'] as const).map((c) => <th key={c} className={thClass}>{t(`adminTransport.col.${c}`)}</th>)}
                    <th className={thClass}>{t('adminUi.status')}</th>
                    <th className={thClass}>{t('adminUi.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((e) => (
                    <tr key={e.id} className={editing !== null && editing !== 'new' && editing.id === e.id ? 'bg-brand/5' : 'hover:bg-sand/60'}>
                      <td className={tdClass}>
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand"><Icon name={typeIcons[e.type]} className="text-[20px]!" /></span>
                          <div><p className="font-semibold">{e.name}</p><p className="text-xs text-muted">{t(`adminTransport.type.${e.type}`)}</p></div>
                        </div>
                      </td>
                      <td className={tdClass}><p className="font-medium">{t(`adminTransport.city.${e.city}`)}</p><p className="text-xs text-muted">{e.zoneDetail}</p></td>
                      <td className={tdClass}>
                        <p className="font-medium">{e.minRate === e.maxRate ? `${formatNumber(e.minRate)} EGP` : `${formatNumber(e.minRate)} – ${formatNumber(e.maxRate)} EGP`}</p>
                        <p className="text-xs text-muted">{e.unit}</p>
                      </td>
                      <td className={tdClass}>{e.hours}</td>
                      <td className={tdClass}><Badge tone={e.active ? 'success' : 'neutral'}>{t(e.active ? 'adminTransport.statusFilter.active' : 'adminTransport.statusFilter.inactive')}</Badge></td>
                      <td className={tdClass}><IconButton icon="edit" label={t('adminTransport.edit')} onClick={() => open(e)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </QueryBoundary>
      </TableCard>

      <Dialog open={editing !== null} onClose={close} side title={editing === 'new' ? t('adminTransport.new') : t('adminTransport.configure')}>
        {editing !== null && (
          <TransitForm
            key={editing === 'new' ? 'new' : editing.id}
            entry={editing === 'new' ? null : editing}
            isSaving={save.isPending}
            error={error}
            onCancel={close}
            onSubmit={(input) => save.mutate({ id: editing === 'new' ? undefined : editing.id, input }, { onSuccess: close, onError: (e) => setError(getErrorMessage(e, t('common.error'))) })}
          />
        )}
      </Dialog>
    </div>
  )
}
