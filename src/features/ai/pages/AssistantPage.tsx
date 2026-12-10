import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { paths } from '@/routes/paths'
import { BlueprintPanel } from '../components/BlueprintPanel'
import { ChatPanel } from '../components/ChatPanel'
import { useAssistantChat, useGenerateJourney } from '../hooks/useAssistant'

export function AssistantPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const chat = useAssistantChat()
  const generate = useGenerateJourney()

  return (
    <div className="space-y-4">
      <PageBackground />
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-flex size-7 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container"><Icon name="smart_toy" className="text-[16px]!" /></span>
          <div>
            <h1 className="text-headline-sm text-on-surface">{t('assistant.title')}</h1>
            <p className="text-body-md text-on-surface-variant">{t('assistant.subtitle')}</p>
          </div>
        </div>
        <span className="flex items-center gap-2 rounded-full bg-surface-container px-3 py-1.5 text-label-sm text-on-surface">
          <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-secondary" />{t('assistant.online')}
        </span>
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <ChatPanel
          messages={chat.messages}
          blueprint={chat.blueprint}
          step={chat.step}
          isTyping={chat.isTyping}
          isError={chat.isError}
          onSend={chat.send}
          onChoose={chat.choose}
          onConfirm={chat.confirmChips}
        />
        <BlueprintPanel
          blueprint={chat.blueprint}
          isGenerating={generate.isPending}
          error={generate.error}
          onEdit={chat.edit}
          onGenerate={() => generate.mutate(chat.blueprint, { onSuccess: ({ journeyId }) => void navigate(paths.tripHub.replace(':id', journeyId)) })}
        />
      </div>
    </div>
  )
}
