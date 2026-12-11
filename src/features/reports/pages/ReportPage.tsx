import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { formatRelative } from '@/lib/date'
import { USE_MOCKS } from '@/lib/mock'
import { ReportForm } from '../components/ReportForm'
import { useReportTarget } from '../hooks/useReports'
import { REPORT_TYPES, type ReportTargetType } from '../types'

const parseType = (value: string | null) => REPORT_TYPES.find((type) => type === value)

/**
 * Opened from a "report" button as /report?type=review&id=123.
 * With sample data (VITE_USE_MOCKS=true) the page also works without parameters, so it can be previewed directly.
 */
export function ReportPage() {
  const [params] = useSearchParams()
  const type = parseType(params.get('type')) ?? (USE_MOCKS ? 'review' : undefined)
  const id = params.get('id') ?? (USE_MOCKS ? 'REV-8492' : undefined)
  return type && id ? <Report key={`${type}-${id}`} type={type} id={id} /> : <EmptyState />
}

function Report({ type, id }: { type: ReportTargetType; id: string }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const target = useReportTarget(type, id, USE_MOCKS)
  const [isSent, setSent] = useState(false)
  const goBack = () => void navigate(-1)

  if (USE_MOCKS && target.isPending) return <LoadingState />
  if (USE_MOCKS && target.isError) return <ErrorState onRetry={() => void target.refetch()} />
  const item = target.data

  return (
    <div className="mx-auto max-w-[520px] space-y-5">
      <PageBackground />
      {item && <article className="space-y-2 rounded-xl bg-surface-container-lowest p-5 shadow-sm">
        <header className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tertiary-fixed text-headline-sm text-on-tertiary-fixed">{item.authorName.charAt(0)}</span>
            <div className="min-w-0">
              <p className="truncate text-headline-sm text-on-surface">{item.authorRole ? `${item.authorName} · ${item.authorRole}` : item.authorName}</p>
              <p className="text-code-sm text-on-surface-variant">{formatRelative(item.postedAt, i18n.language)} · {t('report.id', { id: item.id })}</p>
            </div>
          </div>
          <Icon name="flag" className="text-outline" />
        </header>
        <p dir="auto" className="line-clamp-4 text-body-md text-on-surface">{item.text}</p>
        {item.destinationName && <p className="flex items-center gap-1.5 text-label-md text-on-surface-variant"><Icon name="location_on" className="text-[16px]! text-brand" />{item.destinationName}</p>}
      </article>}

      <section aria-labelledby="report-title" className="relative space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-lg sm:p-8">
        {isSent ? (
          <div role="status" className="flex flex-col items-center gap-4 py-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-secondary-container text-secondary"><Icon name="check_circle" className="text-[32px]!" /></span>
            <div className="space-y-1">
              <h1 id="report-title" className="text-headline-sm text-on-surface">{t('report.sentTitle')}</h1>
              <p className="mx-auto max-w-xs text-body-md text-on-surface-variant">{t('report.sentText')}</p>
            </div>
            <button type="button" onClick={goBack} className="h-10 rounded-lg bg-surface-container-high px-6 text-label-md text-on-surface transition-colors hover:bg-surface-container">{t('report.back')}</button>
          </div>
        ) : (
          <>
            <div className="space-y-1">
              <h1 id="report-title" className="text-headline-md tracking-tight text-on-surface">{t('report.title')}</h1>
              <p className="text-body-md text-on-surface-variant">{t('report.subtitle')}</p>
            </div>
            <ReportForm targetType={type} targetId={id} onSent={() => setSent(true)} onCancel={goBack} />
          </>
        )}
      </section>
    </div>
  )
}
