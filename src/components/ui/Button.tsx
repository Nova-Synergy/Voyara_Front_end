import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger'
  isLoading?: boolean
}

const variants = {
  primary: 'bg-primary-container text-on-primary hover:bg-primary',
  secondary: 'bg-brand text-white hover:bg-brand-hover',
  outline: 'border border-border bg-white hover:bg-sand',
  danger: 'bg-danger text-white hover:opacity-90',
}

export function Button({ variant = 'primary', isLoading, className, disabled, children, type = 'button', ...props }: Props) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn('rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-50', variants[variant], className)}
      {...props}
    >
      {isLoading ? '…' : children}
    </button>
  )
}
