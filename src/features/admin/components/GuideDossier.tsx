import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getErrorMessage } from '@/api/errors'
import { Icon } from '@/components/ui/Icon'
import { GuideAvatar } from '@/features/guides/components/GuideAvatar'
import { GuideStatusBadge } from '@/features/guides/components/StatusBadges'
import { cityName, languageName } from '@/features/guides/format'
import { useUpdateGuideStatus } from '@/features/guides/hooks/useAdminGuides'
import type { AdminGuide, GuideStatus } from '@/features/guides/types'
import { cn } from '@/lib/cn'

type Action = 'approve' | 'reject' | 'suspend'

/** Which actions make sense for each state, and the state each one leads to */
const actionsFor: Record<GuideStatus, Action[]> = {
  pending: ['approve', 'reject'],
  approved: ['suspend'],
  suspended: [],
  rejected: ['approve'],
}
const target: Record<Action, 'approved' | 'rejected' | 'suspended'> = { approve: 'approved', reject: 'rejected', suspend: 'suspended' }
/** These ask for a confirmation and a reason first */
const needsConfirm: Action[] = ['reject', 'suspend']

const label = 'text-label-sm font-bold uppercase tracking-wider text-on-surface-variant'

/** Render with key={guide.id} so the confirmation step resets when another guide is chosen */
export function GuideDossier({ guide }: { guide: AdminGuide }) {
  const { t, i18n } = useTranslation()
  const update = useUpdateGuideStatus()
  const [confirming, setConfirming] = useState<Action | null>(null)
  const [reason, setReason] = useState('')

  const run = (action: Action) =>
    update.mutate({ id: guide.id, status: target[action], reason: reason.trim() || undefined }, { onSuccess: () => { setConfirming(null); setReason('') } })

  const buttonClass = (action: Action) => cn(
    'h-11 flex-1 rounded-lg px-3 text-sm font-semibold transition-colors disabled:opacity-50',
    action === 'approve' ? 'bg-primary-container text-white hover:bg-primary' : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest',
    action === 'suspend' && 'bg-surface-container-lowest text-error hover:bg-error-container/30',
  )

  return (
    <aside aria-label={t('tourGuides.dossier.title')} className="flex w-full shrink-0 flex-col gap-6 rounded-xl border border-border/50 bg-surface-container-lowest p-6 shadow-md xl:w-[420px]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-label-sm font-bold uppercase tracking-wider text-secondary">{t('tourGuides.dossier.title')}</span>
          <h2 className="text-headline-sm font-bold">{guide.name}{guide.licenseNo ? ` (#${guide.licenseNo})` : ''}</h2>
        </div>
        <GuideStatusBadge status={guide.status} />
      </div>

      <div className="flex items-center gap-4 rounded-xl bg-surface-container-low p-4">
        <GuideAvatar name={guide.name} src={guide.avatarUrl ?? null} className="size-16 rounded-xl text-lg shadow-sm" />
        <div className="min-w-0">
          <p className="flex items-center gap-1 font-bold">
            <span className="truncate">{guide.name}</span>
            {guide.status === 'approved' && <Icon name="verified" className="text-[16px]! text-secondary [font-variation-settings:'FILL'_1]" />}
          </p>
          {guide.title && <p className="text-label-sm font-medium text-on-surface-variant">{guide.title}</p>}
          <p className="mt-1 flex items-center gap-1 text-label-sm text-on-surface-variant">
            {guide.reviewCount && guide.reviewCount > 0 && guide.rating !== undefined && <><span className="flex items-center font-bold text-tertiary"><Icon name="star" className="text-[14px]! [font-variation-settings:'FILL'_1]" />{guide.rating.toFixed(2)}</span><span>·</span></>}
            {guide.toursCount !== undefined && <span>{t('tourGuides.dossier.tours', { count: guide.toursCount })}</span>}
          </p>
        </div>
      </div>

      <div className="space-y-1">
        <span className={label}>{t('tourGuides.dossier.summary')}</span>
        <p className="rounded-lg bg-surface-container-low/40 p-2 text-sm">{guide.bio || '—'}</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-surface-container-low p-2">
          <span className="block text-label-sm text-on-surface-variant">{t('tourGuides.dossier.rate')}</span>
          <span className="text-sm font-bold">{guide.rate !== undefined ? t('tourGuides.dossier.perSession', { amount: guide.rate.toLocaleString(i18n.language) }) : '—'}</span>
          {guide.rateHours !== undefined && <span className="block text-label-sm text-on-surface-variant">{t('guides.privateHours', { hours: guide.rateHours })}</span>}
        </div>
        <div className="rounded-lg bg-surface-container-low p-2">
          <span className="block text-label-sm text-on-surface-variant">{t('tourGuides.dossier.coverage')}</span>
          <span className="text-sm font-bold">{guide.city ? cityName(t, guide.city) : '—'}</span>
          {guide.area && <span className="block text-label-sm text-on-surface-variant">{guide.area}</span>}
        </div>
      </div>

      <div className="space-y-2">
        <span className={label}>{t('tourGuides.dossier.languages')}</span>
        <ul className="flex flex-wrap gap-1">
          {(guide.languages ?? []).map((language) => (
            <li key={language.code} className="rounded-full bg-surface-container-high px-2.5 py-1 text-label-sm font-semibold">
              {languageName(language.code, i18n.language)} ({t(`guides.levels.${language.level}`)})
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-1">
        <span className={label}>{t('tourGuides.dossier.documents')}</span>
        <ul className="flex flex-col gap-1.5">
          {(guide.documents ?? []).map((document) => (
            <li key={document.id} className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-low p-2.5 text-sm font-medium">
              <span className="flex items-center gap-1">
                <Icon name={document.verified ? 'task_alt' : 'pending'} className={cn('text-[18px]!', document.verified ? 'text-secondary' : 'text-tertiary')} />
                {document.name}
              </span>
              {document.url ? (
                <a href={document.url} target="_blank" rel="noreferrer" className="text-label-sm font-bold text-secondary hover:underline">{t('tourGuides.dossier.open')}</a>
              ) : (
                <span className={cn('text-label-sm font-bold', document.verified ? 'text-secondary' : 'text-tertiary')}>{t(document.verified ? 'tourGuides.dossier.verified' : 'tourGuides.dossier.notVerified')}</span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-1">
        <span className={label}>{t('tourGuides.dossier.incidents')}</span>
        <div className="rounded-lg bg-surface-container-low p-2 text-sm">
          {guide.incidentNote ? <p className="text-label-sm text-on-surface-variant">{guide.incidentNote}</p> : guide.incidentNote === undefined ? null : (
            <p className="flex items-center gap-1.5 font-semibold text-secondary"><Icon name="check_circle" className="text-[16px]!" />{t('tourGuides.dossier.noIncidents')}</p>
          )}
          {guide.statusReason && <p className="mt-1 text-label-sm text-error">{t('tourGuides.dossier.reason', { reason: guide.statusReason })}</p>}
        </div>
      </div>

      <div className="space-y-2 pt-1">
        {confirming ? (
          <div className="space-y-2 rounded-lg bg-surface-container-low p-3">
            <label className="block text-label-md">
              {t(`tourGuides.confirm.${confirming}`, { name: guide.name })}
              <textarea rows={2} maxLength={300} value={reason} onChange={(event) => setReason(event.target.value)} placeholder={t('tourGuides.confirm.reason')}
                className="mt-1 w-full rounded-lg border border-outline bg-surface-container-lowest p-2 text-sm font-normal text-on-surface outline-primary" />
            </label>
            <div className="flex gap-2">
              <button type="button" disabled={update.isPending} onClick={() => run(confirming)} className="h-10 flex-1 rounded-lg bg-danger text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">
                {t(`tourGuides.actions.${confirming}`)}
              </button>
              <button type="button" disabled={update.isPending} onClick={() => setConfirming(null)} className="h-10 flex-1 rounded-lg bg-surface-container-high text-sm font-semibold hover:bg-surface-container-highest disabled:opacity-50">{t('tourGuides.confirm.cancel')}</button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row">
            {actionsFor[guide.status].map((action) => (
              <button key={action} type="button" disabled={update.isPending} className={buttonClass(action)} onClick={() => (needsConfirm.includes(action) ? setConfirming(action) : run(action))}>
                {t(`tourGuides.actions.${action}`)}
              </button>
            ))}
          </div>
        )}
        {update.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(update.error, t('common.error'))}</p>}
      </div>
    </aside>
  )
}
