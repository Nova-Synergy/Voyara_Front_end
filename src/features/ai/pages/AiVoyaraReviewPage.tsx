import { useState } from 'react'
import { AiVoyaraPreviewCard } from '../components/AiVoyaraWidget'

const states = [
  { id: 'closed', label: '1. Closed' },
  { id: 'empty', label: '2. Open empty' },
  { id: 'conversation', label: '3. Conversation' },
  { id: 'summary', label: '4. Summary' },
] as const

export function AiVoyaraReviewPage() {
  const [active, setActive] = useState<string>('empty')
  return (
    <main className="av-review-page" dir="ltr">
      <header className="av-review-heading">
        <div>
          <span className="av-review-eyebrow">WIDGET DESIGN REVIEW</span>
          <h1>AI Voyara</h1>
          <p>A warm, always-there trip-planning companion for every page.</p>
        </div>
        <span className="av-review-badge"><i /> Global assistant</span>
      </header>
      <nav className="av-state-switcher" aria-label="Widget state previews">
        <span>STATES:</span>
        {states.map((item) => (
          <button type="button" key={item.id} aria-pressed={active === item.id} onClick={() => setActive(item.id)}>{item.label}</button>
        ))}
      </nav>
      <section className="av-preview-grid" aria-label="AI Voyara widget states">
        <AiVoyaraPreviewCard title="1. Closed" state="closed" selected={active === 'closed'} />
        <AiVoyaraPreviewCard title="2. Open empty" state="empty" selected={active === 'empty'} />
        <AiVoyaraPreviewCard title="3. Conversation" state="conversation" selected={active === 'conversation'} />
        <AiVoyaraPreviewCard title="4. Trip summary" state="summary" selected={active === 'summary'} />
        <AiVoyaraPreviewCard title="2. Open empty · العربية" state="empty" arabic />
      </section>
      <footer className="av-review-footer">Ministry of Tourism &amp; Antiquities <span>·</span> Made for authentic travel</footer>
    </main>
  )
}
