import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { MySuggestions } from '../components/MySuggestions'
import { SuggestPlaceForm } from '../components/SuggestPlaceForm'
import { useMySuggestions } from '../hooks/useSuggestions'

export function SuggestPlacePage() {
  const { t } = useTranslation()
  const approved = useMySuggestions().data?.filter((item) => item.status === 'approved').length

  return (
    <div className="space-y-6">
      <PageBackground />
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-1">
          <p className="inline-flex items-center gap-2 text-label-sm font-bold uppercase tracking-wider text-primary">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-primary-container" />{t('suggest.kicker')}
          </p>
          <h1 className="text-headline-lg tracking-tight text-on-surface">{t('suggest.title')}</h1>
          <p className="max-w-xl text-body-md text-on-surface-variant">{t('suggest.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-xl bg-surface-container-low px-4 py-2 md:self-auto">
          <Icon name="verified_user" className="text-[20px]! text-secondary" />
          <div className="flex flex-col">
            <span className="text-label-sm leading-none text-on-surface-variant">{t('suggest.speed')}</span>
            <span className="text-headline-sm leading-snug text-on-surface">{t('suggest.speedValue')}</span>
          </div>
          <div aria-hidden="true" className="mx-1 h-7 w-px bg-surface-container-highest" />
          <Icon name="rate_review" className="text-[20px]! text-tertiary" />
          <div className="flex flex-col">
            <span className="text-label-sm leading-none text-on-surface-variant">{t('suggest.approvals')}</span>
            <span className="text-headline-sm leading-snug text-on-surface">{approved === undefined ? '—' : t('suggest.approvalsValue', { total: approved })}</span>
          </div>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <section className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-headline-sm text-on-surface">
              <Icon name="add_location_alt" className="text-[22px]! text-primary" />{t('suggest.form.title')}
            </h2>
            <span className="rounded bg-surface-container-low px-2 py-0.5 text-code-sm text-on-surface-variant">{t('suggest.form.allRequired')}</span>
          </div>
          <SuggestPlaceForm />
        </section>

        <div className="flex flex-col gap-6 lg:col-span-5">
          <aside className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
            <div className="relative flex h-44 items-end justify-between gap-3 bg-linear-to-br from-secondary to-primary-container p-4 text-on-primary">
              <Icon name="temple_hindu" className="absolute end-4 top-4 text-[72px]! opacity-20" />
              <div className="flex flex-col">
                <span className="text-label-sm uppercase tracking-wider text-secondary-fixed">{t('suggest.spotlight.kicker')}</span>
                <span className="text-headline-sm">{t('suggest.spotlight.name')}</span>
              </div>
              <span className="shrink-0 rounded-full bg-white/20 px-2.5 py-1 text-label-sm">{t('suggest.spotlight.badge')}</span>
            </div>
            <p className="p-4 text-body-md text-on-surface-variant">{t('suggest.spotlight.tip')}</p>
          </aside>
          <MySuggestions />
        </div>
      </div>
    </div>
  )
}
