import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import type { Transfer } from '../types'
import { formatNumber } from '../utils'

const icons = { car: 'directions_car', walk: 'directions_walk', boat: 'sailing' } as const

/** Travel time between two stops */
export function TransferRow({ transfer }: { transfer: Transfer }) {
  const { t, i18n } = useTranslation()
  return (
    <li className="flex items-center gap-3 px-8 text-code-sm text-outline">
      <span aria-hidden="true" className="ms-3 h-6 w-0.5 bg-outline-variant/60" />
      <span className="flex items-center gap-1.5">
        <Icon name={icons[transfer.mode]} className="text-[15px]!" />
        {t(`journey.transfer.${transfer.mode}`, { minutes: transfer.minutes, km: formatNumber(transfer.distanceKm, i18n.language) })}
        {transfer.note && ` ${transfer.note}`}
      </span>
    </li>
  )
}
