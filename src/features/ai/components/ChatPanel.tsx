import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import type { Blueprint, ChatMessage, Step } from '../assistantTypes'
import { isStepReady, selectedOf, stepGroups, type ChipGroupId } from '../flow'

interface Props {
  messages: ChatMessage[]
  blueprint: Blueprint
  step: Step
  isTyping: boolean
  isError: boolean
  onSend: (text: string) => void
  onChoose: (group: ChipGroupId, value: string) => void
  onConfirm: (summary: string) => void
}

function Avatar() {
  return (
    <span aria-hidden="true" className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-on-secondary shadow-sm">
      <Icon name="auto_awesome" className="text-[18px]!" />
    </span>
  )
}

export function ChatPanel({ messages, blueprint, step, isTyping, isError, onSend, onChoose, onConfirm }: Props) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState('')
  const [isBannerOpen, setBannerOpen] = useState(true)
  const listRef = useRef<HTMLDivElement>(null)
  const lastId = messages.at(-1)?.id

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, isTyping])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSend(draft)
    setDraft('')
  }

  // The chosen chips written out as the user's reply, e.g. "History, Nile Cruise"
  const summary = stepGroups[step].flatMap((group) => selectedOf(blueprint, group.id).map((value) => t(`assistant.chips.${value}`))).join(', ')

  return (
    <section aria-label={t('assistant.chat')} className="flex flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm lg:col-span-7">
      {isBannerOpen && (
        <div className="flex items-center justify-between bg-surface-container-low px-4 py-2 text-label-md text-on-surface">
          <span className="flex items-center gap-2"><Icon name="cached" className="text-[18px]! text-primary" />{t('assistant.banner')}</span>
          <button type="button" aria-label={t('acc.close')} onClick={() => setBannerOpen(false)} className="flex p-1 text-on-surface-variant hover:text-on-surface"><Icon name="close" className="text-[16px]!" /></button>
        </div>
      )}

      <div ref={listRef} role="log" aria-live="polite" className="flex max-h-[660px] min-h-[420px] flex-col gap-4 overflow-y-auto p-4 md:p-6">
        {messages.map((message) => {
          if (message.role === 'user') {
            return (
              <div key={message.id} className="flex justify-end">
                <p dir="auto" className="max-w-[80%] rounded-2xl rounded-se-sm bg-primary-container px-4 py-3 text-body-md-medium text-on-primary shadow-sm">{message.text}</p>
              </div>
            )
          }
          const groups = stepGroups[message.step ?? 'done']
          const isActive = message.id === lastId && !isTyping
          return (
            <div key={message.id} className="flex max-w-[94%] items-start gap-2">
              <Avatar />
              <div className="flex w-full flex-col gap-2 rounded-2xl rounded-ss-sm bg-surface-container-low p-4 text-on-surface shadow-sm">
                <p dir="auto" className="text-body-md leading-relaxed">{message.key ? t(message.key) : message.text}</p>
                {groups.map((group) => (
                  <div key={group.id} className="flex flex-col gap-1.5">
                    {groups.length > 1 && <span className="text-label-sm text-on-surface-variant">{t(`assistant.groups.${group.id}`)}</span>}
                    <div className="flex flex-wrap gap-2">
                      {group.options.map((value) => {
                        const isSelected = selectedOf(blueprint, group.id).includes(value)
                        return (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={isSelected}
                            disabled={!isActive}
                            onClick={() => onChoose(group.id, value)}
                            className={cn(
                              'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-label-md transition active:scale-95 disabled:cursor-default disabled:active:scale-100',
                              isSelected ? 'bg-secondary text-on-secondary shadow-sm dark:bg-[#0e7476]' : 'bg-surface-container text-on-surface enabled:hover:bg-surface-container-high',
                            )}
                          >
                            {t(`assistant.chips.${value}`)}
                            <Icon name={isSelected ? 'check' : 'add'} className={cn('text-[14px]!', !isSelected && 'opacity-40')} />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
                {groups.length > 0 && isActive && (
                  <button type="button" disabled={!isStepReady(step, blueprint)} onClick={() => onConfirm(summary)} className="mt-1 flex h-9 items-center gap-1.5 self-start rounded-lg bg-primary-container px-4 text-label-md text-on-primary transition hover:bg-primary disabled:opacity-50">
                    {t('assistant.continue')}<Icon name="arrow_forward" className="text-[16px]! rtl:-scale-x-100" />
                  </button>
                )}
              </div>
            </div>
          )
        })}
        {isTyping && (
          <div role="status" className="flex items-center gap-2 ps-10">
            <span aria-hidden="true" className="flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-2">
              <span className="size-2 animate-bounce rounded-full bg-primary" />
              <span className="size-2 animate-bounce rounded-full bg-secondary [animation-delay:0.15s]" />
              <span className="size-2 animate-bounce rounded-full bg-tertiary [animation-delay:0.3s]" />
            </span>
            <span className="text-label-sm text-outline">{t('assistant.typing')}</span>
          </div>
        )}
        {isError && !isTyping && <p role="alert" className="ps-10 text-sm text-danger">{t('common.error')}</p>}
      </div>

      <div className="bg-surface-container-low/60 p-4">
        <form onSubmit={submit} className="flex items-center gap-2 rounded-xl bg-surface-container-lowest p-1.5 shadow-sm">
          <input
            type="text"
            dir="auto"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            disabled={isTyping}
            aria-label={t('assistant.inputLabel')}
            placeholder={t('assistant.placeholder')}
            className="flex-1 bg-transparent px-2 py-2 text-body-md text-on-surface outline-none placeholder:text-outline"
          />
          <button type="submit" disabled={isTyping || !draft.trim()} aria-label={t('assistant.send')} className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary shadow-sm transition-colors hover:bg-primary disabled:opacity-50">
            <Icon name="arrow_forward" className="text-[20px]! rtl:-scale-x-100" />
          </button>
        </form>
        <p className="mt-2 px-1 text-code-sm text-outline">{t('assistant.tip')}</p>
      </div>
    </section>
  )
}
