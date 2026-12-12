import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getErrorMessage } from '@/api/errors'
import { useAuth } from '@/features/auth/context'
import { Badge, Button, Icon, PageHeader, Toast, useToast } from '../components/AdminPrimitives'
import {
  ADMIN_USER_ROLES,
  type AdminUserDetails,
  type AdminUserFilters,
  type AdminUserListItem,
  type AdminUserStatusFilter,
} from '../api/users'
import { useAdminUser, useAdminUsers, useUpdateAdminUser } from '../hooks/useUsers'

const PAGE_SIZE = 10

type FilterState = Omit<AdminUserFilters, 'page' | 'pageSize'>
const noFilters: FilterState = { search: '', role: '', status: '', nationality: '', createdFrom: '', createdTo: '' }

function useDebounced<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])
  return debounced
}

const initialsOf = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || '?'

function useFormatDate() {
  const { i18n } = useTranslation()
  return (value: string | null, withTime = false) =>
    value
      ? new Date(value).toLocaleString(i18n.language, withTime
        ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
        : { day: '2-digit', month: 'short', year: 'numeric' })
      : '—'
}

export function UsersPage() {
  const { t } = useTranslation()
  const { userId: currentUserId } = useAuth()
  const formatDate = useFormatDate()
  const { message, show } = useToast()

  const [filters, setFilters] = useState<FilterState>(noFilters)
  const [searchInput, setSearchInput] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const search = useDebounced(searchInput)
  const dateRangeInvalid = Boolean(filters.createdFrom && filters.createdTo && filters.createdTo < filters.createdFrom)

  // A reversed date range would be rejected by the API (400), so it is held back until the admin fixes it
  const query: AdminUserFilters = {
    ...filters,
    search,
    createdFrom: dateRangeInvalid ? '' : filters.createdFrom,
    createdTo: dateRangeInvalid ? '' : filters.createdTo,
    page,
    pageSize: PAGE_SIZE,
  }
  const users = useAdminUsers(query)

  const hasFilters = searchInput !== '' || Object.entries(filters).some(([, value]) => value !== '')
  const change = (patch: Partial<FilterState>) => {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(1)
  }
  const clearFilters = () => {
    setFilters(noFilters)
    setSearchInput('')
    setPage(1)
  }

  // Typing in the search box restarts from page 1 once the debounced value lands
  useEffect(() => setPage(1), [search])

  const data = users.data
  const rows = data?.items ?? []
  const from = data && data.totalCount > 0 ? (data.page - 1) * data.pageSize + 1 : 0
  const to = data ? (data.page - 1) * data.pageSize + rows.length : 0
  const totalPages = data?.totalPages ?? 1
  const pageNumbers = Array.from({ length: Math.min(5, totalPages) }, (_, index) => {
    const start = Math.max(1, Math.min(page - 2, totalPages - 4))
    return start + index
  })

  return (
    <div className="admin-page stitch-page">
      <PageHeader title={t('adminUsers.title')} description={t('adminUsers.description')} />
      <section className="stitch-users-layout">
        <article className="stitch-card stitch-table-card">
          <div className="stitch-table-tools">
            <label>
              <Icon>search</Icon>
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder={t('adminUsers.search')}
                aria-label={t('adminUsers.search')}
              />
            </label>
            <select
              aria-label={t('adminUsers.col.role')}
              value={filters.role}
              onChange={(event) => change({ role: event.target.value as FilterState['role'] })}
            >
              <option value="">{t('adminUsers.allRoles')}</option>
              {ADMIN_USER_ROLES.map((role) => <option key={role} value={role}>{t(`adminUsers.role.${role}`)}</option>)}
            </select>
            <Button variant="secondary" onClick={() => setShowFilters((open) => !open)}>
              <Icon>tune</Icon>{t('adminUsers.filters')}
            </Button>
            {hasFilters && <Button variant="ghost" onClick={clearFilters}>{t('adminUsers.clear')}</Button>}
          </div>

          {showFilters && (
            <div className="stitch-table-tools" role="group" aria-label={t('adminUsers.filters')}>
              <select
                aria-label={t('adminUsers.status')}
                value={filters.status}
                onChange={(event) => change({ status: event.target.value as AdminUserStatusFilter })}
              >
                <option value="">{t('adminUsers.allStatuses')}</option>
                <option value="active">{t('adminUsers.active')}</option>
                <option value="inactive">{t('adminUsers.inactive')}</option>
              </select>
              <label>
                <input
                  value={filters.nationality}
                  maxLength={2}
                  onChange={(event) => change({ nationality: event.target.value.replace(/[^a-z]/gi, '').toUpperCase() })}
                  placeholder={t('adminUsers.nationalityHint')}
                  aria-label={t('adminUsers.nationality')}
                />
              </label>
              <label>
                <span>{t('adminUsers.registeredFrom')}</span>
                <input type="date" value={filters.createdFrom} onChange={(event) => change({ createdFrom: event.target.value })} />
              </label>
              <label>
                <span>{t('adminUsers.registeredTo')}</span>
                <input type="date" value={filters.createdTo} onChange={(event) => change({ createdTo: event.target.value })} />
              </label>
              {dateRangeInvalid && <p role="alert" className="text-sm text-error">{t('adminUsers.dateRangeInvalid')}</p>}
            </div>
          )}

          <div className="admin-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{t('adminUsers.col.user')}</th>
                  <th>{t('adminUsers.col.email')}</th>
                  <th>{t('adminUsers.col.role')}</th>
                  <th>{t('adminUsers.col.status')}</th>
                  <th>{t('adminUsers.col.joined')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.isPending && <tr><td colSpan={6} className="admin-empty">{t('adminUsers.loading')}</td></tr>}
                {users.isError && (
                  <tr>
                    <td colSpan={6} className="admin-empty" role="alert">
                      {getErrorMessage(users.error, t('adminUsers.loadFailed'))}{' '}
                      <Button variant="ghost" onClick={() => void users.refetch()}>{t('adminUsers.retry')}</Button>
                    </td>
                  </tr>
                )}
                {users.isSuccess && rows.length === 0 && <tr><td colSpan={6} className="admin-empty">{t('adminUsers.empty')}</td></tr>}
                {rows.map((user: AdminUserListItem) => (
                  <tr key={user.id}>
                    <td>
                      <div className="admin-person">
                        <span>{initialsOf(user.fullName)}</span>
                        <p><b>{user.fullName}</b><small>#{user.id}</small></p>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      {user.roles.length === 0
                        ? <Badge tone="neutral">{t('adminUsers.noRole')}</Badge>
                        : user.roles.map((role) => <Badge key={role} tone="neutral">{t(`adminUsers.role.${role}`, { defaultValue: role })}</Badge>)}
                    </td>
                    <td><Badge tone={user.isActive ? 'success' : 'danger'}>{t(user.isActive ? 'adminUsers.active' : 'adminUsers.inactive')}</Badge></td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <button className="admin-icon-btn" aria-label={t('adminUsers.col.view')} onClick={() => setSelectedId(user.id)}>
                        <Icon>visibility</Icon>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <footer className="stitch-table-footer">
            <span>{t('adminUsers.showing', { from, to, total: data?.totalCount ?? 0 })}</span>
            <div>
              <button aria-label={t('adminUsers.previousPage')} disabled={!data?.hasPreviousPage} onClick={() => setPage((value) => Math.max(1, value - 1))}>
                <Icon>chevron_left</Icon>
              </button>
              {pageNumbers.map((number) => (
                <button
                  key={number}
                  className={number === page ? 'active' : undefined}
                  aria-label={t('adminUsers.page', { page: number })}
                  aria-current={number === page ? 'page' : undefined}
                  onClick={() => setPage(number)}
                >
                  {number}
                </button>
              ))}
              <button aria-label={t('adminUsers.nextPage')} disabled={!data?.hasNextPage} onClick={() => setPage((value) => value + 1)}>
                <Icon>chevron_right</Icon>
              </button>
            </div>
          </footer>
        </article>

        {selectedId && (
          <UserDrawer
            key={selectedId}
            userId={selectedId}
            currentUserId={currentUserId}
            onClose={() => setSelectedId(null)}
            onSaved={() => {
              setSelectedId(null)
              show(t('adminUsers.saved'))
            }}
          />
        )}
      </section>
      <Toast message={message} />
    </div>
  )
}

function UserDrawer({ userId, currentUserId, onClose, onSaved }: {
  userId: string
  currentUserId: string | null
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const details = useAdminUser(userId)
  const update = useUpdateAdminUser()
  const [error, setError] = useState('')

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const user = details.data
  return (
    <aside className="stitch-user-drawer" role="dialog" aria-label={user?.fullName ?? t('adminUsers.title')}>
      {user ? (
        // Re-keyed on the server state, so after a partly failed save the form shows what is really stored
        <UserEditor
          key={`${user.id}|${user.isActive}|${[...user.roles].sort().join(',')}`}
          user={user}
          isSelf={currentUserId !== null && user.id.toLowerCase() === currentUserId.toLowerCase()}
          saving={update.isPending}
          error={error}
          onClose={onClose}
          onSave={(changes) => {
            setError('')
            update.mutate(
              { id: user.id, ...changes },
              { onSuccess: onSaved, onError: (failure) => setError(getErrorMessage(failure, t('adminUsers.saveFailed'))) },
            )
          }}
        />
      ) : (
        <>
          <header>
            <p role="status">{details.isError ? '' : t('adminUsers.loading')}</p>
            <button className="admin-icon-btn" aria-label={t('adminUsers.drawer.close')} onClick={onClose}><Icon>close</Icon></button>
          </header>
          {details.isError && (
            <div className="stitch-drawer-body">
              <p role="alert">{getErrorMessage(details.error, t('adminUsers.drawer.loadFailed'))}</p>
              <Button variant="secondary" onClick={() => void details.refetch()}>{t('adminUsers.retry')}</Button>
            </div>
          )}
        </>
      )}
    </aside>
  )
}

function UserEditor({ user, isSelf, saving, error, onClose, onSave }: {
  user: AdminUserDetails
  isSelf: boolean
  saving: boolean
  error: string
  onClose: () => void
  onSave: (changes: { isActive?: boolean; addRoles: string[]; removeRoles: string[] }) => void
}) {
  const { t } = useTranslation()
  const formatDate = useFormatDate()
  const [isActive, setIsActive] = useState(user.isActive)
  const [roles, setRoles] = useState<string[]>(user.roles)

  // Roles are data-driven on the server, so keep any role this UI does not know about editable too
  const allRoles = [...ADMIN_USER_ROLES as readonly string[], ...user.roles.filter((role) => !(ADMIN_USER_ROLES as readonly string[]).includes(role))]
  const addRoles = roles.filter((role) => !user.roles.includes(role))
  const removeRoles = user.roles.filter((role) => !roles.includes(role))
  const stateChanged = isActive !== user.isActive
  const hasChanges = stateChanged || addRoles.length > 0 || removeRoles.length > 0

  const toggleRole = (role: string, checked: boolean) =>
    setRoles((current) => (checked ? [...current, role] : current.filter((value) => value !== role)))

  return (
    <>
      <header>
        <div className="admin-person">
          <span>{initialsOf(user.fullName)}</span>
          <p><b>{user.fullName}</b><small>{t('adminUsers.drawer.accountId', { id: user.id })}</small></p>
        </div>
        <button className="admin-icon-btn" aria-label={t('adminUsers.drawer.close')} onClick={onClose}><Icon>close</Icon></button>
      </header>
      <div className="stitch-drawer-body">
        {error && <p role="alert" className="rounded-lg bg-error-container px-3 py-2 text-sm text-on-error-container">{error}</p>}
        <label>
          {t('adminUsers.drawer.accountState')}
          <select value={isActive ? 'active' : 'inactive'} disabled={isSelf || saving} onChange={(event) => setIsActive(event.target.value === 'active')}>
            <option value="active">{t('adminUsers.active')}</option>
            <option value="inactive">{t('adminUsers.inactive')}</option>
          </select>
          {isSelf && <small>{t('adminUsers.drawer.selfNote')}</small>}
        </label>
        <div className="stitch-dossier">
          <p><span>{t('adminUsers.drawer.email')}</span><b>{user.email || t('adminUsers.drawer.notSupplied')}</b></p>
          <p><span>{t('adminUsers.drawer.emailVerified')}</span><b>{t(user.emailConfirmed ? 'adminUsers.verified' : 'adminUsers.unverified')}</b></p>
          <p><span>{t('adminUsers.drawer.registered')}</span><b>{formatDate(user.createdAt, true)}</b></p>
          <p><span>{t('adminUsers.drawer.nationality')}</span><b>{user.nationality ?? t('adminUsers.drawer.notSupplied')}</b></p>
          <p><span>{t('adminUsers.drawer.language')}</span><b>{user.preferredLanguage ?? t('adminUsers.drawer.notSupplied')}</b></p>
        </div>
        <fieldset disabled={saving}>
          <legend>{t('adminUsers.drawer.roles')}</legend>
          {allRoles.map((role) => (
            <label key={role}>
              <input type="checkbox" checked={roles.includes(role)} onChange={(event) => toggleRole(role, event.target.checked)} />
              <span>
                <b>{t(`adminUsers.role.${role}`, { defaultValue: role })}</b>
                <small>{t(`adminUsers.roleHint.${role}`, { defaultValue: '' })}</small>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      <footer>
        <Button variant="secondary" onClick={onClose}>{t('adminUsers.drawer.cancel')}</Button>
        <Button disabled={!hasChanges || saving} onClick={() => onSave({ isActive: stateChanged ? isActive : undefined, addRoles, removeRoles })}>
          <Icon>save</Icon>{saving ? t('adminUsers.drawer.saving') : hasChanges ? t('adminUsers.drawer.save') : t('adminUsers.drawer.noChanges')}
        </Button>
      </footer>
    </>
  )
}
