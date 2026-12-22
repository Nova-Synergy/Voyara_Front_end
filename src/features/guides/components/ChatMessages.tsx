import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { dayKey, formatDate, formatTime } from '@/lib/date'
import type { ChatMessage } from '../types'
import { GuideAvatar } from './GuideAvatar'

interface Props {
  messages: ChatMessage[]
  guideName: string
  guideAvatarUrl: string | null
}

/** Groups the messages by calendar day, keeping their order */
function groupByDay(messages: ChatMessage[]) {
  const groups: Array<{ key: string; iso: string; messages: ChatMessage[] }> = []
  for (const message of messages) {
    const key = dayKey(message.createdAt)
    const last = groups.at(-1)
    if (last?.key === key) last.messages.push(message)
    else groups.push({ key, iso: message.createdAt, messages: [message] })
  }
  return groups
}

export function ChatMessages({ messages, guideName, guideAvatarUrl }: Props) {
  const { t, i18n } = useTranslation()
  const scroller = useRef<HTMLDivElement>(null)
  const [today] = useState(() => dayKey(new Date().toISOString()))

  // Stay at the newest message when the list grows
  useEffect(() => {
    const element = scroller.current
    if (element) element.scrollTop = element.scrollHeight
  }, [messages.length])

  return (
    <div ref={scroller} role="log" aria-live="polite" aria-label={t('guides.chat.messages')} className="flex flex-1 flex-col gap-4 overflow-y-auto px-1 py-2">
      <div className="my-1 flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-outline-variant/40 bg-surface-container px-4 py-1.5 text-label-sm text-on-surface-variant shadow-sm">
          {t('guides.chat.accepted', { name: guideName })}
        </span>
      </div>

      {messages.length === 0 && <p className="py-8 text-center text-sm text-on-surface-variant">{t('guides.chat.empty', { name: guideName })}</p>}

      {groupByDay(messages).map((group) => (
        <div key={group.key} className="flex flex-col gap-4">
          <div className="relative flex items-center justify-center py-1">
            <div className="w-full border-t border-outline-variant/40" />
            <span className="absolute bg-background px-3 text-label-sm uppercase tracking-wider text-outline">
              {group.key === today ? t('guides.chat.today') : formatDate(group.iso, i18n.language)}
            </span>
          </div>
          {group.messages.map((message) => {
            const mine = message.sender === 'me'
            return (
              <div key={message.id} className={cn('flex max-w-[85%] items-end gap-2.5 sm:max-w-[70%]', mine && 'flex-col items-end gap-1 self-end')}>
                {!mine && <GuideAvatar name={guideName} src={guideAvatarUrl} className="mb-5 size-8 rounded-full ring-1 ring-outline-variant/50" />}
                <div className={cn('flex flex-col gap-1', mine ? 'items-end' : 'items-start')}>
                  <p className={cn('whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm',
                    mine ? 'rounded-ee-sm bg-primary-container text-on-primary' : 'rounded-es-sm border border-outline-variant/60 bg-surface-container-lowest text-on-surface')}>
                    {message.text}
                  </p>
                  <span className="px-1 text-code-sm text-on-surface-variant/70">{formatTime(message.createdAt, i18n.language)}</span>
                </div>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
