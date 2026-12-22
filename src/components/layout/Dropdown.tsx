import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

interface Props {
  trigger: ReactNode
  label?: string
  className?: string
  align?: 'start' | 'end'
  children: ReactNode
}

/** Click to open. Closes on outside click, Escape or page change. */
export function Dropdown({ trigger, label, className, align = 'start', children }: Props) {
  const { key } = useLocation()
  // Remember the page the menu was opened on, so navigating closes it
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const isOpen = openedAt === key
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpenedAt(null)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenedAt(null)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [isOpen])

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={label} aria-expanded={isOpen} onClick={() => setOpenedAt(isOpen ? null : key)} className={cn('flex cursor-pointer items-center gap-1', className)}>
        {trigger}
        <Icon name="expand_more" className={cn('text-[16px]! transition-transform', isOpen && 'rotate-180')} />
      </button>
      {isOpen && (
        <div className={cn('absolute top-full z-50 mt-1.5 w-52 rounded-xl border border-border bg-surface-container-lowest py-1.5 shadow-lg', align === 'end' ? 'end-0' : 'start-0')}>
          {children}
        </div>
      )}
    </div>
  )
}
