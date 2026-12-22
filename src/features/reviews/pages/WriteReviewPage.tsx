import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { paths } from '@/routes/paths'
import { MyReviews } from '../components/MyReviews'
import { ReviewForm } from '../components/ReviewForm'
import { useReviewTarget } from '../hooks/useReviews'
import type { Review } from '../types'

/** A review sent here from another destination's page through the router state, kept only if it belongs to this destination */
function reviewFromState(state: unknown, destinationId: string): Review | undefined {
  const review = (state as { review?: Review } | null)?.review
  return review?.destinationId === destinationId ? review : undefined
}

// The key gives each destination a fresh page state
export function WriteReviewPage() {
  const { id = '' } = useParams()
  return <WriteReview key={id} id={id} />
}

function WriteReview({ id }: { id: string }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const target = useReviewTarget(id)
  const [editing, setEditing] = useState(() => reviewFromState(location.state, id))
  const [isSaved, setSaved] = useState(false)
  // Changing the version gives a fresh, empty form
  const [version, setVersion] = useState(0)

  if (target.isPending) return <LoadingState />
  if (target.isError) return <ErrorState onRetry={() => void target.refetch()} />
  const place = target.data

  // A review can only be edited on its own destination's page, so reviews of other places open there
  const edit = (review: Review) => {
    if (review.destinationId !== id) {
      void navigate(paths.writeReview.replace(':id', review.destinationId), { state: { review } })
      return
    }
    setSaved(false)
    setEditing(review)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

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
        <section className="space-y-5 rounded-xl border border-border/50 bg-surface-container-lowest p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold">{t('acc.review.title', { name: place.name })}</h1>
              <p className="text-sm text-on-surface-variant">{t('acc.review.subtitle')}</p>
            </div>
            {place.imageUrl && <img src={place.imageUrl} alt="" className="size-12 shrink-0 rounded-lg bg-surface-container object-cover" />}
          </div>
          {isSaved && <p role="status" className="rounded-lg bg-secondary-fixed p-3 text-sm text-on-secondary-fixed">{t('acc.review.saved')}</p>}
          <ReviewForm key={`${editing?.id ?? 'new'}-${version}`} destinationId={id} review={editing}
            onDone={() => { setSaved(true); reset() }}
            onCancel={() => (editing ? reset() : void navigate(-1))} />
        </section>
        <div className="space-y-5">
          <MyReviews onEdit={edit}
            onDeleted={(deleted) => { if (editing?.id === deleted) reset() }} />
          <Link to={paths.help} className="flex items-center gap-3 rounded-xl border border-border/50 bg-surface-container-lowest p-4 shadow-sm">
            <Icon name="flag" className="text-brand" />
            <span className="flex-1"><span className="block text-xs font-semibold">{t('acc.review.guidelines')}</span><span className="text-xs text-on-surface-variant">{t('acc.review.guidelinesHint')}</span></span>
            <Icon name="arrow_forward" className="text-[18px]! rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </div>
  )
}
