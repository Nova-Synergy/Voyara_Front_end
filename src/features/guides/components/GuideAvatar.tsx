import { useState } from 'react'
import { getInitials } from '@/features/profile/utils'
import { cn } from '@/lib/cn'

interface Props {
  name: string
  /** Null when the guide has no photo */
  src: string | null
  /** Size and shape, e.g. "size-10 rounded-full" */
  className?: string
}

/** The guide's photo, or their initials when there is none or it fails to load */
export function GuideAvatar({ name, src, className }: Props) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <span role="img" aria-label={name} className={cn('flex shrink-0 items-center justify-center bg-brand font-bold text-white', className)}>
        {getInitials(name)}
      </span>
    )
  }
  return <img src={src} alt={name} loading="lazy" onError={() => setFailed(true)} className={cn('shrink-0 object-cover', className)} />
}
