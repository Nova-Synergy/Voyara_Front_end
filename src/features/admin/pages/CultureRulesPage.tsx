import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Badge, Button, Dialog, FilterBar, Icon, IconButton, PageHeader, QueryBoundary, SearchBox, SelectField, StatCard, TableCard, tdClass, thClass,
} from '@/components/admin/AdminUi'
import { getErrorMessage } from '@/api/errors'
import { USE_MOCKS } from '@/lib/mock'
import { formatDate } from '@/lib/format'
import { RULE_CATEGORIES, RULE_SCOPES, RULE_STATUSES, type CultureRule, type RuleCategory, type RuleScope, type RuleStatus } from '../api/cultureRules'
import { RuleForm } from '../components/RuleForm'
import { useCultureRules, useMarkRuleReviewed, useSaveRule, useSetRuleStatus } from '../hooks/useCultureRules'
import { LiveCultureRulesPage } from './LiveCultureRulesPage'

const tones = { active: 'success', draft: 'gold', archived: 'neutral' } as const
const scopeIcons = { country: 'public', city: 'location_city', specific: 'pin_drop' } as const

export function CultureRulesPage() {
  return USE_MOCKS ? <MockCultureRulesPage /> : <LiveCultureRulesPage />
}

function MockCultureRulesPage() {
  const { t } = useTranslation()
  const query = useCultureRules()
  const save = useSaveRule()
  const setStatus = useSetRuleStatus()
  const review = useMarkRuleReviewed()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<RuleCategory | ''>('')
  const [scope, setScope] = useState<RuleScope | ''>('')
  const [status, setFilterStatus] = useState<RuleStatus | ''>('')
  const [editing, setEditing] = useState<CultureRule | 'new' | null>(null)
  const [error, setError] = useState<string>()

  const all = query.data ?? []
  const rows = all.filter((r) => {
    const q = search.trim().toLowerCase()
    return (!category || r.category === category) && (!scope || r.scope === scope) && (!status || r.status === status) && (!q || [r.title, r.reference, r.authority, r.scopeTarget, r.fullText].some((v) => v.toLowerCase().includes(q)))
  })
  const stats = { total: all.length, country: all.filter((r) => r.scope === 'country').length, local: all.filter((r) => r.scope !== 'country').length, pending: all.filter((r) => r.status === 'draft').length }
  const activeCount = all.filter((r) => r.status === 'active').length

  const close = () => { setEditing(null); setError(undefined) }
  const reset = () => { setSearch(''); setCategory(''); setScope(''); setFilterStatus('') }

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow={t('adminCulture.eyebrow')}
        title={t('adminCulture.title')}
        subtitle={t('adminCulture.subtitle')}
        actions={
          <>
            <Badge tone="brand">{t('adminCulture.activeDecrees', { count: activeCount })}</Badge>
            <Button onClick={() => { setError(undefined); setEditing('new') }}><Icon name="add_moderator" className="me-1 align-middle text-[18px]!" />{t('adminCulture.new')}</Button>
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="policy" label={t('adminCulture.stat.total')} value={stats.total} />
        <StatCard icon="public" label={t('adminCulture.stat.country')} value={stats.country} hint={t('adminCulture.stat.countryHint')} />
        <StatCard icon="location_on" label={t('adminCulture.stat.local')} value={stats.local} hint={t('adminCulture.stat.localHint')} />
        <StatCard icon="pending_actions" label={t('adminCulture.stat.pending')} value={stats.pending} hint={t('adminCulture.stat.pendingHint')} />
      </div>

      <FilterBar>
        <SearchBox label={t('adminCulture.search')} value={search} onChange={(e) => setSearch(e.target.value)} />
        <SelectField label={t('adminCulture.form.category')} value={category} onChange={(e) => setCategory(e.target.value as RuleCategory | '')}>
          <option value="">{t('adminCulture.allCategories')}</option>
          {RULE_CATEGORIES.map((c) => <option key={c} value={c}>{t(`adminCulture.category.${c}`)}</option>)}
        </SelectField>
        <SelectField label={t('adminCulture.form.scope')} value={scope} onChange={(e) => setScope(e.target.value as RuleScope | '')}>
          <option value="">{t('adminCulture.allScopes')}</option>
          {RULE_SCOPES.map((c) => <option key={c} value={c}>{t(`adminCulture.scopeOption.${c}`)}</option>)}
        </SelectField>
        <SelectField label={t('adminUi.status')} value={status} onChange={(e) => setFilterStatus(e.target.value as RuleStatus | '')}>
          <option value="">{t('adminCulture.allStatuses')}</option>
          {RULE_STATUSES.map((c) => <option key={c} value={c}>{t(`adminCulture.status.${c}`)}</option>)}
        </SelectField>
        <IconButton icon="restart_alt" label={t('adminReports.reset')} onClick={reset} className="border border-border" />
      </FilterBar>

      <TableCard>
        <QueryBoundary query={query} isEmpty={() => rows.length === 0}>
          {() => (
            <>
              <table className="w-full min-w-[60rem]">
                <thead className="border-b border-border bg-sand">
                  <tr>
                    {(['rule', 'category', 'scope', 'reviewed', 'authority'] as const).map((c) => <th key={c} className={thClass}>{t(`adminCulture.col.${c}`)}</th>)}
                    <th className={thClass}>{t('adminUi.status')}</th>
                    <th className={thClass}>{t('adminUi.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((r) => (
                    <tr key={r.id} className="hover:bg-sand/60">
                      <td className={`${tdClass} max-w-xs`}>
                        <button type="button" onClick={() => { setError(undefined); setEditing(r) }} className="text-start font-semibold text-brand hover:underline">{r.title}</button>
                        <p className="font-mono text-xs text-muted">REF: {r.reference}</p>
                      </td>
                      <td className={tdClass}><Badge tone="neutral">{t(`adminCulture.category.${r.category}`)}</Badge></td>
                      <td className={tdClass}><span className="flex items-center gap-1.5"><Icon name={scopeIcons[r.scope]} className="text-[18px]! text-muted" />{r.scopeTarget}</span></td>
                      <td className={`${tdClass} whitespace-nowrap`}>{formatDate(r.lastReviewed)}</td>
                      <td className={tdClass}>{r.authority}</td>
                      <td className={tdClass}><Badge tone={tones[r.status]}>{t(`adminCulture.status.${r.status}`)}</Badge></td>
                      <td className={tdClass}>
                        <div className="flex gap-1">
                          <IconButton icon="edit" label={t('adminCulture.edit')} onClick={() => { setError(undefined); setEditing(r) }} />
                          <IconButton icon="rule" label={t('adminCulture.markReviewed')} disabled={review.isPending} onClick={() => review.mutate(r.id)} />
                          {r.status === 'archived'
                            ? <IconButton icon="unarchive" label={t('adminCulture.restore')} disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: r.id, status: 'draft' })} />
                            : <IconButton icon="archive" label={t('adminCulture.archive')} disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: r.id, status: 'archived' })} />}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="border-t border-border px-4 py-3 text-sm text-muted">{t('adminCulture.showing', { count: rows.length, total: all.length })}</p>
            </>
          )}
        </QueryBoundary>
      </TableCard>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {(['verification', 'sync', 'hotline'] as const).map((k) => (
          <div key={k} className="flex gap-3 rounded-xl border border-border bg-sand p-4 text-sm">
            <Icon name={{ verification: 'verified_user', sync: 'translate', hotline: 'support_agent' }[k]} className="text-brand" />
            <div><p className="font-semibold">{t(`adminCulture.note.${k}.title`)}</p><p className="mt-1 text-muted">{t(`adminCulture.note.${k}.body`)}</p></div>
          </div>
        ))}
      </div>

      <Dialog open={editing !== null} onClose={close} side title={editing === 'new' ? t('adminCulture.new') : t('adminCulture.editTitle')}>
        {editing !== null && (
          <RuleForm
            key={editing === 'new' ? 'new' : editing.id}
            rule={editing === 'new' ? null : editing}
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
