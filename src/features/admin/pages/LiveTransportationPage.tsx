import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Dialog, Icon, PageHeader, QueryBoundary, TableCard, tdClass, thClass } from '@/components/admin/AdminUi'
import { getErrorMessage } from '@/api/errors'
import { formatNumber } from '@/lib/format'
import { transportationLiveApi, type CityTransportCreate, type CityTransportDetails, type CityTransportUpdate } from '../api/transportationLive'
import { LiveTransitForm } from '../components/LiveTransitForm'

const KEY = ['admin', 'city-transportation-live'] as const

export function LiveTransportationPage() {
  const client = useQueryClient()
  const query = useQuery({ queryKey: KEY, queryFn: transportationLiveApi.list })
  const types = useQuery({ queryKey: [...KEY, 'types'], queryFn: transportationLiveApi.types })
  const cities = useQuery({ queryKey: [...KEY, 'cities'], queryFn: transportationLiveApi.cities })
  const [entry, setEntry] = useState<CityTransportDetails | null>(null)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>()
  const save = useMutation({
    mutationFn: async (value: CityTransportCreate | CityTransportUpdate) => {
      if (entry) await transportationLiveApi.update(entry.id, value as CityTransportUpdate)
      else await transportationLiveApi.create(value as CityTransportCreate)
    },
    onSuccess: async () => { setOpen(false); setError(undefined); await client.invalidateQueries({ queryKey: KEY }) },
    onError: (e) => setError(getErrorMessage(e, 'Unable to save transportation.')),
  })
  const edit = async (id: string) => {
    try { setError(undefined); setEntry(await transportationLiveApi.get(id)); setOpen(true) }
    catch (e) { setError(getErrorMessage(e, 'Unable to load transportation details.')) }
  }
  const create = () => { setError(undefined); setEntry(null); setOpen(true) }
  return <div className="admin-page">
    <PageHeader eyebrow="Administration" title="Transportation" subtitle="City transportation records from the backend. City IDs are GUIDs; transport types use the server's reference IDs."
      actions={<Button onClick={create}><Icon name="add" className="me-1 align-middle text-[18px]!" />Add transport</Button>} />
    {error && !open && <p role="alert" className="mb-4 rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}
    <TableCard><QueryBoundary query={query} isEmpty={(d) => d.items.length === 0}>{(data) => <>
      <table className="w-full min-w-[52rem]"><thead className="border-b border-border bg-sand"><tr>
        <th className={thClass}>City ID</th><th className={thClass}>Transport type</th><th className={thClass}>Description</th><th className={thClass}>Approx. cost</th><th className={thClass}>Hours</th><th className={thClass}>Routes</th><th className={thClass}>Actions</th>
      </tr></thead><tbody className="divide-y divide-border">{data.items.map((item) => <tr key={item.id}>
        <td className={`${tdClass} font-mono text-xs`}>{item.cityId}</td><td className={tdClass}>{item.transportTypeName} ({item.transportTypeId})</td>
        <td className={`${tdClass} max-w-sm`}>{item.description}</td><td className={tdClass}>{formatNumber(item.approxCost)} {item.currency}</td>
        <td className={tdClass}>{item.operatingHours}</td><td className={tdClass}>{item.routeCount}</td>
        <td className={tdClass}><Button variant="outline" onClick={() => void edit(item.id)}>Edit</Button></td>
      </tr>)}</tbody></table>
      <div className="border-t border-border px-4 py-3 text-sm text-muted">{data.totalCount} records · showing {data.items.length}</div>
    </>}</QueryBoundary></TableCard>
    <Dialog open={open} onClose={() => setOpen(false)} side title={entry ? 'Edit transportation' : 'Add transportation'}>
      {open && <LiveTransitForm key={entry?.id ?? 'new'} entry={entry} types={types.data ?? []} cities={cities.data ?? []} saving={save.isPending} error={error ?? (types.isError ? getErrorMessage(types.error, 'Could not load transport types.') : cities.isError ? getErrorMessage(cities.error, 'Could not load cities.') : undefined)} onSave={(v) => save.mutate(v)} onCancel={() => setOpen(false)} />}
    </Dialog>
  </div>
}
