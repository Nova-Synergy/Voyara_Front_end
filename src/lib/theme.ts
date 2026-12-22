export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'voyara.theme'

/** Reads the persisted theme from localStorage, falling back to light mode. */
export function getStoredTheme(): Theme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

/** Applies the theme class, data attribute, and native color-scheme on the root element. */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.dataset.theme = theme
  root.style.colorScheme = theme
}

/** Persists the selected theme in localStorage. */
export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions)
  }
}
