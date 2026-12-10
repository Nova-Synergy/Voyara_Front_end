export interface AdminNotification {
  id: string
  icon: string
  tone: 'coral' | 'gold' | 'teal'
  title: string
  detail: string
  minutesAgo: number
  to: string
}
