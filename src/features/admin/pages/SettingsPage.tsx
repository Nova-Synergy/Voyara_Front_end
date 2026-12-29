import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
// Only languages that have translation files in src/i18n
const platformLanguages = ['en', 'ar'] as const
const platformCurrencies = ['EGP', 'USD', 'EUR'] as const

const SETTINGS_KEY = 'voyara.admin.settings'

function readSettings(): { language: (typeof platformLanguages)[number]; currency: (typeof platformCurrencies)[number] } {
  try {
    const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as { language?: string; currency?: string }
    return {
      language: platformLanguages.find((value) => value === stored.language) ?? 'en',
      currency: platformCurrencies.find((value) => value === stored.currency) ?? 'EGP',
    }
  } catch {
    return { language: 'en', currency: 'EGP' }
  }
}

const selectClass =
  'h-11 w-full cursor-pointer appearance-none rounded-lg border border-border bg-surface-container-lowest ps-11 pe-10 text-body-md text-on-surface shadow-sm transition-colors focus:border-primary-container focus:bg-surface-container-low focus:ring-3 focus:ring-primary-container/15 focus:outline-none'

function Field({ id, label, tag, hint, icon, children }: { id: string; label: string; tag: string; hint: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-space-xs">
      <label htmlFor={id} className="flex items-center justify-between text-label-md text-on-surface">
        <span>{label}</span>
        <span dir="ltr" className="text-code-sm text-on-surface-variant">{tag}</span>
      </label>
      <p className="text-body-md text-on-surface-variant">{hint}</p>
      <div className="relative mt-space-xs">
        <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-space-md text-on-surface-variant">
          <Icon name={icon} className="text-[20px]!" />
        </span>
        {children}
        <span className="pointer-events-none absolute inset-y-0 end-0 flex items-center pe-space-md text-on-surface-variant">
          <Icon name="expand_more" className="text-[20px]!" />
        </span>
      </div>
    </div>
  )
}

export function SettingsPage() {
  const { t, i18n } = useTranslation()
  // The API has no platform settings endpoint yet, so the choice is remembered in this browser only
  // The select starts from the language on screen, so it never disagrees with the top bar toggle
  const current: (typeof platformLanguages)[number] = i18n.language === 'ar' ? 'ar' : 'en'
  const [language, setLanguage] = useState<(typeof platformLanguages)[number]>(current)
  const [currency, setCurrency] = useState<(typeof platformCurrencies)[number]>(() => readSettings().currency)
  const [saved, setSaved] = useState(false)
  const timer = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => setLanguage(current), [current])

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ language, currency }))
    } catch {
      return
    }
    // Applies the text and the RTL/LTR direction, and i18n remembers it after a reload
    void i18n.changeLanguage(language)
    setSaved(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setSaved(false), 3500)
  }

  return (
    <div className="mx-auto w-full max-w-2xl py-space-md">
      <div className="mb-space-lg">
        <div className="mb-space-xs flex items-center gap-space-xs">
          <span className="inline-flex size-7 items-center justify-center rounded-lg bg-surface-container-high text-primary">
            <Icon name="tune" className="text-[18px]!" />
          </span>
          <span className="text-label-sm uppercase tracking-wider text-primary">{t('admin.settingsPage.kicker')}</span>
        </div>
        <h1 className="text-headline-lg tracking-tight text-on-surface">{t('admin.settings')}</h1>
        <p className="mt-space-xs text-body-md text-on-surface-variant">{t('admin.settingsPage.description')}</p>
      </div>

      <div className="rounded-xl border border-border bg-surface-container-lowest p-space-lg shadow-sm sm:p-space-xl">
        <form onSubmit={onSubmit} className="flex flex-col gap-space-lg">
          <div className="flex flex-col gap-space-md">
            <Field id="default-language" label={t('admin.settingsPage.language.label')} tag="LOCALE_BASE" hint={t('admin.settingsPage.language.hint')} icon="translate">
              <select id="default-language" name="default_language" value={language} onChange={(e) => setLanguage(e.target.value as (typeof platformLanguages)[number])} className={selectClass}>
                {platformLanguages.map((value) => (
                  <option key={value} value={value}>{t(`admin.settingsPage.language.options.${value}`)}</option>
                ))}
              </select>
            </Field>
            <div className="my-space-xs h-px w-full bg-surface-container-highest" />
            <Field id="default-currency" label={t('admin.settingsPage.currency.label')} tag="ISO_4217" hint={t('admin.settingsPage.currency.hint')} icon="payments">
              <select id="default-currency" name="default_currency" value={currency} onChange={(e) => setCurrency(e.target.value as (typeof platformCurrencies)[number])} className={selectClass}>
                {platformCurrencies.map((value) => (
                  <option key={value} value={value}>{t(`admin.settingsPage.currency.options.${value}`)}</option>
                ))}
              </select>
            </Field>
          </div>

          <p className="text-label-md text-on-surface-variant">These preferences are saved in this browser only; the server has no platform settings yet.</p>

          <div className="flex items-center justify-between gap-space-md pt-space-md">
            <p role="status" aria-live="polite" className={cn('flex items-center gap-space-xs text-label-md text-secondary transition-opacity duration-300', saved ? 'opacity-100' : 'opacity-0')}>
              <Icon name="check_circle" className="text-[18px]!" />
              <span>{t('admin.settingsPage.saved')}</span>
            </p>
            <button type="submit" className="inline-flex h-11 cursor-pointer items-center justify-center gap-space-xs rounded-lg bg-primary-container px-space-lg text-label-md text-on-primary-container shadow-sm transition-all hover:opacity-95 active:scale-[0.99]">
              <Icon name="save" className="text-[18px]!" />
              <span>{t('admin.settingsPage.save')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
