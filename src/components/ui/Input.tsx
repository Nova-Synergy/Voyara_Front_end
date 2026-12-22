import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'

type Props = ComponentProps<'input'> & { label: string; error?: string }

export function Input({ label, error, className, id, 'aria-describedby': ariaDescribedBy, ...props }: Props) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  return (
    <div className="space-y-1">
      <label htmlFor={inputId} className="block text-sm font-medium">{label}</label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : ariaDescribedBy}
        className={cn('w-full rounded-lg border border-border bg-surface-container-lowest px-3 py-2 text-ink outline-brand placeholder:text-muted/70', error && 'border-danger', className)}
        {...props}
      />
      {error && <p id={`${inputId}-error`} role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  )
}
