import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { GuideAvatar } from '@/features/guides/components/GuideAvatar'
import { GuideStatusBadge } from '@/features/guides/components/StatusBadges'
import { cityName } from '@/features/guides/format'
import type { AdminGuide } from '@/features/guides/types'
import { cn } from '@/lib/cn'

interface Props {
  guides: AdminGuide[]
  selectedId: string | undefined
  onSelect: (id: string) => void
}

export function TourGuidesTable({ guides, selectedId, onSelect }: Props) {
  const { t } = useTranslation()
  const head = 'px-4 py-3 text-start font-bold'
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-start text-sm">
        <caption className="sr-only">{t('tourGuides.table.caption')}</caption>
        <thead>
          <tr className="bg-surface-container-low text-label-sm uppercase tracking-wider text-on-surface-variant">
            <th scope="col" className={head}>{t('tourGuides.table.guide')}</th>
            <th scope="col" className={head}>{t('tourGuides.table.city')}</th>
            <th scope="col" className={head}>{t('tourGuides.table.languages')}</th>
            <th scope="col" className={head}>{t('tourGuides.table.domain')}</th>
            <th scope="col" className={head}>{t('tourGuides.table.record')}</th>
            <th scope="col" className={head}>{t('tourGuides.table.status')}</th>
            <th scope="col" className={cn(head, 'text-end')}><span className="sr-only">{t('tourGuides.table.actions')}</span></th>
          </tr>
        </thead>
        <tbody>
          {guides.map((guide) => {
            const selected = guide.id === selectedId
            return (
              <tr key={guide.id} onClick={() => onSelect(guide.id)} className={cn('cursor-pointer transition-colors hover:bg-surface-container-low/70', selected && 'bg-surface-container-low/40')}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <GuideAvatar name={guide.name} src={guide.avatarUrl ?? null} className={cn('size-10 rounded-full text-xs', guide.status === 'suspended' && 'opacity-70 grayscale', selected && 'ring-2 ring-primary-container/30')} />
                    <div className="min-w-0">
                      <button type="button" aria-pressed={selected} onClick={() => onSelect(guide.id)} className="block max-w-full truncate text-start font-semibold hover:text-primary">{guide.name}</button>
                      {guide.licenseNo && <span className="text-code-sm text-on-surface-variant">#{guide.licenseNo}</span>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="block font-medium">{guide.city ? cityName(t, guide.city) : '—'}</span>
                  {guide.area && <span className="text-label-sm text-on-surface-variant">{guide.area}</span>}
                </td>
                <td className="px-4 py-3">
                  <ul className="flex max-w-[170px] flex-wrap gap-1">
                    {(guide.languages ?? []).map((language) => <li key={language.code} className="rounded bg-surface-container-high px-2 py-0.5 text-label-sm">{language.code.toUpperCase()}</li>)}
                  </ul>
                </td>
                <td className="px-4 py-3"><span className="line-clamp-1">{guide.title || '—'}</span></td>
                <td className="px-4 py-3">
                  {guide.reviewCount && guide.reviewCount > 0 && guide.rating !== undefined ? (
                    <span className="flex items-center gap-1.5">
                      <span className="font-bold">{guide.rating.toFixed(2)}</span>
                      <Icon name="star" className="text-[16px]! text-tertiary [font-variation-settings:'FILL'_1]" />
                      {guide.yearsExperience !== undefined && <span className="text-label-sm text-on-surface-variant">· {t('tourGuides.table.years', { count: guide.yearsExperience })}</span>}
                    </span>
                  ) : <span className="text-on-surface-variant">—</span>}
                </td>
                <td className="px-4 py-3"><GuideStatusBadge status={guide.status} /></td>
                <td className="px-4 py-3 text-end">
                  <button type="button" aria-label={t('tourGuides.table.inspect', { name: guide.name })} onClick={(event) => { event.stopPropagation(); onSelect(guide.id) }}
                    className="rounded-lg p-1.5 text-secondary transition-colors hover:bg-surface-container-high">
                    <Icon name="visibility" className="text-[18px]!" />
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
