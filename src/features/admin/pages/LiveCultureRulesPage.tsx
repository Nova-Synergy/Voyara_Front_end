import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Dialog, PageHeader, QueryBoundary, TableCard, tdClass, thClass } from '@/components/admin/AdminUi'
import { getErrorMessage } from '@/api/errors'
import { USE_MOCKS } from '@/lib/mock'
import { cultureRulesLiveApi, ruleCollectionFor, type BackendRuleType, type BackendScopeType, type LiveLocalRule, type RuleCollection } from '../api/cultureRulesLive'

const KEY = ['admin', 'live-culture-rules'] as const
const types: BackendRuleType[] = ['Custom', 'Photography', 'DressCode', 'Religious', 'RestrictedArea', 'LocalLaw', 'Behavior', 'Safety']
const scopes: BackendScopeType[] = ['Country', 'City', 'Destination']
type Values = { kind: RuleCollection; type: BackendRuleType; scopeType: BackendScopeType; scopeId: string; isOfficial: boolean; source: string; languageCode: string; title: string; content: string }
const fresh: Values = { kind: 'culture', type: 'Custom', scopeType: 'Country', scopeId: '', isOfficial: false, source: '', languageCode: 'en', title: '', content: '' }

export function LiveCultureRulesPage() {
  const client = useQueryClient()
  const query = useQuery({ queryKey: KEY, queryFn: cultureRulesLiveApi.list, enabled: !USE_MOCKS })
  const [editing, setEditing] = useState<LiveLocalRule | null | false>(false)
  const [values, setValues] = useState<Values>(fresh)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<LiveLocalRule | null>(null)
  const write = useMutation({
    mutationFn: async (v: Values) => {
      if (editing) {
        const kind = ruleCollectionFor(editing.kind)
        await cultureRulesLiveApi.update(kind, editing.id, { type: v.type, isOfficial: v.isOfficial, source: v.source || null })
        await cultureRulesLiveApi.setTranslation(kind, editing.id, v.languageCode, v.title, v.content)
      } else {
        await cultureRulesLiveApi.create(v.kind, { type: v.type, scopeType: v.scopeType, scopeId: v.scopeId, isOfficial: v.isOfficial, source: v.source || null, languageCode: v.languageCode, title: v.title, content: v.content })
      }
    },
    onSuccess: async () => { setEditing(false); setError(''); setNotice('Rule saved.'); await client.invalidateQueries({ queryKey: KEY }) },
    onError: (e) => setError(getErrorMessage(e, 'Could not save the rule.')),
  })
  const reviewed = useMutation({ mutationFn: ({ kind, id }: { kind: RuleCollection; id: string }) => cultureRulesLiveApi.reviewed(kind, id), onSuccess: async () => { setNotice('Review date updated.'); await client.invalidateQueries({ queryKey: KEY }) }, onError: (e) => setError(getErrorMessage(e, 'Could not mark rule reviewed.')) })
  const remove = useMutation({ mutationFn: (rule: LiveLocalRule) => cultureRulesLiveApi.remove(ruleCollectionFor(rule.kind), rule.id), onSuccess: async () => { setDeleteTarget(null); setNotice('Rule removed.'); await client.invalidateQueries({ queryKey: KEY }) }, onError: (e) => setError(getErrorMessage(e, 'Could not remove the rule.')) })
  const beginCreate = () => { setError(''); setNotice(''); setValues(fresh); setEditing(null) }
  const beginEdit = (rule: LiveLocalRule) => {
    setError(''); setNotice('')
    const translation = rule.translations[0]
    setValues({ kind: ruleCollectionFor(rule.kind), type: rule.type, scopeType: rule.scopeType, scopeId: rule.scopeId, isOfficial: rule.isOfficial, source: rule.source ?? '', languageCode: translation?.languageCode ?? 'en', title: translation?.title ?? '', content: translation?.content ?? '' })
    setEditing(rule)
  }
  const updateValue = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }))
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!values.scopeId.trim() || !values.title.trim() || !values.content.trim() || !/^[a-zA-Z]{2,16}(?:-[a-zA-Z0-9]{2,8})*$/.test(values.languageCode.trim())) { setError('Enter a scope ID, title, content, and valid language code.'); return }
    if (values.scopeType === 'Country' && !/^\d+$/.test(values.scopeId)) { setError('Country scope ID must be a numeric country ID.'); return }
    if (values.scopeType !== 'Country' && !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(values.scopeId)) { setError('City and destination scope IDs must be GUIDs.'); return }
    setError(''); write.mutate({ ...values, scopeId: values.scopeId.trim(), languageCode: values.languageCode.trim() })
  }
  return <div className="admin-page">
    <PageHeader eyebrow="Administration" title="Culture rules" subtitle="Manage the backend rule kinds, scope IDs, and language translations."
      actions={<Button onClick={beginCreate}>Add rule</Button>} />
    {notice && <p role="status" className="mb-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">{notice}</p>}
    {error && !editing && <p role="alert" className="mb-3 rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}
    <TableCard><QueryBoundary query={query} isEmpty={(rows) => rows.length === 0}>{(rows) => <table className="w-full min-w-[58rem]">
      <thead className="border-b border-border bg-sand"><tr>{['Kind','Type','Scope','Official','Source','Translations','Last reviewed','Actions'].map((h) => <th key={h} className={thClass}>{h}</th>)}</tr></thead>
      <tbody className="divide-y divide-border">{rows.map((rule) => <tr key={rule.id}>
        <td className={tdClass}>{ruleCollectionFor(rule.kind)}</td><td className={tdClass}>{rule.type}</td><td className={`${tdClass} font-mono text-xs`}>{rule.scopeType}: {rule.scopeId}</td>
        <td className={tdClass}>{rule.isOfficial ? 'Yes' : 'No'}</td><td className={tdClass}>{rule.source || '—'}</td>
        <td className={tdClass}><div className="space-y-1">{rule.translations.map((tr) => <div key={tr.languageCode} className="flex items-center gap-2"><span>{tr.languageCode}: {tr.title}</span><button type="button" className="text-xs text-danger underline" onClick={async () => { try { await cultureRulesLiveApi.removeTranslation(ruleCollectionFor(rule.kind), rule.id, tr.languageCode); await client.invalidateQueries({queryKey: KEY}); setNotice('Translation removed.') } catch (e) { setError(getErrorMessage(e, 'Could not remove translation.')) } }}>Remove</button></div>)}</div></td>
        <td className={tdClass}>{new Date(rule.lastReviewedAt).toLocaleDateString()}</td>
        <td className={tdClass}><div className="flex gap-1"><Button variant="outline" onClick={() => beginEdit(rule)}>Edit / add translation</Button><Button variant="outline" onClick={() => reviewed.mutate({kind: ruleCollectionFor(rule.kind),id:rule.id})}>Mark reviewed</Button><Button variant="outline" onClick={() => setDeleteTarget(rule)}>Delete</Button></div></td>
      </tr>)}</tbody></table>}</QueryBoundary></TableCard>
    <Dialog open={editing !== false} onClose={() => setEditing(false)} side title={editing ? 'Edit rule and translation' : 'Create rule'}>
      {editing !== false && <form onSubmit={submit} className="space-y-3">
        {!editing && <label className="block text-sm">Rule collection<select className="mt-1 w-full rounded border border-border bg-surface-container-lowest p-2 text-ink" value={values.kind} onChange={(e) => updateValue('kind', e.target.value as RuleCollection)}>{(['culture','customs','local-rules'] as const).map((v) => <option key={v}>{v}</option>)}</select></label>}
        <label className="block text-sm">Rule type<select className="mt-1 w-full rounded border border-border bg-surface-container-lowest p-2 text-ink" value={values.type} onChange={(e) => updateValue('type', e.target.value as BackendRuleType)}>{types.map((v) => <option key={v}>{v}</option>)}</select></label>
        {!editing && <><label className="block text-sm">Scope type<select className="mt-1 w-full rounded border border-border bg-surface-container-lowest p-2 text-ink" value={values.scopeType} onChange={(e) => updateValue('scopeType', e.target.value as BackendScopeType)}>{scopes.map((v) => <option key={v}>{v}</option>)}</select></label><label className="block text-sm">Scope ID<input className="mt-1 w-full rounded border border-border bg-surface-container-lowest p-2 text-ink" value={values.scopeId} onChange={(e) => updateValue('scopeId', e.target.value)} required /></label></>}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={values.isOfficial} onChange={(e) => updateValue('isOfficial', e.target.checked)} />Official rule</label>
        <label className="block text-sm">Source<input className="mt-1 w-full rounded border border-border bg-surface-container-lowest p-2 text-ink" value={values.source} onChange={(e) => updateValue('source', e.target.value)} /></label>
        <label className="block text-sm">Language code<input className="mt-1 w-full rounded border border-border bg-surface-container-lowest p-2 text-ink" value={values.languageCode} onChange={(e) => updateValue('languageCode', e.target.value)} required /></label>
        <label className="block text-sm">Title<input className="mt-1 w-full rounded border border-border bg-surface-container-lowest p-2 text-ink" value={values.title} onChange={(e) => updateValue('title', e.target.value)} required /></label>
        <label className="block text-sm">Content<textarea className="mt-1 w-full rounded border border-border bg-surface-container-lowest p-2 text-ink" rows={5} value={values.content} onChange={(e) => updateValue('content', e.target.value)} required /></label>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}<div className="flex gap-2"><Button type="submit" variant="secondary" isLoading={write.isPending}>Save</Button><Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button></div>
      </form>}
    </Dialog>
    <Dialog open={deleteTarget !== null} onClose={() => setDeleteTarget(null)} title="Delete local rule"><p className="mb-4 text-sm">This performs a backend soft delete. Existing linked destinations are retained.</p><div className="flex gap-2"><Button variant="secondary" isLoading={remove.isPending} onClick={() => deleteTarget && remove.mutate(deleteTarget)}>Confirm delete</Button><Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button></div></Dialog>
  </div>
}
