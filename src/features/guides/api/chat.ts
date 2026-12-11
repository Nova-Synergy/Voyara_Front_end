import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import { messageStore } from '../data/sample'
import type { ChatMessage } from '../types'

/** The conversation between the signed-in user and one guide, oldest first. */
export async function getMessages(guideId: string): Promise<ChatMessage[]> {
  if (USE_MOCKS) {
    const now = Date.now()
    // Replies from the sample guide are scheduled in the future, so only show the ones that have arrived
    return mockResponse((messageStore[guideId] ?? []).filter((message) => Date.parse(message.createdAt) <= now), 200)
  }
  return (await api.get<ChatMessage[]>(`/chat-threads/${guideId}/messages`)).data
}

export async function sendMessage({ guideId, text }: { guideId: string; text: string }): Promise<ChatMessage> {
  if (USE_MOCKS) {
    const list = (messageStore[guideId] ??= [])
    const message: ChatMessage = { id: `m-${Date.now()}`, sender: 'me', text, createdAt: new Date().toISOString() }
    list.push(message)
    // Sample mode only: the guide answers a few seconds later
    list.push({ id: `m-${Date.now()}-reply`, sender: 'guide', text: 'Thank you! I received your message and will reply in detail shortly.', createdAt: new Date(Date.now() + 3500).toISOString() })
    return mockResponse(message, 300)
  }
  return (await api.post<ChatMessage>(`/chat-threads/${guideId}/messages`, { text })).data
}
