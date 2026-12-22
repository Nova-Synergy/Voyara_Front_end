import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { downloadFile } from '@/lib/download'
import { paths } from '@/routes/paths'

type HotlineId = 'police' | 'ambulance' | 'fire'
type HelpPointId = 'police' | 'hospital' | 'clinic'
type EmbassyId = 'us' | 'uk' | 'de' | 'fr' | 'au'

const hotlines: Array<{ id: HotlineId; phone: string; icon: string; tone: string }> = [
  { id: 'police', phone: '126', icon: 'local_police', tone: 'text-primary bg-primary/10' },
  { id: 'ambulance', phone: '123', icon: 'medical_services', tone: 'text-danger bg-danger/10' },
  { id: 'fire', phone: '180', icon: 'local_fire_department', tone: 'text-tertiary bg-tertiary/10' },
]

const embassies: Record<EmbassyId, { name: string; address: string; phone: string }> = {
  us: { name: 'U.S. Embassy in Cairo', address: '5 Tawfik Diab St, Garden City', phone: '+20 2 2797-3300' },
  uk: { name: 'British Embassy Cairo', address: 'Garden City, Cairo', phone: '+20 2 2791-6000' },
  de: { name: 'German Embassy Cairo', address: '2 Berlin St, Zamalek, Cairo', phone: '+20 2 2728-2000' },
  fr: { name: 'French Embassy Cairo', address: '29 Charles de Gaulle St, Giza, Cairo', phone: '+20 2 3567-3200' },
  au: { name: 'Australian Embassy Cairo', address: 'World Trade Centre, 1191 Corniche El Nil, Cairo', phone: '+20 2 2770-6600' },
}

const helpPoints: Array<{ id: HelpPointId; icon: string }> = [
  { id: 'police', icon: 'local_police' },
  { id: 'hospital', icon: 'medical_services' },
  { id: 'clinic', icon: 'local_hospital' },
]

const passportSteps = ['police', 'embassy', 'immigration', 'airline'] as const
const safetyTips = ['solicitations', 'transport', 'tickets'] as const

export function HelpSafetyPage() {
  const { t } = useTranslation()
  const [embassyId, setEmbassyId] = useState<EmbassyId>('us')
  const [selectedPoint, setSelectedPoint] = useState<HelpPointId>('police')
  const [actionMessage, setActionMessage] = useState('')
  const embassy = embassies[embassyId]
  const activePoint = helpPoints.find((point) => point.id === selectedPoint) ?? helpPoints[0]

  useEffect(() => {
    if (!actionMessage) return
    const timeout = window.setTimeout(() => setActionMessage(''), 3500)
    return () => window.clearTimeout(timeout)
  }, [actionMessage])

  async function copyEmbassyDetails() {
    try {
      await navigator.clipboard.writeText(
        `${embassy.name}\nAddress: ${embassy.address}\nPhone: ${embassy.phone}`,
      )
      setActionMessage(t('helpSafety.actions.copied'))
    } catch {
      setActionMessage(t('helpSafety.actions.copyFailed'))
    }
  }

  function downloadEmergencyKit() {
    const content = [
      t('helpSafety.offlineKit.title'),
      '',
      t('helpSafety.offlineKit.notice'),
      '',
      `${t('helpSafety.hotlines.police.title')}: 126`,
      `${t('helpSafety.hotlines.ambulance.title')}: 123`,
      `${t('helpSafety.hotlines.fire.title')}: 180`,
      '',
      `${t('helpSafety.embassy.title')}: ${embassy.name}`,
      `${t('helpSafety.embassy.address')}: ${embassy.address}`,
      `${t('helpSafety.embassy.phone')}: ${embassy.phone}`,
      '',
      ...passportSteps.map((step, index) => `${index + 1}. ${t(`helpSafety.passport.steps.${step}.title`)}: ${t(`helpSafety.passport.steps.${step}.description`)}`),
    ].join('\n')
    downloadFile('voyara-egypt-emergency-kit.txt', `\uFEFF${content}`, 'text/plain;charset=utf-8')
    setActionMessage(t('helpSafety.actions.downloaded'))
  }

  return (
    <div className="-mx-4 -my-8 bg-background">
      <div aria-live="polite" role="status" className={`fixed right-4 top-20 z-50 max-w-sm rounded-xl bg-inverse-surface px-4 py-3 text-sm text-inverse-on-surface shadow-xl ${actionMessage ? '' : 'sr-only'}`}>
        {actionMessage}
      </div>

      <section className="relative overflow-hidden bg-surface-container-low px-4 py-10 sm:px-6 lg:px-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-primary/5 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-20 size-80 rounded-full bg-secondary/5 blur-3xl" />
        <div className="relative mx-auto flex max-w-[1200px] flex-col gap-6">
          <nav aria-label={t('helpSafety.breadcrumb')} className="flex items-center gap-2 text-sm text-on-surface-variant">
            <Link className="transition-colors hover:text-primary" to={paths.home}>{t('helpSafety.home')}</Link>
            <Icon name="chevron_right" className="text-[16px]!" />
            <span className="font-semibold text-primary">{t('helpSafety.breadcrumb')}</span>
          </nav>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-primary" />
                {t('helpSafety.kicker')}
              </p>
              <h1 className="text-3xl font-extrabold tracking-tight text-on-surface sm:text-4xl">{t('helpSafety.title')}</h1>
              <p className="mt-3 text-base leading-7 text-on-surface-variant">{t('helpSafety.intro')}</p>
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <a href="tel:126" className="group flex min-h-16 items-center gap-3 rounded-xl bg-primary-container px-5 py-3 text-on-primary shadow-lg transition hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <Icon name="emergency" className="text-[26px]! transition-transform group-hover:rotate-12" />
                </span>
                <span className="flex flex-col">
                  <span className="text-lg font-bold leading-tight">{t('helpSafety.getHelp')}</span>
                  <span className="text-xs text-white/85">{t('helpSafety.dispatch')}</span>
                </span>
                <Icon name="arrow_forward" className="ms-2 text-[22px]!" />
              </a>
              <p className="flex items-center gap-2 px-1 text-xs text-on-surface-variant">
                <Icon name="verified_user" className="text-[16px]! text-secondary" />{t('helpSafety.phoneNotice')}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-secondary">{t('helpSafety.hotlines.kicker')}</p>
            <h2 className="text-2xl font-bold text-on-surface">{t('helpSafety.hotlines.title')}</h2>
          </div>
          <span className="hidden items-center gap-2 rounded-full bg-secondary/10 px-3 py-1.5 text-xs font-semibold text-secondary sm:inline-flex">
            <Icon name="call" className="text-[15px]!" />{t('helpSafety.hotlines.note')}
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {hotlines.map(({ id, phone, icon, tone }) => (
            <article key={id} className="flex flex-col justify-between rounded-2xl border border-border/40 bg-surface-container-lowest p-5 shadow-sm transition-shadow hover:shadow-md">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className={`flex size-12 items-center justify-center rounded-xl ${tone}`}><Icon name={icon} className="text-[27px]!" /></span>
                  <span className="rounded-full bg-surface-container px-2.5 py-1 text-[10px] font-bold uppercase text-on-surface-variant">{t(`helpSafety.hotlines.${id}.badge`)}</span>
                </div>
                <h3 className="text-lg font-semibold">{t(`helpSafety.hotlines.${id}.title`)}</h3>
                <p className="mt-1 text-sm leading-6 text-on-surface-variant">{t(`helpSafety.hotlines.${id}.description`)}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-outline-variant/30 pt-4">
                <div><span className="block text-[11px] text-outline">{t('helpSafety.directDial')}</span><span className="text-3xl font-extrabold tracking-tight text-primary">{phone}</span></div>
                <a href={`tel:${phone}`} aria-label={`${t('helpSafety.dial')} ${phone}`} className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-surface-container-high px-3 text-sm font-semibold text-on-surface transition hover:bg-primary hover:text-on-primary">
                  <Icon name="call" className="text-[17px]!" />{t('helpSafety.dial')} {phone}
                </a>
              </div>
            </article>
          ))}
          <article className="flex flex-col justify-between rounded-2xl bg-surface-container-low p-5 shadow-sm">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-xl bg-secondary/15 text-secondary"><Icon name="account_balance" className="text-[27px]!" /></span>
                <span className="rounded-full bg-secondary/15 px-2.5 py-1 text-[10px] font-bold uppercase text-secondary">{t('helpSafety.embassy.badge')}</span>
              </div>
              <h3 className="text-lg font-semibold">{t('helpSafety.embassy.title')}</h3>
              <label htmlFor="help-embassy" className="mb-1 mt-3 block text-xs font-semibold text-on-surface-variant">{t('helpSafety.embassy.selectLabel')}</label>
              <select id="help-embassy" value={embassyId} onChange={(event) => setEmbassyId(event.target.value as EmbassyId)} className="h-10 w-full rounded-lg border border-outline-variant/40 bg-surface-container-lowest px-2 text-sm text-on-surface focus-visible:outline-2 focus-visible:outline-primary">
                {(Object.keys(embassies) as EmbassyId[]).map((id) => <option key={id} value={id}>{t(`helpSafety.embassy.options.${id}`)}</option>)}
              </select>
              <div className="mt-2 space-y-1 rounded-lg bg-surface-container-lowest p-3 text-xs">
                <p className="font-bold text-secondary">{embassy.name}</p>
                <p className="text-on-surface-variant">{embassy.address}</p>
                <div className="flex flex-wrap items-center justify-between gap-1 border-t border-outline-variant/30 pt-2">
                  <span className="text-outline">{t('helpSafety.embassy.phone')}</span>
                  <a className="font-bold text-primary hover:underline" href={`tel:${embassy.phone.replace(/[^0-9+]/g, '')}`}>{embassy.phone}</a>
                </div>
              </div>
            </div>
            <button type="button" onClick={() => void copyEmbassyDetails()} className="mt-3 flex h-9 items-center justify-center gap-2 rounded-lg bg-surface-container-high text-xs font-semibold text-secondary transition hover:bg-secondary hover:text-white">
              <Icon name="content_copy" className="text-[16px]!" />{t('helpSafety.embassy.copy')}
            </button>
          </article>
        </div>
      </section>

      <section className="bg-surface-container-high/50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div><p className="text-xs font-bold uppercase tracking-wider text-primary">{t('helpSafety.passport.kicker')}</p><h2 className="text-2xl font-bold">{t('helpSafety.passport.title')}</h2></div>
            <p className="max-w-md text-sm leading-6 text-on-surface-variant">{t('helpSafety.passport.intro')}</p>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {passportSteps.map((step, index) => (
              <li key={step} className="flex flex-col rounded-2xl border border-border/40 bg-surface-container-lowest p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between"><span className="flex size-9 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-white">{index + 1}</span><Icon name={['description', 'contact_mail', 'approval', 'flight_takeoff'][index]} className="text-[24px]! text-secondary" /></div>
                <h3 className="mb-2 text-base font-semibold">{t(`helpSafety.passport.steps.${step}.title`)}</h3>
                <p className="mb-4 text-sm leading-6 text-on-surface-variant">{t(`helpSafety.passport.steps.${step}.description`)}</p>
                <p className="mt-auto flex items-center gap-2 rounded-xl bg-surface-container-low p-2.5 text-xs font-medium text-on-surface"><Icon name="info" className="text-[17px]! text-tertiary" />{t(`helpSafety.passport.steps.${step}.note`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">{t('helpSafety.tips.kicker')}</p>
          <h2 className="text-2xl font-bold">{t('helpSafety.tips.title')}</h2>
          <p className="mt-2 text-sm leading-6 text-on-surface-variant">{t('helpSafety.tips.intro')}</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {safetyTips.map((tip, index) => (
            <article key={tip} className="flex flex-col justify-between rounded-2xl border border-border/40 bg-surface-container-lowest p-6 shadow-sm">
              <div>
                <span className={`mb-4 flex size-12 items-center justify-center rounded-xl ${['bg-primary/10 text-primary', 'bg-secondary/10 text-secondary', 'bg-tertiary/10 text-tertiary'][index]}`}><Icon name={['record_voice_over', 'local_taxi', 'confirmation_number'][index]} className="text-[26px]!" /></span>
                <h3 className="text-lg font-semibold">{t(`helpSafety.tips.items.${tip}.title`)}</h3>
                <p className="mt-2 text-sm leading-6 text-on-surface-variant">{t(`helpSafety.tips.items.${tip}.description`)}</p>
              </div>
              <div className="mt-5 rounded-xl bg-surface-container-low p-3">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-primary">{t(`helpSafety.tips.items.${tip}.noteTitle`)}</span>
                <p className="text-sm leading-5 text-on-surface">{t(`helpSafety.tips.items.${tip}.note`)}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-surface-container-low px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-[1200px] gap-7 lg:grid-cols-7">
          <div className="lg:col-span-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-bold"><span className="size-2 rounded-full bg-secondary" />{t('helpSafety.map.title')}</span>
              <span className="text-xs text-outline">{t('helpSafety.map.notice')}</span>
            </div>
            <div className="relative h-[330px] overflow-hidden rounded-2xl border border-outline-variant/30 bg-[#eadfc7] shadow-md dark:bg-[#1a1f1d]" role="group" aria-label={t('helpSafety.map.illustration')}>
              <div aria-hidden="true" className="absolute inset-0 opacity-60 dark:opacity-20" style={{ backgroundImage: 'linear-gradient(34deg, transparent 46%, #fff8f5 47%, #fff8f5 51%, transparent 52%), linear-gradient(125deg, transparent 39%, #d2e6df 40%, #d2e6df 48%, transparent 49%), repeating-linear-gradient(0deg, transparent 0 42px, rgba(255,255,255,.55) 43px 46px)' }} />
              <div aria-hidden="true" className="absolute -left-10 top-1/4 h-10 w-[130%] rotate-[13deg] bg-[#bddbd3]/90 dark:bg-[#144b4d]/80" />
              <div className="absolute left-[42%] top-[40%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-lg bg-surface-container-lowest/90 px-2 py-1 text-[10px] font-bold text-on-surface shadow"><Icon name="location_city" className="text-[18px]! text-secondary" />{t('helpSafety.map.landmark')}</div>
              {helpPoints.map((point, index) => (
                <button key={point.id} type="button" aria-label={t(`helpSafety.points.${point.id}.name`)} aria-pressed={selectedPoint === point.id} onClick={() => setSelectedPoint(point.id)} className={`absolute flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white shadow-lg transition hover:scale-110 ${selectedPoint === point.id ? 'bg-primary-container text-white ring-4 ring-primary/20' : 'bg-secondary text-white dark:bg-[#0e7476]'}`} style={{ left: ['27%', '70%', '56%'][index], top: ['28%', '67%', '78%'][index] }}>
                  <Icon name={point.icon} className="text-[20px]!" />
                </button>
              ))}
              <span className="absolute bottom-3 start-3 rounded-full bg-surface-container-lowest/90 px-3 py-1.5 text-[10px] font-semibold text-on-surface-variant">{t('helpSafety.map.illustration')}</span>
            </div>
          </div>
          <div className="lg:col-span-3">
            <p className="text-xs font-bold uppercase tracking-wider text-secondary">{t('helpSafety.points.kicker')}</p>
            <h3 className="mb-4 mt-1 text-xl font-bold">{t('helpSafety.points.title')}</h3>
            <ul className="space-y-2">
              {helpPoints.map((point) => (
                <li key={point.id}>
                  <button type="button" aria-pressed={selectedPoint === point.id} onClick={() => setSelectedPoint(point.id)} className={`flex w-full items-center justify-between gap-3 rounded-xl p-3 text-start transition ${selectedPoint === point.id ? 'bg-surface-container-lowest shadow-sm ring-1 ring-secondary/30' : 'bg-surface-container-lowest/60 hover:bg-surface-container-lowest'}`}>
                    <span className="flex min-w-0 items-center gap-3"><Icon name={point.icon} className="text-[22px]! text-secondary" /><span className="min-w-0"><span className="block truncate text-sm font-semibold">{t(`helpSafety.points.${point.id}.name`)}</span><span className="block text-xs text-on-surface-variant">{t(`helpSafety.points.${point.id}.address`)}</span></span></span>
                    <span className="shrink-0 text-xs font-semibold text-outline">{t(`helpSafety.points.${point.id}.distance`)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${t(`helpSafety.points.${activePoint.id}.name`)} ${t(`helpSafety.points.${activePoint.id}.address`)}`)}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-lg bg-secondary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-on-secondary-fixed-variant dark:bg-[#0e7476] dark:hover:bg-brand-hover">
              <Icon name="directions" className="text-[18px]!" />{t('helpSafety.map.directions')}
            </a>
            <p className="mt-2 text-xs leading-5 text-on-surface-variant">{t('helpSafety.points.disclaimer')}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 rounded-2xl bg-surface-container-high p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-surface-container-lowest text-secondary"><Icon name="offline_pin" className="text-[27px]!" /></span>
            <div><h2 className="text-lg font-bold">{t('helpSafety.offlineKit.title')}</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-on-surface-variant">{t('helpSafety.offlineKit.description')}</p></div>
          </div>
          <button type="button" onClick={downloadEmergencyKit} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-secondary px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-on-secondary-fixed-variant dark:bg-[#0e7476] dark:hover:bg-brand-hover">
            <Icon name="download" className="text-[18px]!" />{t('helpSafety.offlineKit.download')}
          </button>
        </div>
      </section>
    </div>
  )
}
