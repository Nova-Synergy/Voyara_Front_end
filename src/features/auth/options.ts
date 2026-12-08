/** TODO: load these from the backend if it provides lookup endpoints */
const countryCodes = ['EG', 'US', 'GB', 'DE', 'FR', 'JP', 'AE', 'SA', 'CA', 'AU']

export function countryOptions(language: string) {
  const names = new Intl.DisplayNames([language], { type: 'region' })
  return countryCodes.map((code) => ({ value: code, label: names.of(code) ?? code }))
}

export const languageOptions = [
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'العربية' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
  { value: 'es', label: 'Español' },
]
