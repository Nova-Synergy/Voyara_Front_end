import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { paths } from '@/routes/paths'
import { MyReviews } from '../components/MyReviews'
import { ReviewForm } from '../components/ReviewForm'
import { useReviewTarget } from '../hooks/useReviews'
import type { Review } from '../types'

export function WriteReviewPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { id = '' } = useParams()
  const target = useReviewTarget(id)
  const [editing, setEditing] = useState<Review>()
  const [isSaved, setSaved] = useState(false)
  // Changing the version gives a fresh, empty form
  const [version, setVersion] = useState(0)

  if (target.isPending) return <LoadingState />
  if (target.isError) return <ErrorState onRetry={() => void target.refetch()} />
  const place = target.data
  const name = editing?.destinationName ?? place.name

  const reset = () => {
    setEditing(undefined)
    setVersion((value) => value + 1)
  }

  return (
    <div className="space-y-5">
      <PageBackground />
      <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <Link to={paths.destinations}>{t('footer.destinations')}</Link>
        <Icon name="chevron_right" className="text-[14px]! rtl:-scale-x-100" />
        <Link to={paths.destinationDetails.replace(':id', id)}>{place.name}</Link>
        <Icon name="chevron_right" className="text-[14px]! rtl:-scale-x-100" />
        <span className="text-sm font-normal">{t('acc.review.crumb')}</span>
      </nav>
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <section className="space-y-5 rounded-xl bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold">{t('acc.review.title', { name })}</h1>
              <p className="text-sm text-on-surface-variant">{t('acc.review.subtitle')}</p>
            </div>
            {!editing && place.imageUrl && <img src={place.imageUrl} alt="" className="size-12 shrink-0 rounded-lg bg-surface-container object-cover" />}
          </div>
          {isSaved && <p role="status" className="rounded-lg bg-secondary-fixed p-3 text-sm text-on-secondary-fixed">{t('acc.review.saved')}</p>}
          <ReviewForm key={`${editing?.id ?? 'new'}-${version}`} destinationId={id} review={editing}
            onDone={() => { setSaved(true); reset() }}
            onCancel={() => (editing ? reset() : void navigate(-1))} />
        </section>
        <div className="space-y-5">
          <MyReviews onEdit={(review) => { setSaved(false); setEditing(review); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
            onDeleted={(deleted) => { if (editing?.id === deleted) reset() }} />
          <Link to={paths.help} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
            <Icon name="flag" className="text-brand" />
            <span className="flex-1"><span className="block text-xs font-semibold">{t('acc.review.guidelines')}</span><span className="text-xs text-on-surface-variant">{t('acc.review.guidelinesHint')}</span></span>
            <Icon name="arrow_forward" className="text-[18px]! rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </div>
  )
}
