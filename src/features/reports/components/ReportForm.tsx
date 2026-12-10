import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { getErrorMessage } from '@/api/errors'
import { Icon } from '@/components/ui/Icon'
import { SubmitButton } from '@/components/ui/SubmitButton'
import { useSubmitReport } from '../hooks/useReports'
import { REPORT_REASONS, type ReportTargetType } from '../types'

const MAX_COMMENTS = 280

const schema = z.object({
  reason: z.enum(REPORT_REASONS, 'acc.errors.required'),
  comments: z.string().max(MAX_COMMENTS, 'report.errors.comments'),
})
type FormValues = z.infer<typeof schema>

interface Props {
  targetType: ReportTargetType
  targetId: string
  onSent: () => void
  onCancel: () => void
}

export function ReportForm({ targetType, targetId, onSent, onCancel }: Props) {
  const { t } = useTranslation()
  const mutation = useSubmitReport()
  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { reason: 'inaccurate_logistics', comments: '' },
  })
  const comments = useWatch({ control, name: 'comments' })

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={handleSubmit(({ reason, comments: text }) => {
        mutation.mutate({ targetType, targetId, reason, comments: text.trim() || undefined }, { onSuccess: onSent })
      })}
    >
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="sr-only">{t('report.legend')}</legend>
        {REPORT_REASONS.map((reason) => (
          <label key={reason} className="flex cursor-pointer select-none items-center gap-3 rounded-lg bg-surface-container-low p-3.5 text-body-md-medium text-on-surface transition-colors hover:bg-surface-container has-checked:bg-surface-container has-checked:text-primary">
            <input type="radio" value={reason} className="size-5 shrink-0 cursor-pointer accent-primary" {...register('reason')} />
            {t(`report.reasons.${reason}`)}
          </label>
        ))}
        {errors.reason?.message && <p role="alert" className="text-xs text-danger">{t(errors.reason.message)}</p>}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="report-comments" className="text-label-md font-semibold text-on-surface">{t('report.details')}</label>
          <span className="text-label-sm text-on-surface-variant">{comments.length} / {MAX_COMMENTS}</span>
        </div>
        <textarea
          id="report-comments"
          rows={3}
          dir="auto"
          maxLength={MAX_COMMENTS}
          placeholder={t('report.placeholder')}
          className="w-full resize-none rounded-lg bg-surface-container-lowest p-3 text-body-md text-on-surface shadow-sm outline-none ring-1 ring-outline-variant placeholder:text-on-surface-variant/60 focus:ring-2 focus:ring-primary-container"
          {...register('comments')}
        />
        {errors.comments?.message && <p role="alert" className="text-xs text-danger">{t(errors.comments.message)}</p>}
      </div>

      {mutation.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(mutation.error, t('common.error'))}</p>}
      <div className="flex items-center justify-end gap-2">
        <button type="button" onClick={onCancel} className="h-11 rounded-lg px-5 text-label-md text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface">
          {t('report.cancel')}
        </button>
        <SubmitButton icon="send" className="h-11 px-6 py-0 text-label-md" isLoading={mutation.isPending}>{t('report.submit')}</SubmitButton>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-on-surface-variant"><Icon name="shield" className="text-[14px]!" />{t('report.privacy')}</p>
    </form>
  )
}
