import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ErrorState, LoadingState } from '@/components/feedback/States'
import { Icon } from '@/components/ui/Icon'
import { PageBackground } from '@/components/ui/PageBackground'
import { cn } from '@/lib/cn'
import { ActivityTab } from '../components/ActivityTab'
import { PersonalInfoTab } from '../components/PersonalInfoTab'
import { PreferencesTab } from '../components/PreferencesTab'
import { useProfile } from '../hooks/useProfile'

const tabs = [
  { id: 'personal', icon: 'person' },
  { id: 'interests', icon: 'tune' },
  { id: 'activity', icon: 'history_edu' },
] as const

export function ProfilePage() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('personal')
  const [showPass, setShowPass] = useState(false)
  const query = useProfile()

  if (query.isPending) return <LoadingState />
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />
  const profile = query.data
  const initials = profile.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()

  return (
    <div className="space-y-6">
      <PageBackground />
      <header className="flex flex-wrap items-center gap-5 rounded-2xl bg-white p-6 shadow-sm">
        {profile.avatarUrl
          ? <img src={profile.avatarUrl} alt="" className="size-24 rounded-full object-cover shadow" />
          : <span className="flex size-24 items-center justify-center rounded-full bg-brand text-2xl font-bold text-white">{initials}</span>}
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
      <div role="tablist" className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl bg-surface-container-low p-1.5">
        {tabs.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)}
            className={cn('flex items-center gap-2 rounded-lg px-4 py-2 text-sm', tab === item.id ? 'bg-primary-container text-white' : 'text-on-surface-variant')}>
            <Icon name={item.icon} className="text-[18px]!" />{t(`acc.profile.tabs.${item.id}`)}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="rounded-2xl bg-white p-6 shadow-sm">
        {tab === 'personal' && <PersonalInfoTab profile={profile} />}
        {tab === 'interests' && <PreferencesTab preferences={profile.preferences} />}
        {tab === 'activity' && <ActivityTab />}
      </div>
    </div>
  )
}
