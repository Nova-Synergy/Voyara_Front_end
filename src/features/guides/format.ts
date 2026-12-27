import type { TFunction } from 'i18next'

/** "English", "Arabic"… in the language the page is shown in */
export const languageName = (code: string, language: string) => new Intl.DisplayNames([language], { type: 'language' }).of(code) ?? code

export const cityName = (t: TFunction, slug: string) => (slug ? t(`guides.cities.${slug}`, { defaultValue: slug }) : '')
