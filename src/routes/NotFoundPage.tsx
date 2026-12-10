import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { Icon } from '@/components/ui/Icon'

export function NotFoundPage() {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  return (
    <div className="admin-page min-h-screen flex flex-col items-center justify-center py-12 px-4">
      <div className="text-center">
        <div className="w-24 h-24 rounded-full bg-surface-container-low flex items-center justify-center mx-auto mb-6">
          <Icon name="error" className="text-6xl text-muted" />
        </div>
        <h1 className="text-4xl font-bold text-on-surface mb-2">{t('common.notFound')}</h1>
        <p className="text-lg text-muted mb-8">{t('common.notFoundDescription', { path: pathname })}</p>
        <div className="flex gap-4">
          <Link to="/" className="admin-btn admin-btn--primary">
            Home
            <Icon name="home" className="me-1 align-middle text-[18px]!" />
          </Link>
          {pathname !== '/' && (
            <button
              onClick={() => window.history.back()}
              className="admin-btn admin-btn--secondary"
              aria-label={t('common.goBack')}
            >
              {t('common.goBack')}
              <Icon name="arrow_left" className="me-1 align-middle text-[18px]!" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
