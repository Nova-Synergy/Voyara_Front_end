import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { paths } from './paths'

export function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 py-12 text-center">
      <PageBackground />
      <div className="flex w-full max-w-lg flex-col items-center">
        <div className="relative mb-6 flex items-center justify-center">
          <div aria-hidden="true" className="pointer-events-none absolute -inset-6 rounded-full bg-surface-container opacity-60 blur-2xl" />
          <div className="relative flex size-36 items-center justify-center rounded-full bg-surface-container-low shadow-sm">
            <svg aria-hidden="true" className="size-24 text-primary-container" fill="none" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 78C18 48 32 30 50 30C68 30 82 48 82 78" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" />
              <path d="M34 78C34 56 41 46 50 46C59 46 66 56 66 78" opacity="0.6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
              <path d="M26 78V62M74 78V62" stroke="currentColor" strokeLinecap="round" strokeWidth="4.5" />
              <path d="M12 78H88" opacity="0.3" stroke="currentColor" strokeLinecap="round" strokeWidth="3" />
              <circle cx="50" cy="18" className="fill-secondary" r="8" />
              <circle cx="50" cy="18" className="fill-surface-container-lowest" r="4" />
              <circle cx="50" cy="6" className="fill-secondary" opacity="0.5" r="1.5" />
              <circle cx="62" cy="10" className="fill-secondary" opacity="0.4" r="1.5" />
              <circle cx="38" cy="10" className="fill-secondary" opacity="0.4" r="1.5" />
            </svg>
            <div className="absolute -bottom-2 flex items-center gap-1 rounded-full bg-secondary px-3 py-0.5 text-label-md tracking-wider text-on-secondary shadow-md dark:bg-[#0e7476]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-secondary-fixed" />
              <span>404</span>
            </div>
          </div>
        </div>

        <h1 className="mb-2 text-headline-lg text-on-surface">{t('common.notFound')}</h1>
        <p className="mb-8 max-w-md text-body-lg text-on-surface-variant">{t('common.notFoundDescription')}</p>

        <Link
          to={paths.home}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary-container px-6 text-label-md text-on-primary-container shadow-sm transition-all duration-200 hover:bg-primary hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <span>{t('common.backHome')}</span>
          <Icon name="arrow_forward" className="text-[18px]!" />
        </Link>
      </div>
    </div>
  )
}
