import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { languageName } from '../format'
import { defaultGuideFilters, destinations, guideCategories, languageCodes, priceRanges, ratingFilters } from '../options'
import type { GuideFilters as Filters } from '../types'

interface SelectProps {
  label: string
  icon: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}

function FilterSelect({ label, icon, value, onChange, children }: SelectProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="flex items-center gap-1 text-label-sm text-on-surface-variant">
        <Icon name={icon} className="text-[15px]! text-secondary" />
        {label}
      </label>
      <div className="relative">
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full appearance-none rounded-lg bg-surface-container-low ps-3 pe-8 text-sm outline-brand focus:bg-surface-container">
          {children}
        </select>
        <Icon name="expand_more" className="pointer-events-none absolute end-2.5 top-3 text-[18px]! text-on-surface-variant" />
      </div>
    </div>
  )
}

interface Props {
  filters: Filters
  /** Number of guides available right now, for the small counter next to the category pills */
  availableCount?: number
  onChange: (patch: Partial<Filters>) => void
}

export function GuideFilters({ filters, availableCount, onChange }: Props) {
  const { t, i18n } = useTranslation()
  const isFiltered = JSON.stringify({ ...filters, page: 1, sort: 'recommended' }) !== JSON.stringify(defaultGuideFilters)
  return (
    <section aria-label={t('guides.filters.label')} className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={t('guides.filters.category')}>
          {(['all', ...guideCategories] as const).map((category) => (
            <button key={category} type="button" aria-pressed={filters.category === category} onClick={() => onChange({ category })}
              className={cn('shrink-0 rounded-full px-4 py-2 text-label-md transition', filters.category === category ? 'bg-primary-container text-white shadow-sm' : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container')}>
              {t(`guides.categories.${category}`)}
            </button>
          ))}
        </div>
        {availableCount !== undefined && (
          <span className="hidden shrink-0 items-center gap-2 text-label-sm text-on-surface-variant lg:flex">
            <span className="size-2 rounded-full bg-secondary" />
            {t('guides.availableNow', { count: availableCount })}
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 items-end gap-2 rounded-2xl border border-border/50 bg-surface-container-lowest p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <FilterSelect label={t('guides.filters.destination')} icon="location_on" value={filters.city} onChange={(city) => onChange({ city })}>
          <option value="all">{t('guides.filters.allEgypt')}</option>
          {destinations.map((slug) => <option key={slug} value={slug}>{t(`guides.cities.${slug}`)}</option>)}
        </FilterSelect>
        <FilterSelect label={t('guides.filters.language')} icon="translate" value={filters.language} onChange={(language) => onChange({ language })}>
          <option value="any">{t('guides.filters.anyLanguage')}</option>
          {languageCodes.map((code) => <option key={code} value={code}>{languageName(code, i18n.language)}</option>)}
        </FilterSelect>
        <FilterSelect label={t('guides.filters.price')} icon="payments" value={filters.price} onChange={(price) => onChange({ price: price as Filters['price'] })}>
          {priceRanges.map((range) => <option key={range} value={range}>{t(`guides.filters.prices.${range}`)}</option>)}
        </FilterSelect>
        <FilterSelect label={t('guides.filters.rating')} icon="star" value={filters.rating} onChange={(rating) => onChange({ rating: rating as Filters['rating'] })}>
          {ratingFilters.map((value) => <option key={value} value={value}>{t(`guides.filters.ratings.${value.replace('.', '_')}`)}</option>)}
        </FilterSelect>
        <button type="button" disabled={!isFiltered} onClick={() => onChange({ ...defaultGuideFilters, sort: filters.sort })}
          className="flex h-11 items-center justify-center gap-1.5 rounded-lg bg-surface-container-low px-4 text-label-md text-on-surface-variant transition hover:bg-surface-container-high disabled:opacity-50">
          <Icon name="restart_alt" className="text-[18px]!" />
          {t('guides.filters.reset')}
        </button>
      </div>
    </section>
  )
}
