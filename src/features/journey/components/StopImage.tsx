import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import type { StopKind } from '../types'
import { kindIcon } from '../utils'

/** Shows the photo, or an icon when there is none or it fails to load */
export function StopImage({ src, name, kind = 'temple' }: { src: string | null; name: string; kind?: StopKind }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div role="img" aria-label={name} className="flex size-full items-center justify-center bg-sand text-brand/40">
        <Icon name={kindIcon[kind]} className="text-[40px]!" />
      </div>
    )
  }
  return <img src={src} alt={name} loading="lazy" onError={() => setFailed(true)} className="size-full object-cover" />
}
