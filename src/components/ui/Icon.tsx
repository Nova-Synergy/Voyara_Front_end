import { cn } from '@/lib/cn'

/** Material Symbols icon, same names as in the Stitch design (e.g. "flag"). */
export function Icon({ name, className }: { name: string; className?: string }) {
  return <span aria-hidden="true" className={cn('material-symbols-outlined inline-block w-[1em] shrink-0 overflow-hidden', className)}>{name}</span>
}
