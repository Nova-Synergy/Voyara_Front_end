import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import accountAr from './locales/account.ar.json'
import accountEn from './locales/account.en.json'
import aroundAr from './locales/around.ar.json'
import aroundEn from './locales/around.en.json'
import adminAr from './locales/admin.ar.json'
import adminEn from './locales/admin.en.json'
import ar from './locales/ar.json'
import guidesAr from './locales/guides.ar.json'
import guidesEn from './locales/guides.en.json'
import legalAr from './locales/legal.ar.json'
import legalEn from './locales/legal.en.json'
import en from './locales/en.json'

const LANGUAGE_KEY = 'voyara.lang'

function applyDirection(language: string) {
  document.documentElement.lang = language
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
}

i18n.on('languageChanged', (language) => {
  localStorage.setItem(LANGUAGE_KEY, language)
  applyDirection(language)
})

void i18n.use(initReactI18next).init({
  resources: { en: { translation: { ...en, ...accountEn, ...aroundEn, ...guidesEn, ...adminEn, ...legalEn } }, ar: { translation: { ...ar, ...accountAr, ...aroundAr, ...guidesAr, ...adminAr, ...legalAr } } },
  lng: localStorage.getItem(LANGUAGE_KEY) ?? 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
