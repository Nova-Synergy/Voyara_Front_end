import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { UseQueryResult } from '@tanstack/react-query'
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/States'
import { getErrorMessage } from '@/api/errors'
import { cn } from '@/lib/cn'

/** Shared building blocks for the admin screens, styled with src/features/admin/styles/admin.css. */

export const thClass = 'whitespace-nowrap px-4 py-3 text-start text-[11px] font-bold uppercase tracking-wide text-muted'
export const tdClass = 'px-4 py-3 align-middle text-sm'

export function Icon({ name, className }: { name: string; className?: string }) {
  return <span className={cn('material-symbols-outlined inline-block w-[1em] shrink-0 overflow-hidden', className)} aria-hidden="true">{name}</span>
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  type = 'button',
  disabled = false,
  isLoading,
  className,
  ...props
}: Omit<ComponentProps<'button'>, 'children' | 'onClick' | 'type' | 'disabled'> & {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'outline' | 'danger'
  type?: 'button' | 'submit'
  disabled?: boolean
  isLoading?: boolean
  className?: string
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      onClick={onClick}
      className={cn(`admin-btn admin-btn--${variant === 'outline' ? 'ghost' : variant}`, className)}
      {...props}
    >
      {children}
    </button>
  )
}

export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: string; className?: string }) {
  return <span className={cn(`admin-badge admin-badge--${tone.toLowerCase()}`, className)}>{children}</span>
}

export function Input({ label, error, className, id, ...props }: ComponentProps<'input'> & { label: string; error?: string }) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  return (
    <div className="admin-form space-y-1">
      <label htmlFor={inputId} className="block text-xs font-semibold text-muted">{label}</label>
      <input id={inputId} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} className={cn('w-full rounded-lg border border-border bg-surface-container-lowest px-3 py-2 text-sm text-ink outline-brand', error && 'border-danger', className)} {...props} />
      {error && <p id={errorId} className="text-sm text-danger">{error}</p>}
    </div>
  )
}

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="admin-page-header mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-brand">{eyebrow}</p>}
        <h1 className="text-2xl font-extrabold text-ink">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function StatCard({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: string; icon: string }) {
  return (
    <div className="flex items-start justify-between rounded-xl border border-border bg-surface-container-lowest p-4 shadow-sm">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</p>
        <p className="mt-1 text-2xl font-extrabold text-ink">{value}</p>
        {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      </div>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand"><Icon name={icon} className="text-[22px]!" /></span>
    </div>
  )
}

export function Tabs<T extends string>({ items, value, onChange }: { items: Array<{ key: T; label: string; count?: number }>; value: T; onChange: (key: T) => void }) {
  const { t } = useTranslation()
  return (
    <div role="group" aria-label={t('adminUi.filterResults')} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          aria-pressed={item.key === value}
          onClick={() => onChange(item.key)}
          className={cn(
            'flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition',
            item.key === value ? 'border-brand bg-brand text-white dark:border-[#0e7476] dark:bg-[#0e7476]' : 'border-border bg-surface-container-lowest text-muted hover:bg-sand',
          )}
        >
          {item.label}
          {item.count !== undefined && (
            <span className={cn('rounded-full px-1.5 text-xs', item.key === value ? 'bg-white/20' : 'bg-sand')}>{item.count.toLocaleString()}</span>
          )}
        </button>
      ))}
    </div>
  )
}

export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface-container-lowest p-3 shadow-sm">{children}</div>
}

export function SearchBox({ label, className, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className={cn('admin-search relative flex items-center gap-2 w-full', className)}>
      <span className="sr-only">{label}</span>
      <Icon name="search" className="pointer-events-none flex-shrink-0 text-[20px]! text-muted" />
      <input type="search" placeholder={label} className="w-full flex-1 rounded-lg border border-border bg-surface-container-lowest py-2 text-ink outline-brand" {...props} />
    </label>
  )
}

const fieldClass = 'w-full rounded-lg border border-border bg-surface-container-lowest px-3 py-2 text-sm text-ink outline-brand'

export function SelectField({ label, children, className, ...props }: ComponentProps<'select'> & { label: string }) {
  return (
    <label className={cn('admin-form block space-y-1', className)}>
      <span className="block text-xs font-semibold text-muted">{label}</span>
      <select className={fieldClass} {...props}>{children}</select>
    </label>
  )
}

export function TextareaField({ label, error, className, ...props }: ComponentProps<'textarea'> & { label: string; error?: string }) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  return (
    <label htmlFor={inputId} className={cn('admin-form block space-y-1', className)}>
      <span className="block text-sm font-medium">{label}</span>
      <textarea id={inputId} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} className={cn(fieldClass, 'min-h-24 resize-y', error && 'border-danger', className)} {...props} />
      {error && <span id={errorId} className="block text-sm text-danger">{error}</span>}
    </label>
  )
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (value: boolean) => void; label: string; description?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border bg-surface-container-lowest p-3">
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden="true" className="relative h-6 w-11 shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-brand after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5 dark:bg-surface-container-highest dark:peer-checked:bg-[#0e7476] rtl:peer-checked:after:-translate-x-5" />
    </label>
  )
}

export function IconButton({ icon, label, tone = 'default', className, ...props }: ComponentProps<'button'> & { icon: string; label: string; tone?: 'default' | 'danger' | 'success' }) {
  const tones = { default: '', danger: 'danger', success: 'admin-icon-btn--success' }
  return (
    <button type="button" title={label} aria-label={label} className={cn('admin-icon-btn', tones[tone], className)} {...props}>
      <Icon name={icon} className="text-[20px]!" />
    </button>
  )
}

export function Pagination({ page, pageSize, total, onChange }: { page: number; pageSize: number; total: number; onChange: (page: number) => void }) {
  const { t } = useTranslation()
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm text-muted">
      <span>{t('adminUi.showing', { from, to, total })}</span>
      <div className="flex items-center gap-2">
        <IconButton icon="chevron_left" label={t('adminUi.previous')} disabled={page <= 1} onClick={() => onChange(page - 1)} className="rtl:rotate-180" />
        <span>{t('adminUi.pageOf', { page, pages })}</span>
        <IconButton icon="chevron_right" label={t('adminUi.next')} disabled={page >= pages} onClick={() => onChange(page + 1)} className="rtl:rotate-180" />
      </div>
    </div>
  )
}

/** Handles the loading, error and empty states of a list query. */
export function QueryBoundary<T>({ query, isEmpty, children }: { query: UseQueryResult<T>; isEmpty?: (data: T) => boolean; children: (data: T) => ReactNode }) {
  if (query.isPending) return <LoadingState />
  if (query.isError) return <ErrorState message={getErrorMessage(query.error, '') || undefined} onRetry={() => void query.refetch()} />
  if (isEmpty?.(query.data)) return <EmptyState />
  return <>{children(query.data)}</>
}

export function TableCard({ children }: { children: ReactNode }) {
  return <div className="overflow-hidden rounded-xl border border-border bg-surface-container-lowest shadow-sm"><div className="overflow-x-auto">{children}</div></div>
}

/** Modal dialog; with `side` it slides in from the end edge as a drawer. */
export function Dialog({ open, onClose, title, children, footer, side }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; side?: boolean }) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  const titleId = useId()
  onCloseRef.current = onClose
  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusable = () => dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')
    focusable()?.[0]?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const elements = focusable()
      if (!elements?.length) {
        event.preventDefault()
        dialogRef.current?.focus()
        return
      }
      const first = elements[0]
      const last = elements[elements.length - 1]
      if (event.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previousFocus?.focus()
    }
  }, [open])
  if (!open) return null
  return (
    <div className={cn('admin-modal-backdrop', side ? 'justify-end' : 'items-center justify-center p-4')} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className={cn('flex max-h-full w-full flex-col border border-border bg-surface-container-lowest text-ink shadow-xl', side ? 'max-w-xl' : 'max-w-2xl rounded-2xl')}>
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h2 id={titleId} className="text-lg font-bold">{title}</h2>
          <IconButton icon="close" label={t('adminUi.close')} onClick={onClose} />
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-border px-5 py-4">{footer}</div>}
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel, isLoading, onConfirm, onClose }: { open: boolean; title: string; message: string; confirmLabel: string; isLoading?: boolean; onConfirm: () => void; onClose: () => void }) {
  const { t } = useTranslation()
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      footer={<><Button variant="outline" onClick={onClose}>{t('adminUi.cancel')}</Button><Button variant="danger" isLoading={isLoading} onClick={onConfirm}>{confirmLabel}</Button></>}
    >
      <p className="text-sm text-muted">{message}</p>
    </Dialog>
  )
}

export function StarRating({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-gold">
      <Icon name="star" className="text-[18px]!" />
      <span className="text-ink">{value.toFixed(1)}</span>
    </span>
  )
}
