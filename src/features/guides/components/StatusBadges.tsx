import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/Badge'
import type { GuideStatus, RequestStatus } from '../types'

const guideTone = { approved: 'success', pending: 'gold', suspended: 'danger', rejected: 'neutral' } as const
const requestTone = { pending: 'gold', accepted: 'success', declined: 'danger', cancelled: 'neutral' } as const

export function GuideStatusBadge({ status }: { status: GuideStatus }) {
  const { t } = useTranslation()
  return <Badge tone={guideTone[status]}>{t(`tourGuides.status.${status}`)}</Badge>
}

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const { t } = useTranslation()
  return <Badge tone={requestTone[status]}>{t(`guides.requestStatus.${status}`)}</Badge>
}
