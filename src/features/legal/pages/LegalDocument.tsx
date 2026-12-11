import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'

const documentSections = {
  terms: ['acceptance', 'about', 'accounts', 'tourists', 'guides', 'bookings', 'payments', 'content', 'prohibited', 'termination', 'liability', 'changes', 'contact'],
  privacy: ['collected', 'personal', 'account', 'location', 'use', 'sharing', 'storage', 'retention', 'rights', 'cookies', 'updates', 'contact'],
} as const

type DocumentKind = keyof typeof documentSections

export function LegalDocument({ kind }: { kind: DocumentKind }) {
  const { t } = useTranslation()

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">{t('legal.eyebrow')}</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t(`legal.${kind}.title`)}</h1>
        <p className="max-w-3xl text-sm leading-7 text-muted sm:text-base">{t(`legal.${kind}.intro`)}</p>
      </header>

      <Card className="space-y-6 p-5 sm:p-8">
        {documentSections[kind].map((section) => (
          <section key={section} className="space-y-2">
            <h2 className="text-lg font-bold text-ink sm:text-xl">{t(`legal.${kind}.sections.${section}.title`)}</h2>
            <p className="text-sm leading-7 text-muted sm:text-base">{t(`legal.${kind}.sections.${section}.body`)}</p>
          </section>
        ))}
      </Card>
    </div>
  )
}
