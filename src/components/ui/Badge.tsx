import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

const tones = {
  neutral: 'bg-sand text-ink',
  brand: 'bg-brand/10 text-brand dark:bg-brand/15',
  gold: 'bg-gold/15 text-ink dark:text-gold-light',
  success: 'bg-success/10 text-success dark:bg-success/15',
  danger: 'bg-danger/10 text-danger dark:bg-danger/15',
}

type Props = HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }

export function Badge({ tone = 'neutral', className, ...props }: Props) {
  return <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone], className)} {...props} />
}
