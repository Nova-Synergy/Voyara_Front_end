import { useEffect, useState } from 'react'

/** Copies a link to the clipboard and reports the result for a couple of seconds */
export function useCopyLink() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  const copy = async (url = window.location.href) => {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  useEffect(() => {
    if (status === 'idle') return
    const timer = setTimeout(() => setStatus('idle'), 2500)
    return () => clearTimeout(timer)
  }, [status])

  return { status, copy }
}
