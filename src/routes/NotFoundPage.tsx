import { useTranslation } from 'react-i18next'

export function NotFoundPage() {
  const { t } = useTranslation()
  return <p className="text-center text-muted">404 - {t('common.notFound')}</p>
}
