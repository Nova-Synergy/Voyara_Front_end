import { useEffect, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { getErrorMessage } from '@/api/errors'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { paths } from '@/routes/paths'
import { USE_MOCKS } from '@/lib/mock'
import { useAddStop, useJourney } from '@/features/journey/hooks/useJourney'

const MAX_FILE_SIZE = 15 * 1024 * 1024
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/heif']

type SampleScan = {
  id: string
  name: string
  price: string
  market: string
  age: string
  match: string
  icon: string
}

const sampleScans: SampleScan[] = [
  {
    id: 'scarab',
    name: 'scarab',
    price: '450–620 EGP',
    market: 'Luxor Market',
    age: '10m ago',
    match: '98%',
    icon: 'bug_report',
  },
  {
    id: 'fanous',
    name: 'fanous',
    price: '680–850 EGP',
    market: 'Khan el-Khalili',
    age: '2h ago',
    match: '94%',
    icon: 'light',
  },
  {
    id: 'papyrus',
    name: 'papyrus',
    price: '220–310 EGP',
    market: 'Giza Plateau',
    age: 'Yesterday',
    match: '96%',
    icon: 'history_edu',
  },
]

function SampleItemArtwork({ icon, compact = false }: { icon: string; compact?: boolean }) {
  return (
    <div aria-hidden="true" className={`flex size-full items-center justify-center bg-gradient-to-br from-tertiary-fixed via-surface-container to-secondary-container ${compact ? 'min-h-40' : ''}`}>
      <span className={`flex items-center justify-center rounded-full bg-surface-container-lowest/70 text-secondary shadow-sm ${compact ? 'size-20' : 'size-36'}`}>
        <Icon name={icon} className={compact ? 'text-[52px]!' : 'text-[96px]!'} />
      </span>
    </div>
  )
}

export function FairPricePage() {
  const { t } = useTranslation()
  const journeyQuery = useJourney()
  const journey = journeyQuery.data
  const addStop = useAddStop(journey?.id ?? '')
  const cameraInput = useRef<HTMLInputElement>(null)
  const galleryInput = useRef<HTMLInputElement>(null)
  const [selectedPhoto, setSelectedPhoto] = useState<{ file: File; url: string } | null>(null)
  const [photoMessage, setPhotoMessage] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [scans, setScans] = useState(sampleScans)
  const [actionMessage, setActionMessage] = useState('')
  const [isAssistantOpen, setIsAssistantOpen] = useState(false)
  const [phraseMessage, setPhraseMessage] = useState('')

  useEffect(() => {
    return () => {
      if (selectedPhoto) URL.revokeObjectURL(selectedPhoto.url)
    }
  }, [selectedPhoto])

  function choosePhoto(file?: File) {
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setPhotoMessage(t('fairPrice.errors.fileType'))
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setPhotoMessage(t('fairPrice.errors.fileSize'))
      return
    }
    setSelectedPhoto({ file, url: URL.createObjectURL(file) })
    setPhotoMessage(t('fairPrice.photoSelected', { name: file.name }))
    setActionMessage('')
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    choosePhoto(event.dataTransfer.files[0])
  }

  function saveToJourney() {
    if (!journey) {
      setActionMessage(t('fairPrice.noJourney'))
      return
    }
    const day = journey.days[0]
    if (!day) {
      setActionMessage(t('fairPrice.noJourneyDay'))
      return
    }
    const startTime = day.startTime || '09:00'
    const [hours, minutes] = startTime.split(':').map(Number)
    const endTime = `${String((hours + Math.floor((minutes + 15) / 60)) % 24).padStart(2, '0')}:${String((minutes + 15) % 60).padStart(2, '0')}`
    addStop.mutate(
      {
        dayId: day.id,
        dayNumber: 1,
        input: {
          destinationId: '',
          name: t('fairPrice.savedStopName'),
          startTime,
          endTime,
        },
      },
      { onSuccess: () => setActionMessage(t('fairPrice.saved')) },
    )
  }

  async function shareValuation() {
    const text = t('fairPrice.shareText')
    try {
      if (navigator.share) {
        await navigator.share({ title: t('fairPrice.title'), text })
        setActionMessage(t('fairPrice.shared'))
      } else {
        await navigator.clipboard.writeText(`${text} ${window.location.href}`)
        setActionMessage(t('fairPrice.copied'))
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      setActionMessage(t('fairPrice.shareFailed'))
    }
  }

  async function copyPhrase(phrase: string) {
    try {
      await navigator.clipboard.writeText(phrase)
      setPhraseMessage(t('fairPrice.phraseCopied'))
    } catch {
      setPhraseMessage(t('fairPrice.phraseCopyFailed'))
    }
  }

  return (
    <div className="space-y-8">
      <PageBackground />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label={t('fairPrice.breadcrumbs')} className="flex items-center gap-2 text-label-md text-on-surface-variant">
          <Link to={paths.home} className="flex items-center gap-1 transition-colors hover:text-primary">
            <Icon name="home" className="text-[16px]!" />
            {t('nav.home')}
          </Link>
          <span aria-hidden="true" className="text-outline-variant">/</span>
          <span aria-current="page" className="font-semibold text-primary">{t('fairPrice.breadcrumb')}</span>
        </nav>
        <div className="flex items-center gap-2 rounded-full bg-surface-container-low px-3 py-1.5 text-label-sm text-secondary">
          <span aria-hidden="true" className="size-2 rounded-full bg-secondary" />
          <span>{t('fairPrice.marketStatus')}</span>
        </div>
      </div>

      <header className="max-w-3xl space-y-2">
        <p className="flex items-center gap-2 text-label-sm font-bold uppercase tracking-widest text-primary">
          <Icon name="verified" className="text-[16px]!" />
          {t('fairPrice.kicker')}
        </p>
        <h1 className="text-headline-xl text-on-surface">{t('fairPrice.title')}</h1>
        <p className="text-body-lg leading-relaxed text-on-surface-variant">{t('fairPrice.description')}</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <section aria-labelledby="visual-appraisal-title" className="space-y-4 lg:col-span-5">
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-2xl bg-surface-container-lowest p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 id="visual-appraisal-title" className="flex items-center gap-2 text-headline-sm text-on-surface">
                <Icon name="center_focus_strong" className="text-[22px]! text-primary" />
                {t('fairPrice.visualAppraisal')}
              </h2>
              <span className="rounded-full bg-secondary-container/40 px-2.5 py-1 text-label-sm text-on-secondary-container">{t('fairPrice.demoBadge')}</span>
            </div>

            <input ref={cameraInput} type="file" accept={ACCEPTED_TYPES.join(',')} capture="environment" className="hidden" onChange={(event) => { choosePhoto(event.target.files?.[0]); event.target.value = '' }} />
            <input ref={galleryInput} type="file" accept={ACCEPTED_TYPES.join(',')} className="hidden" onChange={(event) => { choosePhoto(event.target.files?.[0]); event.target.value = '' }} />

            <div
              role="button"
              tabIndex={0}
              onClick={() => galleryInput.current?.click()}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  galleryInput.current?.click()
                }
              }}
              onDragOver={(event) => { event.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex min-h-64 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl bg-surface-container-low p-6 text-center outline-2 outline-dashed outline-offset-[-8px] transition-colors focus-visible:outline-primary ${isDragging ? 'outline-primary' : 'outline-secondary/40 hover:bg-surface-container'}`}
            >
              {selectedPhoto ? (
                <img src={selectedPhoto.url} alt={t('fairPrice.photoPreview')} className="max-h-44 max-w-full rounded-lg object-contain shadow-sm" />
              ) : (
                <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full bg-surface-container text-secondary shadow-sm">
                  <Icon name="photo_camera" className="text-[32px]!" />
                </span>
              )}
              <span className="text-headline-sm text-on-surface">
                {selectedPhoto ? selectedPhoto.file.name : t('fairPrice.dropTitle')}
              </span>
              <span className="text-body-md text-on-surface-variant">{t('fairPrice.dropSubtitle')}</span>
              <span className="rounded bg-surface-container-lowest px-3 py-1 text-code-sm text-outline">{t('fairPrice.fileLimit')}</span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => cameraInput.current?.click()} className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary-container px-4 text-label-md text-on-primary shadow-sm transition hover:bg-primary">
                <Icon name="photo_camera" className="text-[18px]!" />
                {t('fairPrice.scanCamera')}
              </button>
              <button type="button" onClick={() => galleryInput.current?.click()} className="flex h-11 items-center justify-center gap-2 rounded-lg bg-surface-container-lowest px-4 text-label-md text-secondary ring-[1.5px] ring-inset ring-secondary transition hover:bg-surface-container-low">
                <Icon name="add_photo_alternate" className="text-[18px]!" />
                {t('fairPrice.browseGallery')}
              </button>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-surface-container-low p-3 text-body-md text-on-surface-variant">
              <Icon name="info" className="mt-0.5 text-[18px]! text-tertiary" />
              <p>{t('fairPrice.analysisNotice')}</p>
            </div>
            {photoMessage && <p role="status" className="text-sm text-on-surface-variant">{photoMessage}</p>}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-xl bg-tertiary-container/15 text-tertiary">
                <Icon name="balance" className="text-[22px]!" />
              </span>
              <div>
                <p className="text-[15px] font-bold text-on-surface">{t('fairPrice.hagglingTitle')}</p>
                <p className="text-body-md text-on-surface-variant">{t('fairPrice.hagglingDescription')}</p>
              </div>
            </div>
            <span className="shrink-0 text-headline-md font-extrabold text-tertiary">+35–60%</span>
          </div>
        </section>

        <section aria-labelledby="sample-valuation-title" className="overflow-hidden rounded-2xl bg-surface-container-lowest shadow-md lg:col-span-7">
          <div className="relative h-64 overflow-hidden bg-surface-container sm:h-80">
            <SampleItemArtwork icon={sampleScans[0].icon} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute start-4 top-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-primary-container px-3 py-1 text-label-sm uppercase tracking-wider text-on-primary">{t('fairPrice.exampleBadge')}</span>
              <span className="rounded-full bg-surface-container-lowest/90 px-3 py-1 text-label-sm text-on-surface">{t('fairPrice.matchBadge')}</span>
            </div>
            <div className="absolute inset-x-4 bottom-4 text-white">
              <p className="text-label-sm uppercase tracking-widest text-white/80">{t('fairPrice.sampleOrigin')}</p>
              <h2 id="sample-valuation-title" className="text-headline-lg text-white">{t('fairPrice.sampleItem')}</h2>
            </div>
          </div>

          <div className="flex flex-col gap-5 p-5 sm:gap-6 sm:p-6">
            <div className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-low p-4 sm:flex-row sm:items-center">
              <div>
                <span className="block text-label-md text-on-surface-variant">{t('fairPrice.sampleValue')}</span>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-headline-xl font-black tracking-tight text-primary">450–620</span>
                  <span className="text-headline-md font-bold text-primary">EGP</span>
                  <span className="text-label-md text-on-surface-variant">(~$9.50–$13.00 USD)</span>
                </div>
              </div>
              <div className="sm:text-end">
                <span className="block text-label-sm font-bold uppercase tracking-wider text-secondary">{t('fairPrice.sourceAuthority')}</span>
                <span className="text-body-md-medium text-on-surface">{t('fairPrice.sampleSource')}</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-label-sm font-bold uppercase tracking-wider text-outline">{t('fairPrice.attributes')}</span>
              <div className="flex flex-wrap gap-2">
                {(['material', 'size', 'craftsmanship', 'origin'] as const).map((attribute) => (
                  <span key={attribute} className="flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-1.5 text-label-md text-on-surface">
                    <Icon name={{ material: 'category', size: 'straighten', craftsmanship: 'brush', origin: 'location_on' }[attribute]} className="text-[16px]! text-secondary" />
                    {t(`fairPrice.attributesList.${attribute}`)}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-surface-container-high/60 p-3 text-label-md leading-normal text-on-surface-variant">
              <Icon name="info" className="mt-0.5 shrink-0 text-[20px]! text-tertiary" />
              <p><strong className="text-on-surface">{t('fairPrice.cautionTitle')}</strong> {t('fairPrice.caution')}</p>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-headline-sm text-on-surface">{t('fairPrice.breakdownTitle')}</h3>
                <span className="text-label-sm text-outline">{t('fairPrice.medianTarget')}</span>
              </div>
              <div className="flex h-3 overflow-hidden rounded-full bg-surface-container shadow-inner" aria-label={t('fairPrice.breakdownTitle')}>
                <span className="h-full w-[35%] bg-secondary" title={t('fairPrice.breakdown.material')} />
                <span className="h-full w-[46%] bg-primary" title={t('fairPrice.breakdown.labor')} />
                <span className="h-full w-[19%] bg-tertiary-container" title={t('fairPrice.breakdown.margin')} />
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {(['material', 'labor', 'margin'] as const).map((factor) => (
                  <div key={factor} className="flex flex-col rounded-lg bg-surface-container-low p-3">
                    <span className="flex items-center gap-1.5 text-label-sm font-semibold uppercase text-on-surface-variant">
                      <span className={`size-2 rounded-full ${factor === 'material' ? 'bg-secondary' : factor === 'labor' ? 'bg-primary' : 'bg-tertiary'}`} />
                      {t(`fairPrice.breakdown.${factor}`)}
                    </span>
                    <span className="mt-1 text-headline-sm text-on-surface">{t(`fairPrice.breakdown.${factor}Value`)}</span>
                    <span className="text-code-sm text-on-surface-variant">{t(`fairPrice.breakdown.${factor}Detail`)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/50 pt-4">
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={saveToJourney} disabled={!USE_MOCKS || addStop.isPending || journeyQuery.isPending} title={!USE_MOCKS ? 'This sample price reference is not a catalog destination.' : undefined} className="flex h-11 items-center gap-2 rounded-lg bg-primary-container px-4 text-label-md text-on-primary shadow-sm transition hover:bg-primary disabled:cursor-wait disabled:opacity-60">
                  <Icon name="bookmark_add" className="text-[18px]!" />
                  {t(addStop.isPending ? 'fairPrice.saving' : 'fairPrice.save')}
                </button>
                <button type="button" onClick={() => void shareValuation()} className="flex h-11 items-center gap-2 rounded-lg bg-surface-container-lowest px-4 text-label-md text-secondary ring-[1.5px] ring-inset ring-secondary transition hover:bg-surface-container-low">
                  <Icon name="share" className="text-[18px]!" />
                  {t('fairPrice.share')}
                </button>
              </div>
              <span className="flex items-center gap-1 text-label-sm text-on-surface-variant">
                <Icon name="update" className="text-[16px]! text-secondary" />
                {t('fairPrice.sampleUpdated')}
              </span>
            </div>
            {actionMessage && <p role="status" className="text-sm text-on-surface-variant">{actionMessage}</p>}
            {journeyQuery.isError && <p role="alert" className="text-sm text-danger">{t('fairPrice.journeyLoadError')}</p>}
            {addStop.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(addStop.error, t('common.error'))}</p>}
          </div>
        </section>
      </div>

      <section aria-labelledby="recent-scans-title" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 id="recent-scans-title" className="text-headline-md text-on-surface">{t('fairPrice.recentScans')}</h2>
            <span className="rounded-full bg-surface-container px-2.5 py-1 text-label-sm text-on-surface-variant">{t('fairPrice.sampleCount', { count: scans.length })}</span>
          </div>
          <button type="button" disabled={scans.length === 0} onClick={() => setScans([])} className="flex items-center gap-1 py-1 text-label-md text-on-surface-variant transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-50">
            <Icon name="delete_sweep" className="text-[16px]!" />
            {t('fairPrice.clearHistory')}
          </button>
        </div>
        {scans.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-3">
            {scans.map((scan) => (
              <article key={scan.id} className="flex flex-col gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm transition-shadow hover:shadow-md">
                <div className="relative h-40 overflow-hidden rounded-lg bg-surface-container">
                  <SampleItemArtwork icon={scan.icon} compact />
                  <span className="absolute end-2 top-2 rounded-full bg-secondary px-2 py-0.5 text-label-sm text-on-secondary dark:bg-[#0e7476]">{t('fairPrice.match', { match: scan.match })}</span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-headline-sm leading-tight text-on-surface">{t(`fairPrice.history.${scan.name}`)}</h3>
                  <span className="shrink-0 text-label-md font-bold text-primary">{scan.price}</span>
                </div>
                <div className="flex items-center justify-between text-body-md text-on-surface-variant">
                  <span className="flex items-center gap-1"><Icon name="storefront" className="text-[15px]! text-outline" />{t(`fairPrice.history.${scan.market}`)}</span>
                  <span className="text-label-sm text-outline">{t(`fairPrice.history.${scan.age}`)}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-surface-container-lowest p-6 text-center text-body-md text-on-surface-variant">{t('fairPrice.historyEmpty')}</p>
        )}
      </section>

      <section className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-surface-container-low via-surface-container to-surface-container-low p-5 shadow-sm md:flex-row sm:p-6">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary shadow-sm">
            <Icon name="handshake" className="text-[28px]!" />
          </span>
          <div>
            <h2 className="text-headline-sm text-on-surface">{t('fairPrice.negotiationTitle')}</h2>
            <p className="text-body-md text-on-surface-variant">{t('fairPrice.negotiationDescription')}</p>
          </div>
        </div>
        <button type="button" onClick={() => { setPhraseMessage(''); setIsAssistantOpen(true) }} className="flex h-11 shrink-0 items-center gap-2 rounded-lg bg-surface-container-lowest px-5 text-label-md text-primary shadow-sm transition hover:bg-surface-container-high">
          <Icon name="chat" className="text-[18px]!" />
          {t('fairPrice.openNegotiation')}
        </button>
      </section>

      {isAssistantOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsAssistantOpen(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="negotiation-title" className="w-full max-w-lg space-y-4 rounded-2xl border border-border bg-surface-container-lowest p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-label-sm uppercase tracking-wider text-primary">{t('fairPrice.negotiationKicker')}</p>
                <h2 id="negotiation-title" className="mt-1 text-headline-md">{t('fairPrice.negotiationTitle')}</h2>
              </div>
              <button type="button" aria-label={t('fairPrice.close')} onClick={() => setIsAssistantOpen(false)} className="flex size-9 items-center justify-center rounded-full text-muted hover:bg-sand">
                <Icon name="close" />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant">{t('fairPrice.negotiationNote')}</p>
            {(['phraseOne', 'phraseTwo'] as const).map((phraseKey) => (
              <div key={phraseKey} className="flex items-center justify-between gap-3 rounded-xl bg-surface-container-low p-4">
                <p className="text-body-md-medium text-on-surface">{t(`fairPrice.${phraseKey}`)}</p>
                <button type="button" onClick={() => void copyPhrase(t(`fairPrice.${phraseKey}`))} aria-label={t('fairPrice.copyPhrase')} className="flex size-9 shrink-0 items-center justify-center rounded-lg text-secondary hover:bg-surface-container-lowest">
                  <Icon name="content_copy" />
                </button>
              </div>
            ))}
            {phraseMessage && <p role="status" className="text-sm text-on-surface-variant">{phraseMessage}</p>}
          </section>
        </div>
      )}
    </div>
  )
}
