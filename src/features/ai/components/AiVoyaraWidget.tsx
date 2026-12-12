import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { paths } from '@/routes/paths'
import './ai-voyara.css'

type WidgetState = 'empty' | 'conversation' | 'summary'
type Message = { role: 'user' | 'assistant'; text: string }

const suggestions = ['Plan a 5-day trip', 'What should I visit in Luxor?', 'Is photography allowed here?']
const previewConversation: Message[] = [
  { role: 'user', text: 'Plan a 5-day trip' },
  { role: 'assistant', text: 'Great choice. Which city do you want to start from, and what do you enjoy most: history, food, or nature?' },
  { role: 'user', text: 'Luxor & Aswan, history' },
]

function RobotIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 3v2m-5 3h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 12h.01M15 12h.01M9 15h6M3 11v4m18-4v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function Avatar({ small = false }: { small?: boolean }) {
  return <span aria-hidden="true" className={`av-avatar${small ? ' av-avatar-small' : ''}`}><RobotIcon /></span>
}

function TripSummary() {
  return (
    <section className="av-summary">
      <h3>Your 5-day Luxor &amp; Aswan trip</h3>
      <ol>
        <li><span className="av-day-icon">☀</span><span><b>Day 1</b> Karnak &amp; Luxor Temple<small>Morning · 3–4 hours</small></span></li>
        <li><span className="av-day-icon">◷</span><span><b>Day 2</b> Valley of the Kings<small>Early morning · 4 hours</small></span></li>
        <li><span className="av-day-icon">⌁</span><span><b>Day 3</b> Edfu &amp; Kom Ombo<small>Full day · Nile-side stops</small></span></li>
        <li><span className="av-day-icon">✦</span><span><b>Day 4</b> Philae Temple &amp; Aswan<small>Morning · 3 hours</small></span></li>
        <li><span className="av-day-icon">☼</span><span><b>Day 5</b> Abu Simbel<small>Sunrise · 6–7 hours</small></span></li>
      </ol>
      <div className="av-summary-actions">
        <button type="button" className="av-primary-small">Open full itinerary</button>
        <button type="button" className="av-outline-small">Edit with AI</button>
      </div>
    </section>
  )
}

function TypingIndicator() {
  return <div className="av-typing-bubble" role="status" aria-label="AI Voyara is typing"><span /><span /><span /></div>
}

function Greeting({ arabic = false }: { arabic?: boolean }) {
  return (
    <div className="av-message-row" dir={arabic ? 'rtl' : undefined}>
      <Avatar small />
      <div className="av-bubble av-greeting">
        <p>{arabic ? 'سلام! أنا مرشدك AI Voyara.' : "Salam! I'm your AI Voyara guide."}</p>
        <span>{arabic ? 'كيف أقدر أساعدك في استكشاف مصر؟' : 'Where can I help you explore?'}</span>
      </div>
    </div>
  )
}

function Suggestions({ onSelect, compact = false }: { onSelect?: (text: string) => void; compact?: boolean }) {
  return (
    <div className={compact ? 'av-quick-replies' : 'av-suggestions'}>
      {(compact ? ['Luxor & Aswan', 'Cairo & Giza', 'Alexandria'] : suggestions).map((text) => (
        <button type="button" key={text} onClick={() => onSelect?.(text)}>{text}</button>
      ))}
    </div>
  )
}

function WidgetHeader({ onMinimize, onClose, staticPreview = false }: { onMinimize?: () => void; onClose?: () => void; staticPreview?: boolean }) {
  return (
    <header className="av-header">
      <Avatar />
      <div className="av-title-wrap">
        <div className="av-title-line"><h2>AI Voyara</h2><span className="av-online"><i />ONLINE</span></div>
        <p>Logistics &amp; Itinerary Assistant</p>
      </div>
      {!staticPreview && (
        <div className="av-header-actions">
          <button type="button" aria-label="Minimize" title="Minimize" onClick={onMinimize}><span aria-hidden="true">—</span></button>
          <button type="button" aria-label="Close" title="Close" onClick={onClose}><span aria-hidden="true">×</span></button>
        </div>
      )}
    </header>
  )
}

function WidgetContent({ state, messages, typing = false, isError = false, onSelect, onRetry, arabic = false, listRef, onScroll }: {
  state: WidgetState
  messages: Message[]
  typing?: boolean
  isError?: boolean
  onSelect?: (text: string) => void
  onRetry?: () => void
  arabic?: boolean
  listRef?: { current: HTMLDivElement | null }
  onScroll?: () => void
}) {
  if (state === 'empty') {
    return <div ref={listRef} onScroll={onScroll} role="log" aria-live="polite" aria-relevant="additions text" className={`av-messages${arabic ? ' av-arabic' : ''}`}><Greeting arabic={arabic} /><Suggestions onSelect={onSelect} /></div>
  }
  if (state === 'summary') {
    return (
      <div ref={listRef} onScroll={onScroll} role="log" aria-live="polite" aria-relevant="additions text" className="av-messages">
        <div className="av-message-row"><Avatar small /><div className="av-bubble av-summary-bubble"><p>I've put together a history-filled journey at a relaxed pace.</p><TripSummary /></div></div>
        <Suggestions compact onSelect={onSelect} />
      </div>
    )
  }
  return (
    <div ref={listRef} onScroll={onScroll} role="log" aria-live="polite" aria-relevant="additions text" className="av-messages">
      {messages.map((message, index) => message.role === 'user' ? (
        <div className="av-user-group" key={`${index}-${message.text}`}>
          <div className="av-user-bubble">{message.text}</div>
          <time>10:2{index + 1} AM</time>
        </div>
      ) : (
        <div className="av-assistant-group" key={`${index}-${message.text}`}>
          <div className="av-message-row"><Avatar small /><div className="av-bubble">{message.text}</div></div>
          {index === 1 && <><Suggestions compact onSelect={onSelect} /><time>10:22 AM</time></>}
        </div>
      ))}
      {typing && <div className="av-message-row"><Avatar small /><TypingIndicator /></div>}
      {isError && <div className="av-error" role="alert"><span>Something went wrong. Try again</span><button type="button" onClick={onRetry}>Retry</button></div>}
    </div>
  )
}

function InputBar({ onSend, disabled = false, value, onChange, onKeyDown }: {
  onSend?: (text: string) => void
  disabled?: boolean
  value?: string
  onChange?: (text: string) => void
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void
}) {
  const [draft, setDraft] = useState('')
  const text = value ?? draft
  const setText = onChange ?? setDraft
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    onSend?.(text.trim())
    setText('')
  }
  return (
    <form className="av-input-bar" onSubmit={submit}>
      <textarea
        rows={1}
        value={text}
        disabled={disabled}
        onChange={(event) => {
          setText(event.target.value)
          event.target.style.height = '38px'
          event.target.style.height = `${Math.min(event.target.scrollHeight, 88)}px`
        }}
        onKeyDown={onKeyDown}
        placeholder="Ask me anything about your trip..."
        aria-label="Ask AI Voyara a question"
      />
      <button type="submit" className="av-send" aria-label="Send message" disabled={disabled || !text.trim()}><Icon name="send" /></button>
    </form>
  )
}

function Panel({ state, messages, typing, isError, onSend, onRetry, onMinimize, onClose, input, onInputChange, onKeyDown, staticPreview = false, arabic = false, listRef, onScroll }: {
  state: WidgetState
  messages: Message[]
  typing?: boolean
  isError?: boolean
  onSend?: (text: string) => void
  onRetry?: () => void
  onMinimize?: () => void
  onClose?: () => void
  input?: string
  onInputChange?: (text: string) => void
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void
  staticPreview?: boolean
  arabic?: boolean
  listRef?: { current: HTMLDivElement | null }
  onScroll?: () => void
}) {
  return (
    <section className="av-panel" role="dialog" aria-label="AI Voyara assistant" dir={arabic ? 'rtl' : undefined}>
      <WidgetHeader onMinimize={onMinimize} onClose={onClose} staticPreview={staticPreview} />
      <WidgetContent state={state} messages={messages} typing={typing} isError={isError} onSelect={onSend} onRetry={onRetry} arabic={arabic} listRef={listRef} onScroll={onScroll} />
      <InputBar onSend={onSend} disabled={typing || staticPreview} value={staticPreview ? '' : input} onChange={onInputChange} onKeyDown={onKeyDown} />
    </section>
  )
}

export function AiVoyaraWidget() {
  const { i18n } = useTranslation()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<WidgetState>('empty')
  const [messages, setMessages] = useState<Message[]>([])
  const [typing, setTyping] = useState(false)
  const [isError, setIsError] = useState(false)
  const [retryText, setRetryText] = useState('')
  const [input, setInput] = useState('')
  const [showLatest, setShowLatest] = useState(false)
  const [unread, setUnread] = useState(true)
  const messagesRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const openRef = useRef(false)

  useEffect(() => {
    openRef.current = open
    if (!open) return
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open])

  useEffect(() => {
    if (!open || !messagesRef.current) return
    const element = messagesRef.current
    if (!showLatest) element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' })
  }, [messages, typing, open, showLatest])

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

  // The traveler assistant has no place over the admin console
  if (pathname === paths.aiWidgetReview || pathname.startsWith(paths.adminDashboard)) return null

  const send = (text: string) => {
    if (!text.trim() || typing) return
    const firstMessage = messages.length === 0
    setInput('')
    setState('conversation')
    setIsError(false)
    setMessages((current) => [...current, { role: 'user', text: text.trim() }])
    setTyping(true)
    setRetryText(text.trim())
    timerRef.current = setTimeout(() => {
      try {
        const summaryRequested = /(?:show|make|create|build|open).*(?:itinerary|summary)|trip summary/i.test(text)
        const reply = firstMessage && /plan a 5-day trip/i.test(text)
          ? 'Great choice. Which city do you want to start from, and what do you enjoy most: history, food, or nature?'
          : /luxor|aswan/i.test(text)
            ? 'Lovely choice! I’m shaping a 5-day historical route through Luxor and Aswan for you.'
            : 'I can help with that. Tell me a little more about the places and experiences you have in mind.'
        setTyping(false)
        setIsError(false)
        if (!openRef.current) setUnread(true)
        if (summaryRequested) setState('summary')
        setMessages((current) => [...current, { role: 'assistant', text: reply }])
      } catch {
        setTyping(false)
        setIsError(true)
        setRetryText(text)
        if (!openRef.current) setUnread(true)
      }
    }, 850)
  }

  const retry = () => {
    if (!retryText) return
    setIsError(false)
    setTyping(true)
    timerRef.current = setTimeout(() => {
      try {
        const summaryRequested = /(?:show|make|create|build|open).*(?:itinerary|summary)|trip summary/i.test(retryText)
        setTyping(false)
        if (summaryRequested) setState('summary')
        setMessages((current) => [...current, { role: 'assistant', text: messages.length === 1 && /plan a 5-day trip/i.test(retryText)
          ? 'Great choice. Which city do you want to start from, and what do you enjoy most: history, food, or nature?'
          : /luxor|aswan/i.test(retryText)
            ? 'Lovely choice! I’m shaping a 5-day historical route through Luxor and Aswan for you.'
            : 'I can help with that. Tell me a little more about the places and experiences you have in mind.' }])
      } catch {
        setTyping(false)
        setIsError(true)
        if (!openRef.current) setUnread(true)
      }
    }, 850)
  }

  const close = () => {
    setOpen(false)
    setState('empty')
    setMessages([])
    setInput('')
    setTyping(false)
    setIsError(false)
    setRetryText('')
    setShowLatest(false)
    setUnread(true)
    if (timerRef.current) clearTimeout(timerRef.current)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      send(input)
      setInput('')
    }
  }

  return (
    <div className={`av-widget${i18n.language === 'ar' ? ' av-widget-rtl' : ''}`} dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      {open && (
        <Panel state={state} messages={messages} typing={typing} isError={isError} onSend={send} onRetry={retry} onMinimize={() => setOpen(false)} onClose={close} input={input} onInputChange={setInput} onKeyDown={handleKeyDown} arabic={i18n.language === 'ar'} listRef={messagesRef} onScroll={() => {
          const element = messagesRef.current
          if (element) setShowLatest(element.scrollHeight - element.scrollTop - element.clientHeight > 60)
        }} />
      )}
      <button type="button" className="av-fab" aria-label={open ? 'Minimize AI Voyara assistant' : 'Open AI Voyara assistant'} aria-expanded={open} onClick={() => {
        setOpen((value) => {
          const next = !value
          openRef.current = next
          if (next) setUnread(false)
          return next
        })
      }}>
        {open ? <span className="av-fab-chevron">⌄</span> : <RobotIcon />}
        {!open && unread && <span className="av-unread-dot" />}
      </button>
        {open && showLatest && <button className="av-latest" type="button" aria-label="Scroll to latest message" onClick={() => messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: 'smooth' })}>↓</button>}
    </div>
  )
}

export function AiVoyaraPreviewCard({ title, state, arabic = false, selected = false }: { title: string; state: WidgetState | 'closed'; arabic?: boolean; selected?: boolean }) {
  return (
    <article className={`av-preview-card${arabic ? ' av-preview-arabic' : ''}${selected ? ' av-selected-preview' : ''}`} dir={arabic ? 'rtl' : undefined}>
      <h2>{title}</h2>
      {state === 'closed' ? (
        <div className="av-preview-closed">
          <button type="button" className="av-fab" aria-label="Open AI Voyara assistant" tabIndex={-1}><RobotIcon /><span className="av-unread-dot" /></button>
        </div>
      ) : (
        <div className="av-preview-stage">
          <Panel state={state} messages={previewConversation} typing={state === 'conversation'} staticPreview arabic={arabic} />
          <button type="button" className="av-fab" aria-label="Minimize AI Voyara assistant" tabIndex={-1}><span className="av-fab-chevron">⌄</span></button>
        </div>
      )}
    </article>
  )
}
