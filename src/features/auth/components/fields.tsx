import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

const control =
  'w-full rounded-lg border border-outline bg-surface-container-low py-2.5 text-sm text-on-surface outline-primary placeholder:text-outline'

function FieldShell({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-on-surface">{label}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="text-xs text-danger">{t(error)}</p>}
    </div>
  )
}

type TextFieldProps = ComponentProps<'input'> & { label: string; error?: string; icon?: string }

/** Text input with optional icon. type="password" gets a show/hide button. */
export function TextField({ label, error, icon, type = 'text', className, ...props }: TextFieldProps) {
  const { t } = useTranslation()
  const id = useId()
  const [isVisible, setVisible] = useState(false)
  const isPassword = type === 'password'
  return (
    <FieldShell id={id} label={label} error={error}>
      <div className="relative">
        {icon && <Icon name={icon} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[18px]! text-outline" />}
        <input
          id={id}
          type={isPassword && isVisible ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(control, icon ? 'ps-10' : 'ps-3.5', isPassword ? 'pe-11' : 'pe-3.5', error && 'border-danger', className)}
          {...props}
        />
        {isPassword && (
          <button type="button" onClick={() => setVisible(!isVisible)} aria-label={t(isVisible ? 'acc.hidePassword' : 'acc.showPassword')} className="absolute end-3 top-1/2 flex -translate-y-1/2 text-on-surface-variant">
            <Icon name={isVisible ? 'visibility_off' : 'visibility'} className="text-[18px]!" />
          </button>
        )}
      </div>
    </FieldShell>
  )
}

type SelectFieldProps = ComponentProps<'select'> & {
  label: string
  error?: string
  options: ReadonlyArray<{ value: string; label: string }>
}

export function SelectField({ label, error, options, className, ...props }: SelectFieldProps) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} error={error}>
      <select id={id} className={cn(control, 'px-3.5', className)} {...props}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </FieldShell>
  )
}
