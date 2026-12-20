import { useTranslation } from 'react-i18next'
import { useTheme } from '@/app/themeContext'
import { cn } from '@/lib/cn'

/**
 * Accessible Sun/Moon theme toggle button matching the Voyara Navbar & Admin topbar aesthetic.
 * Shows a Sun icon in Light Mode and a Moon icon in Dark Mode with smooth animated transitions.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useTranslation()
  const { isDark, toggleTheme } = useTheme()
  const label = t(isDark ? 'nav.themeToLight' : 'nav.themeToDark', {
    defaultValue: isDark ? 'Switch to light mode' : 'Switch to dark mode',
  })

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={cn(
        'group relative inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-sand text-ink transition-all duration-200 hover:border-gold/60 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        className,
      )}
    >
      {/* Sun icon for Light Mode */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          'size-[18px] text-gold transition-all duration-300',
          isDark ? 'scale-0 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100',
        )}
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>

      {/* Moon icon for Dark Mode */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          'absolute size-[18px] text-gold-light transition-all duration-300',
          isDark ? 'scale-100 rotate-0 opacity-100' : 'scale-0 -rotate-90 opacity-0',
        )}
      >
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
    </button>
  )
}
