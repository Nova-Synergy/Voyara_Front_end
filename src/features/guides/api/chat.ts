import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import { messageStore } from '../data/sample'
import type { ChatMessage } from '../types'

/** The conversation between the signed-in user and one guide, oldest first. */
export async function getMessages(threadId: string, userId: string | null): Promise<ChatMessage[]> {
  if (USE_MOCKS) {
    const now = Date.now()
    // Replies from the sample guide are scheduled in the future, so only show the ones that have arrived
    return mockResponse((messageStore[threadId] ?? []).filter((message) => Date.parse(message.createdAt) <= now), 200)
  }
  const { data } = await api.get<{ items: Array<{ id: string; senderId: string; text: string; sentAt: string }> }>(`/chat-threads/${threadId}/messages`)
  return data.items.map((message) => ({
    id: message.id,
    sender: userId && message.senderId.toLowerCase() === userId.toLowerCase() ? 'me' : 'guide',
    text: message.text,
    createdAt: message.sentAt,
  }))
}

export async function sendMessage({ threadId, text }: { threadId: string; text: string }): Promise<ChatMessage> {
  if (USE_MOCKS) {
    const list = (messageStore[threadId] ??= [])
    const message: ChatMessage = { id: `m-${Date.now()}`, sender: 'me', text, createdAt: new Date().toISOString() }
    list.push(message)
    // Sample mode only: the guide answers a few seconds later
    list.push({ id: `m-${Date.now()}-reply`, sender: 'guide', text: 'Thank you! I received your message and will reply in detail shortly.', createdAt: new Date(Date.now() + 3500).toISOString() })
    return mockResponse(message, 300)
  }
  const { data } = await api.post<{ id: string; text: string; sentAt: string }>(`/chat-threads/${threadId}/messages`, { text })
  return { id: data.id, sender: 'me', text: data.text, createdAt: data.sentAt }
}
