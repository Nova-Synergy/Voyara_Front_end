import { type KeyboardEvent, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { cn } from '@/lib/cn'
import { ActivityTab } from '../components/ActivityTab'
import { PersonalInfoTab } from '../components/PersonalInfoTab'
import { PreferencesTab } from '../components/PreferencesTab'
import { useProfile } from '../hooks/useProfile'
import { getInitials } from '../utils'

const tabs = [
  { id: 'personal', icon: 'person' },
  { id: 'interests', icon: 'tune' },
  { id: 'activity', icon: 'history_edu' },
] as const

type TabId = (typeof tabs)[number]['id']
const tabId = (id: TabId) => `profile-tab-${id}`
const panelId = (id: TabId) => `profile-panel-${id}`

export function ProfilePage() {
  const { t, i18n } = useTranslation()
  const [tab, setTab] = useState<TabId>('personal')
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({})
  const [showPass, setShowPass] = useState(false)
  const query = useProfile()

  // Arrow keys move between tabs (mirrored in right-to-left languages); Home and End jump to the first and last
  const onTabKeyDown = (event: KeyboardEvent, index: number) => {
    const isRtl = i18n.dir() === 'rtl'
    const keys = { next: isRtl ? 'ArrowLeft' : 'ArrowRight', previous: isRtl ? 'ArrowRight' : 'ArrowLeft' }
    let target: number
    if (event.key === keys.next) target = (index + 1) % tabs.length
    else if (event.key === keys.previous) target = (index + tabs.length - 1) % tabs.length
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = tabs.length - 1
    else return
    event.preventDefault()
    setTab(tabs[target].id)
    tabRefs.current[tabs[target].id]?.focus()
  }

  if (query.isPending) return <LoadingState />
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />
  const profile = query.data
  const initials = getInitials(profile.fullName)

  return (
    <div className="space-y-6">
      <PageBackground />
      <header className="flex flex-wrap items-center gap-5 rounded-2xl border border-border/50 bg-surface-container-lowest p-6 shadow-sm">
        {profile.avatarUrl
          ? <img src={profile.avatarUrl} alt="" className="size-24 rounded-full object-cover shadow" />
          : <span className="flex size-24 items-center justify-center rounded-full bg-brand text-2xl font-bold text-white dark:bg-[#0e7476]">{initials}</span>}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold">{profile.fullName}</h1>
            <span className="rounded-full bg-secondary-fixed px-3 py-1 text-xs font-semibold text-on-secondary-fixed">{t('acc.profile.verified')}</span>
          </div>
          <p className="break-all text-sm text-on-surface-variant">{profile.email}</p>
          <p className="text-[11px] font-bold text-on-surface-variant">{t('acc.profile.memberId')}: <bdi>{profile.memberId}</bdi></p>
        </div>
        <button type="button" aria-expanded={showPass} onClick={() => setShowPass(!showPass)} className="flex items-center gap-2 rounded-lg bg-surface-container px-4 py-2.5 text-sm">
          <Icon name="badge" className="text-[18px]!" />{t('acc.profile.viewPass')}
        </button>
        {showPass && (
          <div className="w-full rounded-xl border border-dashed border-brand bg-sand p-4 text-center">
            <p className="font-bold">{profile.fullName}</p>
            <p className="text-2xl font-extrabold tracking-widest text-brand"><bdi>{profile.memberId}</bdi></p>
          </div>
        )}
      </header>
      <div role="tablist" aria-label={t('acc.profile.tabsLabel')} className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl bg-surface-container-low p-1.5">
        {tabs.map((item, index) => (
          <button key={item.id} ref={(node) => { tabRefs.current[item.id] = node }} type="button" role="tab" id={tabId(item.id)} aria-controls={panelId(item.id)}
            aria-selected={tab === item.id} tabIndex={tab === item.id ? 0 : -1} onClick={() => setTab(item.id)} onKeyDown={(event) => onTabKeyDown(event, index)}
            className={cn('flex items-center gap-2 rounded-lg px-4 py-2 text-sm', tab === item.id ? 'bg-primary-container text-white' : 'text-on-surface-variant')}>
            <Icon name={item.icon} className="text-[18px]!" />{t(`acc.profile.tabs.${item.id}`)}
          </button>
        ))}
      </div>
      {tabs.map((item) => (
        <div key={item.id} role="tabpanel" id={panelId(item.id)} aria-labelledby={tabId(item.id)} hidden={tab !== item.id} tabIndex={0} className="rounded-2xl border border-border/50 bg-surface-container-lowest p-6 shadow-sm">
          {/* Only the open tab is rendered, so the other tabs do not load their data yet */}
          {tab === item.id && item.id === 'personal' && <PersonalInfoTab profile={profile} />}
          {tab === item.id && item.id === 'interests' && <PreferencesTab preferences={profile.preferences} />}
          {tab === item.id && item.id === 'activity' && <ActivityTab />}
        </div>
      ))}
    </div>
  )
}
