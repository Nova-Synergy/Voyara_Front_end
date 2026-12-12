import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { getErrorMessage } from '@/api/errors'
import {
  Badge, ConfirmDialog, FilterBar, Icon, IconButton, PageHeader, Pagination, QueryBoundary, SearchBox, SelectField, TableCard, tdClass, thClass,
} from '@/components/admin/AdminUi'
import {
  categoriesAdminApi, categoryLabel, citiesAdminApi, cityLabel, DESTINATION_STATUSES, destinationsAdminApi,
  type AdminDestination, type DestinationStatus,
} from '../api/catalog'

const PAGE_SIZE = 10
const tones = { Published: 'success', Draft: 'gold', Archived: 'neutral' } as const

export function LiveDestinationsPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [status, setStatus] = useState<DestinationStatus | ''>('')
  const [page, setPage] = useState(1)
  const [toArchive, setToArchive] = useState<AdminDestination | null>(null)

  useEffect(() => {
    const id = setTimeout(() => { setDebounced(search.trim()); setPage(1) }, 300)
    return () => clearTimeout(id)
  }, [search])

  const list = useQuery({
    queryKey: ['admin', 'destinations', debounced, status, page],
    queryFn: () => destinationsAdminApi.list({ search: debounced || undefined, status: status || undefined, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  })
  const cities = useQuery({ queryKey: ['admin', 'cities'], queryFn: citiesAdminApi.list })
  const categories = useQuery({ queryKey: ['admin', 'categories'], queryFn: categoriesAdminApi.list })

  const change = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'publish' | 'archive' }) => destinationsAdminApi[action](id),
    onSettled: () => {
      setToArchive(null)
      return queryClient.invalidateQueries({ queryKey: ['admin'] })
    },
  })

  const cityName = (id: string) => {
    const city = cities.data?.find((item) => item.id === id)
    return city ? cityLabel(city) : '—'
  }
  const categoryName = (id: string) => {
    const category = categories.data?.find((item) => item.id === id)
    return category ? categoryLabel(category) : '—'
  }

  return (
    <div className="admin-page">
      <PageHeader
        title="Destinations"
        subtitle="Maintain the verified places travelers discover and save."
        actions={<Link className="admin-btn admin-btn--primary" to="/admin/destinations/new">New destination</Link>}
      />
      <FilterBar>
        <SearchBox label="Search destinations" value={search} onChange={(e) => setSearch(e.target.value)} />
        <SelectField label={t('adminUi.status')} value={status} onChange={(e) => { setStatus(e.target.value as DestinationStatus | ''); setPage(1) }}>
          <option value="">All statuses</option>
          {DESTINATION_STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}
        </SelectField>
      </FilterBar>

      {change.isError && <p role="alert" className="mb-4 rounded-lg bg-danger/10 px-4 py-2 text-sm text-danger">{getErrorMessage(change.error, t('common.error'))}</p>}

      <TableCard>
        <QueryBoundary query={list} isEmpty={(d) => d.items.length === 0}>
          {(data) => (
            <>
              <table className="w-full min-w-[48rem]">
                <thead className="border-b border-border bg-sand">
                  <tr>
                    {['Name', 'Category', 'City', 'Rating', t('adminUi.status'), t('adminUi.actions')].map((column) => <th key={column} className={thClass}>{column}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((item) => (
                    <tr key={item.id} className="hover:bg-sand/60">
                      <td className={`${tdClass} font-semibold`}>{item.name}</td>
                      <td className={tdClass}>{categoryName(item.categoryId)}</td>
                      <td className={tdClass}>{cityName(item.cityId)}</td>
                      <td className={tdClass}>{item.reviewCount > 0 ? `${item.averageRating.toFixed(1)} (${item.reviewCount})` : '—'}</td>
                      <td className={tdClass}><Badge tone={tones[item.status]}>{item.status}</Badge></td>
                      <td className={tdClass}>
                        <div className="flex gap-1">
                          {item.status !== 'Archived' && (
                            <Link className="admin-icon-btn" aria-label={`Edit ${item.name}`} to={`/admin/destinations/${item.id}`}><Icon name="edit" className="text-[20px]!" /></Link>
                          )}
                          {item.status === 'Draft' && <IconButton icon="publish" tone="success" label="Publish" disabled={change.isPending} onClick={() => change.mutate({ id: item.id, action: 'publish' })} />}
                          {item.status !== 'Archived' && <IconButton icon="archive" tone="danger" label="Archive" disabled={change.isPending} onClick={() => setToArchive(item)} />}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.totalCount} onChange={setPage} />
            </>
          )}
        </QueryBoundary>
      </TableCard>

      <ConfirmDialog
        open={toArchive !== null}
        title="Archive destination?"
        message={`"${toArchive?.name ?? ''}" will be hidden from travelers. Archived destinations cannot be edited or restored.`}
        confirmLabel="Archive"
        isLoading={change.isPending}
        onClose={() => setToArchive(null)}
        onConfirm={() => toArchive && change.mutate({ id: toArchive.id, action: 'archive' })}
      />
    </div>
  )
}
