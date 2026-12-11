import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Card } from '@/components/ui/Card'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

const contactSchema = z.object({
  name: z.string().trim().min(2, 'legal.contact.errors.name').max(100, 'legal.contact.errors.name'),
  email: z.email('legal.contact.errors.email'),
  subject: z.string().trim().min(3, 'legal.contact.errors.subject').max(120, 'legal.contact.errors.subject'),
  message: z.string().trim().min(10, 'legal.contact.errors.message').max(2000, 'legal.contact.errors.message'),
})

type ContactValues = z.infer<typeof contactSchema>

const fieldClassName = 'h-11 bg-surface-container-lowest'

export function ContactPage() {
  const { t } = useTranslation()
  const [validated, setValidated] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '' },
  })

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">{t('legal.eyebrow')}</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t('legal.contact.title')}</h1>
        <p className="text-sm leading-7 text-muted sm:text-base">{t('legal.contact.intro')}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Card className="h-fit space-y-4 p-5 sm:p-6">
          <div className="flex size-11 items-center justify-center rounded-full bg-secondary-container text-brand">
            <Icon name="info" className="text-[22px]!" />
          </div>
          <h2 className="text-lg font-bold text-ink">{t('legal.contact.informationTitle')}</h2>
          <p className="text-sm leading-7 text-muted">{t('legal.contact.information')}</p>
          <p className="rounded-lg bg-sand p-3 text-xs leading-6 text-muted">{t('legal.contact.formNotice')}</p>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="mb-5 text-lg font-bold text-ink">{t('legal.contact.formTitle')}</h2>
          <form
            noValidate
            className="flex flex-col gap-4"
            onChange={() => setValidated(false)}
            onSubmit={handleSubmit(() => setValidated(true))}
          >
            <Input
              label={t('legal.contact.fields.name')}
              dir="auto"
              autoComplete="name"
              className={fieldClassName}
              error={errors.name?.message ? t(errors.name.message) : undefined}
              {...register('name')}
            />
            <Input
              label={t('legal.contact.fields.email')}
              type="email"
              autoComplete="email"
              className={fieldClassName}
              error={errors.email?.message ? t(errors.email.message) : undefined}
              {...register('email')}
            />
            <Input
              label={t('legal.contact.fields.subject')}
              dir="auto"
              className={fieldClassName}
              error={errors.subject?.message ? t(errors.subject.message) : undefined}
              {...register('subject')}
            />
            <div className="space-y-1">
              <label htmlFor="contact-message" className="block text-sm font-medium">{t('legal.contact.fields.message')}</label>
              <textarea
                id="contact-message"
                rows={5}
                dir="auto"
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                className={`w-full resize-y rounded-lg border bg-surface-container-lowest px-3 py-2 outline-brand ${errors.message ? 'border-danger' : 'border-border'}`}
                {...register('message')}
              />
              {errors.message?.message && <p id="contact-message-error" role="alert" className="text-sm text-danger">{t(errors.message.message)}</p>}
            </div>

            {validated && <p role="status" className="rounded-lg bg-sand p-3 text-sm leading-6 text-muted">{t('legal.contact.notSent')}</p>}
            <Button type="submit" className="self-start">{t('legal.contact.validate')}</Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
