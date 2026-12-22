import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'

export function LanguageButton() {
  const { t, i18n } = useTranslation()
  // TODO: take the currency from the selected user currency (currency feature)
  const currency = 'EGP'
  return (
    <button
      type="button"
      aria-label={t('common.language')}
      title={t('common.language')}
      onClick={() => void i18n.changeLanguage(i18n.language === 'ar' ? 'en' : 'ar')}
      className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-sand px-3 text-xs font-semibold text-ink transition-colors hover:border-gold/50"
    >
      <Icon name="language" className="text-[16px]! text-brand" />
      <span dir="ltr">{currency} / {i18n.language.toUpperCase()}</span>
    </button>
  )
}
