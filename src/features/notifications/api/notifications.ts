import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { AppNotification } from '../types'

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

let sample: AppNotification[] = [
  { id: '1', type: 'booking', message: 'Karnak Temple ticket confirmation ready. Download QR pass.', createdAt: ago(10), isRead: false, action: { label: 'View QR Access', to: '/journey' } },
  { id: '2', type: 'hours', message: 'Valley of the Kings opens 30 minutes early tomorrow (05:30 AM).', createdAt: ago(120), isRead: false, tag: 'Luxor West Bank' },
  { id: '3', type: 'transit', message: 'Cairo to Luxor Sleeper Train schedule updated for tomorrow.', createdAt: ago(60 * 26), isRead: true, tag: 'Dep: Ramses Stn 19:45 → Luxor 06:15' },
  { id: '4', type: 'tip', message: 'Philae Island Temple added to popular sunrise destinations.', createdAt: ago(60 * 24 * 3), isRead: true, action: { label: 'View boat timings', to: '/destinations' } },
  { id: '5', type: 'advisory', message: 'Tourist Police helpline 126 active across all Aswan zones.', createdAt: ago(60 * 24 * 5), isRead: true, tag: 'Emergency #126' },
]

export async function getNotifications(): Promise<AppNotification[]> {
  if (USE_MOCKS) return mockResponse(sample)
  return (await api.get<AppNotification[]>('/notifications')).data
}

export async function markAllRead(): Promise<void> {
  if (USE_MOCKS) {
    sample = sample.map((item) => ({ ...item, isRead: true }))
    return mockResponse(undefined, 150)
  }
  await api.post('/notifications/read-all')
}

export async function markRead(id: string): Promise<void> {
  if (USE_MOCKS) {
    sample = sample.map((item) => (item.id === id ? { ...item, isRead: true } : item))
    return mockResponse(undefined, 150)
  }
  await api.post(`/notifications/${id}/read`)
}

export async function dismissNotification(id: string): Promise<void> {
  if (USE_MOCKS) {
    sample = sample.filter((item) => item.id !== id)
    return mockResponse(undefined, 150)
  }
  await api.delete(`/notifications/${id}`)
}
