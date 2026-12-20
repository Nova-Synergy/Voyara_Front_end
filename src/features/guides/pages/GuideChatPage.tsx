import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { getErrorMessage } from '@/api/errors'
import { useAuth } from '@/features/auth/context'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { cn } from '@/lib/cn'
import { formatDate, formatTime } from '@/lib/date'
import { paths } from '@/routes/paths'
import { ChatMessages } from '../components/ChatMessages'
import { GuideAvatar } from '../components/GuideAvatar'
import { useMessages, useSendMessage } from '../hooks/useChat'
import { useRequestForGuide } from '../hooks/useGuides'
import { guideProfilePath, tripPath } from '../links'

const MAX_LENGTH = 1000

export function GuideChatPage() {
  const { t, i18n } = useTranslation()
  const { userId } = useAuth()
  const { id = '' } = useParams()
  const request = useRequestForGuide(id, true)
  const accepted = request.data?.status === 'accepted'
  const threadId = request.data?.chatThreadId ?? ''
  // Backend chat routes are keyed by the accepted request's thread ID, never the guide profile ID.
  const messages = useMessages(threadId, accepted, userId)
  const send = useSendMessage(threadId)
  const [text, setText] = useState('')
  const [expanded, setExpanded] = useState(false)

  if (request.isPending) return <LoadingState />
  if (request.isError) return <ErrorState onRetry={() => void request.refetch()} />
  const current = request.data

  if (!current || current.status !== 'accepted') {
    const waiting = current?.status === 'pending'
    return (
      <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-border/50 bg-surface-container-lowest p-10 text-center shadow-sm">
        <PageBackground />
        <Icon name={waiting ? 'hourglass_top' : 'lock'} className="text-[56px]! text-primary" />
        <h1 className="text-xl font-bold">{t(waiting ? 'guides.chat.waitingTitle' : 'guides.chat.lockedTitle')}</h1>
        <p className="text-sm text-on-surface-variant">{t(waiting ? 'guides.chat.waitingText' : 'guides.chat.lockedText', { name: current?.guideName })}</p>
        <Link to={id ? guideProfilePath(id) : paths.guides} className="inline-block rounded-lg bg-primary-container px-5 py-2.5 text-sm font-semibold text-white">
          {t(waiting ? 'guides.chat.viewRequest' : 'guides.chat.findGuide')}
        </Link>
      </div>
    )
  }

  if (!current.chatThreadId) return <ErrorState onRetry={() => void request.refetch()} />

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const message = text.trim()
    if (!message || send.isPending) return
    send.mutate(message, { onSuccess: () => setText('') })
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-9rem)] min-h-[28rem] w-full flex-col">
      <PageBackground />

      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-surface-variant/70 py-2">
        <div className="flex min-w-0 items-center gap-3 md:gap-4">
          <Link to={paths.journey} className="group flex shrink-0 items-center gap-1 text-sm font-medium text-on-surface-variant hover:text-primary">
            <Icon name="arrow_back" className="text-[20px]! transition-transform group-hover:-translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:translate-x-0.5" />
            <span className="hidden sm:inline">{t('guides.chat.back')}</span>
          </Link>
          <div className="h-5 w-px shrink-0 bg-outline-variant/40" />
          <div className="flex min-w-0 items-center gap-3">
            <GuideAvatar name={current.guideName} src={current.guideAvatarUrl} className="size-12 rounded-full shadow-sm ring-2 ring-surface-container-lowest" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-headline-sm">{current.guideName}</h1>
                <span className="hidden rounded bg-surface-container px-2 py-0.5 text-code-sm font-medium text-on-surface-variant md:inline-block">{t('guides.license', { number: current.guideLicenseNo })}</span>
              </div>
              <p className="truncate text-label-sm text-on-surface-variant">{current.guideTitle}</p>
            </div>
          </div>
        </div>
        <Link to={guideProfilePath(current.guideId)} className="shrink-0 rounded-lg border border-outline-variant/70 px-3.5 py-1.5 text-label-md transition hover:border-secondary hover:bg-surface-container hover:text-secondary">
          {t('guides.viewProfile')}
        </Link>
      </header>

      <div className="my-1 flex shrink-0 items-center justify-between gap-3 rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm">
        <p className="flex min-w-0 items-center gap-2">
          <Icon name="temple_hindu" className="text-[18px]! shrink-0 text-primary" />
          <span className={cn('min-w-0', !expanded && 'truncate')}>
            <strong className="text-[14px]">{current.tourTitle}</strong> · {formatDate(current.startsAt, i18n.language)} {formatTime(current.startsAt, i18n.language)}
            {current.meetingPoint && <> · {t('guides.chat.meeting', { place: current.meetingPoint })}</>}
          </span>
        </p>
        <div className="flex shrink-0 items-center gap-3">
          {current.tripId && (
            <Link to={tripPath(current.tripId)} className="hidden items-center gap-1 text-label-md font-semibold text-secondary hover:underline sm:inline-flex">
              {t('guides.chat.tripDetails')}
              <Icon name="arrow_forward" className="text-[16px]! rtl:-scale-x-100" />
            </Link>
          )}
          <button type="button" aria-expanded={expanded} aria-label={t('guides.chat.toggleDetails')} onClick={() => setExpanded((value) => !value)}
            className="flex size-7 items-center justify-center rounded-lg text-on-surface-variant transition hover:bg-surface-container">
            <Icon name="expand_less" className={cn('text-[18px]! transition-transform', expanded && 'rotate-180')} />
          </button>
        </div>
      </div>

      {messages.data ? (
        <ChatMessages messages={messages.data} guideName={current.guideName} guideAvatarUrl={current.guideAvatarUrl} />
      ) : messages.isError ? (
        <div className="flex-1"><ErrorState onRetry={() => void messages.refetch()} /></div>
      ) : (
        <div className="flex-1"><LoadingState /></div>
      )}

      <div className="shrink-0 border-t border-surface-variant/70 bg-background pt-2">
        {send.isError && <p role="alert" className="pb-2 text-sm text-danger">{getErrorMessage(send.error, t('guides.chat.sendFailed'))}</p>}
        <form onSubmit={submit} className="flex items-center gap-2">
          <input type="text" value={text} maxLength={MAX_LENGTH} onChange={(event) => setText(event.target.value)} aria-label={t('guides.chat.placeholder')} placeholder={t('guides.chat.placeholder')}
            className="h-11 min-w-0 flex-1 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 text-sm text-on-surface shadow-sm outline-none transition-colors placeholder:text-on-surface-variant/70 focus:border-primary" />
          <button type="submit" disabled={!text.trim() || send.isPending}
            className="flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary-container px-5 text-[15px] font-semibold text-on-primary shadow-sm transition hover:bg-primary active:scale-95 disabled:opacity-50">
            {t('guides.chat.send')}
            <Icon name="send" className="text-[18px]! rtl:-scale-x-100" />
          </button>
        </form>
      </div>
    </div>
  )
}
