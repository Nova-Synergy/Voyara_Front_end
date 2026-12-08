import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

const tones = {
  neutral: 'bg-sand text-ink',
  brand: 'bg-brand/10 text-brand',
  gold: 'bg-gold/15 text-ink',
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger',
}

type Props = HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }

export function Badge({ tone = 'neutral', className, ...props }: Props) {
  return <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone], className)} {...props} />
}
