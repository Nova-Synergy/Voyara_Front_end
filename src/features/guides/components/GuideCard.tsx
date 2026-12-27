import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { cityName, languageName } from '../format'
import { guideProfilePath } from '../links'
import type { Guide } from '../types'
import { GuideAvatar } from './GuideAvatar'

export function GuideCard({ guide }: { guide: Guide }) {
  const { t, i18n } = useTranslation()
  return (
    <li>
      <Link to={guideProfilePath(guide.id)} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/50 bg-surface-container-lowest shadow-sm transition hover:shadow-md">
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-container-low">
          <GuideAvatar name={guide.name} src={guide.avatarUrl} className="size-full rounded-none text-5xl object-top transition-transform duration-500 group-hover:scale-[1.02]" />
          <span className="absolute start-3 top-3 flex items-center gap-1.5 rounded-full bg-surface-container-lowest/90 px-2.5 py-1 text-label-sm text-secondary shadow-sm backdrop-blur-sm">
            <Icon name="verified" className="text-[14px]! [font-variation-settings:'FILL'_1]" />
            {t('guides.license', { number: guide.licenseNo })}
          </span>
          {guide.availableToday && (
            <span className="absolute bottom-3 end-3 flex items-center gap-1.5 rounded-lg bg-surface-container-lowest/90 px-2.5 py-1 text-label-sm text-on-surface shadow-sm backdrop-blur-sm">
              <span className="size-2 rounded-full bg-success" />
              {t('guides.availableToday')}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col justify-between gap-4 p-4">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-headline-sm transition-colors group-hover:text-primary">{guide.name}</h2>
                <span className="mt-0.5 inline-block rounded bg-surface-container px-2 py-0.5 text-label-sm text-primary">{guide.title}</span>
              </div>
              {guide.reviewCount > 0 && (
                <span className="flex shrink-0 items-center gap-1 rounded-md bg-surface-container-high px-2 py-1 text-label-md">
                  <Icon name="star" className="text-[16px]! text-tertiary [font-variation-settings:'FILL'_1]" />
                  {guide.rating.toFixed(2)}
                  <span className="text-xs font-normal text-on-surface-variant">({guide.reviewCount})</span>
                </span>
              )}
            </div>
            <p className="flex items-center gap-1 text-sm text-on-surface-variant">
              <Icon name="location_on" className="text-[16px]! text-secondary" />
              {[cityName(t, guide.city), guide.area].filter(Boolean).join(' · ')}
            </p>
            <p className="line-clamp-2 text-sm text-on-surface-variant">{guide.bio}</p>
            <ul className="flex flex-wrap gap-1.5 pt-1">
              {guide.languages.map((language) => (
                <li key={language.code} className="rounded-full bg-surface-container-low px-2 py-0.5 text-label-sm">
                  {languageName(language.code, i18n.language)}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="block text-label-sm text-on-surface-variant">{t('guides.session')}</span>
              <span className="text-headline-sm">{t('guides.price', { amount: guide.rate.toLocaleString(i18n.language) })}</span>
              <span className="ms-1 text-xs text-on-surface-variant">{t('guides.perHours', { hours: guide.rateHours })}</span>
            </div>
            <span className="flex h-10 items-center gap-1 rounded-lg bg-surface-container-high px-4 text-label-md text-primary transition-colors group-hover:bg-primary-container group-hover:text-white">
              {t('guides.viewProfile')}
              <Icon name="arrow_forward" className="text-[16px]! rtl:-scale-x-100" />
            </span>
          </div>
        </div>
      </Link>
    </li>
  )
}
