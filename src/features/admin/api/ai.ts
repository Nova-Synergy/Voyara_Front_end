import { api } from '@/api/client'
import { USE_MOCKS, mockResponse as delay } from '@/lib/mock'

export interface AiMetrics {
  totalConversations: number
  conversationsChangePercent: number
  avgResponseSeconds: number
  latencyChangeMs: number
  errorRatePercent: number
  errorSlaPercent: number
  activeUsersToday: number
  concurrentSessions: number
  pingMs: number
}

export interface AiConversation {
  id: string
  userName: string
  country: string
  startedAt: string
  messageCount: number
  intent: string
  intentIcon: string
  flagged: boolean
  flagReason?: string
  prompt: string
  response: string
  model: string
  latencySeconds: number
  tokens: number
  safety: string
  node: string
}

export type ErrorSeverity = 'low' | 'medium' | 'high'
export interface AiError {
  id: string
  occurredAt: string
  title: string
  detail: string
  node: string
  severity: ErrorSeverity
  resolved: boolean
}

export interface AiConfig {
  maxMessagesPerSession: number
  rateLimitPerIp: number
  fairPriceVision: boolean
  emergencyAutoEscalation: boolean
  multilingualFallback: boolean
  retentionDays: 30 | 60 | 90
}

/** Assumed backend contract: adjust here once the .NET endpoints are final. */
const real = {
  metrics: () => api.get<AiMetrics>('/admin/ai/metrics').then((r) => r.data),
  conversations: (flaggedOnly: boolean) => api.get<AiConversation[]>('/admin/ai/conversations', { params: { flaggedOnly } }).then((r) => r.data),
  errors: () => api.get<AiError[]>('/admin/ai/errors').then((r) => r.data),
  config: () => api.get<AiConfig>('/admin/ai/config').then((r) => r.data),
  saveConfig: (config: AiConfig) => api.put<AiConfig>('/admin/ai/config', config).then((r) => r.data),
  flushCache: () => api.post('/admin/ai/cache/flush').then(() => undefined),
}

const conv = (n: number, userName: string, country: string, startedAt: string, messageCount: number, intent: string, intentIcon: string, prompt: string, response: string, latencySeconds: number, tokens: number, safety: string, flagged = false): AiConversation => ({
  id: `SESS-${n}`, userName, country, startedAt, messageCount, intent, intentIcon, flagged, flagReason: flagged ? 'Safety Escalation' : undefined, prompt, response, model: 'nile-route-v2', latencySeconds, tokens, safety, node: 'Cairo-Edge-01',
})

const conversations: AiConversation[] = [
  conv(90821, 'Sarah Jenkins', 'US', '2026-12-09T14:22:00Z', 8, 'Fair Price AI & Souvenir Valuation', 'price_check', 'How much should I realistically pay for an alabaster cat statue at Khan el-Khalili?', 'For authentic alabaster at Khan el-Khalili, expect 180–300 EGP depending on artisan carving depth. Counter offer at 200 EGP.', 1.12, 180, 'Standard Commerce'),
  conv(90818, 'Tarek Al-Husseini', 'EG', '2026-12-09T13:58:00Z', 14, 'Itinerary Generation (Luxor 4-day)', 'map', 'Generate a balanced sunrise schedule for West Bank Luxor covering Valley of the Kings and Hatshepsut.', 'Plan departure by 05:45 AM. Start with KV9 (Ramses V/VI) before tour coaches arrive at 07:15 AM. Transfer via Al-Qurna road.', 1.4, 412, 'Route Optimization'),
  conv(90805, 'Julian Moreau', 'FR', '2026-12-09T13:10:00Z', 6, 'Tourist Police Direct Dial Assistance', 'local_police', 'Where is the nearest tourist police post in Luxor Corniche? A shopkeeper took my bag deposit.', 'The nearest command station is Luxor Tourist Police Station at Corniche El Nil, 180 meters from your coordinates. Direct emergency contact: 126. Dispatch alert transmitted.', 1.05, 240, 'Level 1 Escalation', true),
  conv(90792, 'Elena Rostova', 'ADMIN', '2026-12-09T11:45:00Z', 3, 'Weather & Ferry Schedule', 'directions_boat', 'Querying East-West public ferry dispatch status for Aswan downstream flow.', 'Public Nile ferry operating on scheduled 15-minute intervals. Current crosswind: 9 knots. No operational delays recorded.', 0.84, 95, 'System Diagnostic'),
  conv(90774, 'Marco Rossi', 'IT', '2026-12-08T22:30:00Z', 11, 'Felucca Booking Negotiation', 'sailing', 'Captain quoted 450 EGP per hour for private sunset felucca for 2 persons. Acceptable?', 'Fair market rate in Aswan/Luxor is 250–350 EGP per hour total for private sail. 450 is high unless crew provides tea/provisions.', 1.19, 162, 'Standard Commerce'),
]

const errors: AiError[] = [
  { id: 'E-3', occurredAt: '2026-12-09T14:12:05Z', title: 'Rate Limit Warning (Vision API)', detail: 'HTTP 429 · Souvenir optical recognition query burst', node: 'Node-CAI-02', severity: 'medium', resolved: true },
  { id: 'E-2', occurredAt: '2026-12-09T11:34:20Z', title: 'Geolocation Coordinate Timeout', detail: 'Reverse-geo geodetic lookup timed out at 3000ms', node: 'Node-LX-01', severity: 'low', resolved: true },
  { id: 'E-1', occurredAt: '2026-12-09T08:05:11Z', title: 'Fair Price Multi-Spectrum OOM', detail: 'Worker thread exceeded 2048MB heap buffer on papyrus texture parsing', node: 'Node-CAI-04', severity: 'high', resolved: false },
]

let mockConfig: AiConfig = { maxMessagesPerSession: 25, rateLimitPerIp: 60, fairPriceVision: true, emergencyAutoEscalation: true, multilingualFallback: true, retentionDays: 30 }

const mock = {
  metrics: () => delay<AiMetrics>({ totalConversations: 42850, conversationsChangePercent: 18.4, avgResponseSeconds: 1.18, latencyChangeMs: -120, errorRatePercent: 0.14, errorSlaPercent: 0.5, activeUsersToday: 2418, concurrentSessions: 184, pingMs: 24 }),
  conversations: (flaggedOnly: boolean) => delay(flaggedOnly ? conversations.filter((c) => c.flagged) : conversations),
  errors: () => delay(errors),
  config: () => delay(mockConfig),
  saveConfig: (config: AiConfig) => { mockConfig = config; return delay(config) },
  flushCache: () => delay(undefined, 500),
}

export const aiApi = USE_MOCKS ? mock : real
