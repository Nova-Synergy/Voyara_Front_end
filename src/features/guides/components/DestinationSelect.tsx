import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { cityName } from '../format'
import { guideCityGroups } from '../options'

interface Props {
  /** City slug or "all" */
  value: string
  onChange: (city: string) => void
}

const optionClass = (selected: boolean) =>
  cn('w-full rounded-lg px-3 py-2 text-start text-sm', selected ? 'bg-primary-container text-white' : 'hover:bg-surface-container')

/** Destination filter: a list of regions, each opening to show its cities. */
export function DestinationSelect({ value, onChange }: Props) {
  const { t } = useTranslation()
  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [openRegion, setOpenRegion] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const closeIfOutside = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeIfOutside)
    document.addEventListener('focusin', closeIfOutside)
    return () => {
      document.removeEventListener('pointerdown', closeIfOutside)
      document.removeEventListener('focusin', closeIfOutside)
    }
  }, [open])

  const toggle = () => {
    // Start with the chosen city's region open, so the choice is visible
    if (!open) setOpenRegion(guideCityGroups.find((group) => group.cities.some(([slug]) => slug === value))?.region ?? null)
    setOpen(!open)
  }

  const close = () => {
    setOpen(false)
    buttonRef.current?.focus()
  }

  const choose = (city: string) => {
    onChange(city)
    close()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !open) return
    event.preventDefault()
    close()
  }

  return (
    <div ref={rootRef} onKeyDown={onKeyDown} className="flex flex-col gap-1">
      <span id={`${id}-label`} className="flex items-center gap-1 text-label-sm text-on-surface-variant">
        <Icon name="location_on" className="text-[15px]! text-secondary" />
        {t('guides.filters.destination')}
      </span>
      <div className="relative">
        <button ref={buttonRef} type="button" onClick={toggle} aria-expanded={open} aria-controls={`${id}-panel`} aria-labelledby={`${id}-label ${id}-value`}
          className="flex h-11 w-full items-center justify-between gap-2 rounded-lg bg-surface-container-low ps-3 pe-2.5 text-start text-sm outline-brand focus:bg-surface-container">
          <span id={`${id}-value`} className="truncate">{value === 'all' ? t('guides.filters.allEgypt') : cityName(t, value)}</span>
          <Icon name="expand_more" className={cn('text-[18px]! text-on-surface-variant transition-transform', open && 'rotate-180')} />
        </button>
        {open && (
          <div id={`${id}-panel`} className="absolute start-0 top-full z-30 mt-1 max-h-80 w-full min-w-60 overflow-y-auto rounded-xl border border-border/50 bg-surface-container-lowest p-1.5 shadow-lg">
            <button type="button" aria-pressed={value === 'all'} onClick={() => choose('all')} className={optionClass(value === 'all')}>
              {t('guides.filters.allEgypt')}
            </button>
            {guideCityGroups.map((group) => {
              const expanded = openRegion === group.region
              return (
                <div key={group.region}>
                  <button type="button" aria-expanded={expanded} onClick={() => setOpenRegion(expanded ? null : group.region)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-start text-sm font-semibold hover:bg-surface-container">
                    {t(`guides.regions.${group.region}`)}
                    <Icon name="expand_more" className={cn('text-[18px]! text-on-surface-variant transition-transform', expanded && 'rotate-180')} />
                  </button>
                  {expanded && (
                    <ul className="ms-3 border-s border-border/50 ps-2">
                      {group.cities.map(([slug]) => (
                        <li key={slug}>
                          <button type="button" aria-pressed={value === slug} onClick={() => choose(slug)} className={optionClass(value === slug)}>
                            {t(`guides.cities.${slug}`)}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
