import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger'
  isLoading?: boolean
}

const variants = {
  primary: 'bg-primary-container text-on-primary hover:bg-primary',
  secondary: 'bg-brand text-white hover:bg-brand-hover dark:bg-[#0e7476] dark:hover:bg-[#0a5b5d]',
  outline: 'border border-border bg-surface-container-lowest text-ink hover:bg-sand',
  danger: 'bg-danger text-white hover:opacity-90 dark:bg-[#c93434]',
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
