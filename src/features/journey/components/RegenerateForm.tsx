import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getErrorMessage } from '@/api/errors'
import { Icon } from '@/components/ui/Icon'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { useRegenerate } from '../hooks/useJourney'

const ideas = ['journey.ideas.freeTime', 'journey.ideas.riverside', 'journey.ideas.shade'] as const

interface Props {
  journeyId: string
  /** Show the quick-idea pills under the input */
  showIdeas?: boolean
  inputId: string
}

/** Asks the assistant to change the itinerary, e.g. "swap the museum for a felucca ride" */
export function RegenerateForm({ journeyId, showIdeas = false, inputId }: Props) {
  const { t } = useTranslation()
  const [prompt, setPrompt] = useState('')
  const regenerate = useRegenerate(journeyId)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const value = prompt.trim()
    if (value) regenerate.mutate(value, { onSuccess: () => setPrompt('') })
  }
  const change = (value: string) => {
    setPrompt(value)
    if (regenerate.isSuccess) regenerate.reset()
  }

  return (
    <div className="space-y-3">
      <form onSubmit={submit} className="flex flex-col items-stretch gap-2 sm:flex-row">
        <label htmlFor={inputId} className="sr-only">{t('journey.regenerate.title')}</label>
        <input
          id={inputId}
          type="text"
          dir="auto"
          value={prompt}
          onChange={(event) => change(event.target.value)}
          placeholder={t('journey.regenerate.placeholder')}
          className="h-11 flex-1 rounded-lg bg-surface-container-low px-4 text-body-md text-on-surface outline-none placeholder:text-on-surface-variant/60 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
        />
        <SubmitButton icon="sync" className="h-11 shrink-0 px-6 py-0 text-label-md" isLoading={regenerate.isPending} disabled={!prompt.trim()}>{t('journey.regenerate.submit')}</SubmitButton>
      </form>
      {showIdeas && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-label-sm text-outline">{t('journey.ideasTitle')}</span>
          {ideas.map((key) => (
            <button key={key} type="button" onClick={() => change(t(key))} className="rounded-full bg-surface-container px-3 py-1 text-start text-label-sm text-on-surface transition-colors hover:bg-surface-container-high">{t(key)}</button>
          ))}
        </div>
      )}
      {regenerate.isSuccess && <p role="status" className="flex items-center gap-2 text-sm text-secondary"><Icon name="check_circle" className="text-[18px]!" />{t('journey.regenerate.done')}</p>}
      {regenerate.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(regenerate.error, t('common.error'))}</p>}
    </div>
  )
}
