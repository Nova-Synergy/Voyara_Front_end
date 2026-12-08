import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'

export function LoadingState() {
  const { t } = useTranslation()
  return <p role="status" className="p-8 text-center text-muted">{t('common.loading')}</p>
}

export function EmptyState() {
  const { t } = useTranslation()
  return <p className="p-8 text-center text-muted">{t('common.empty')}</p>
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const { t } = useTranslation()
  return (
    <div role="alert" className="space-y-3 p-8 text-center">
      <p className="text-danger">{message ?? t('common.error')}</p>
      {onRetry && <Button variant="outline" onClick={onRetry}>{t('common.retry')}</Button>}
    </div>
  )
}
