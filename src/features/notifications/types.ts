// TODO: match with the backend (Swagger)
export type NotificationType = 'booking' | 'hours' | 'transit' | 'tip' | 'advisory' | 'general'

export interface AppNotification {
  id: string
  type: NotificationType
  message: string
  createdAt: string
  isRead: boolean
  tag?: string
  action?: { label: string; to: string }
}
