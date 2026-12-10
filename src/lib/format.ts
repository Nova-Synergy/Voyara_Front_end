import i18n from '@/i18n'

export const formatDate = (iso: string, withTime = false) =>
  new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', ...(withTime ? { timeStyle: 'short' } : {}) }).format(new Date(iso))

export const formatNumber = (value: number) => new Intl.NumberFormat(i18n.language).format(value)
