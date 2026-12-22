import type { ReactNode } from 'react'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import type { JourneyDay } from '../types'

interface Props {
  days: JourneyDay[]
  activeId: string
  onSelect: (id: string) => void
  label: (day: JourneyDay, index: number) => string
  /** pill = overview page, card = trip hub */
  variant: 'pill' | 'card'
  panelId: string
  /** Extra control after the last tab, e.g. an "Add Day" button */
  trailing?: ReactNode
  ariaLabel: string
}

const shape = { pill: 'rounded-full px-4 py-2.5 text-label-md', card: 'h-11 rounded-xl px-4 text-body-md-medium' }
const active = { pill: 'bg-primary-container text-on-primary shadow-sm', card: 'bg-primary-container text-on-primary shadow-sm' }
const idle = {
  pill: 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface',
  card: 'bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container',
}

export function DayTabs({ days, activeId, onSelect, label, variant, panelId, trailing, ariaLabel }: Props) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      <div role="tablist" aria-label={ariaLabel} className="flex items-center gap-2">
        {days.map((day, index) => {
          const isActive = day.id === activeId
          return (
            <button
              key={day.id}
              type="button"
              role="tab"
              id={`${panelId}-tab-${day.id}`}
              aria-selected={isActive}
              aria-controls={panelId}
              onClick={() => onSelect(day.id)}
              className={cn('flex shrink-0 items-center gap-2 whitespace-nowrap transition', shape[variant], isActive ? active[variant] : idle[variant])}
            >
              <Icon name={day.icon} className={cn('text-[18px]!', !isActive && variant === 'card' && 'text-outline')} />
              {label(day, index)}
            </button>
          )
        })}
      </div>
      {trailing}
    </div>
  )
}
