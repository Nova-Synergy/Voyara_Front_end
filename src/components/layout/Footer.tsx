import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { APP_NAME } from '@/lib/brand'
import { paths } from '@/routes/paths'
import { Logo } from './Logo'
import { footerColumns } from './navigation'

export function Footer({
  brand = APP_NAME,
  year = new Date().getFullYear(),
  contentClassName = 'py-8',
}: {
  brand?: string
  year?: number
  contentClassName?: string
} = {}) {
  const { t } = useTranslation()
  return (
    <footer className="mt-auto w-full border-t border-border bg-sand text-ink">
      <div className={`mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 ${contentClassName}`}>
        <div className="grid grid-cols-1 gap-8 pb-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to={paths.home} className="inline-flex items-center gap-2.5">
              <Logo className="size-8" />
              <span className="text-lg font-extrabold tracking-[0.12em]">{brand}</span>
            </Link>
            <p className="max-w-xs text-xs leading-relaxed text-muted">{t('footer.tagline')}</p>
          </div>
          {footerColumns.map((column) => (
            <div key={column.key}>
              <h2 className="mb-3 text-xs font-bold uppercase tracking-wider">{t(column.key)}</h2>
              <ul className="space-y-2 text-xs text-muted">
                {column.links.map((link) => (
                  <li key={link.key}>
                    <Link to={link.to} className="transition-colors hover:text-brand">{t(link.key)}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row">
          <p>{t('footer.rights', { year, name: brand })}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>{t('footer.licensed')}</span>
            <span aria-hidden="true">·</span>
            <span>{t('footer.madeFor')}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
