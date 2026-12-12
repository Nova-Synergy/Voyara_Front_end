import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { AssistantReply, AssistantReplyWithConversation, AssistantRequest, Blueprint, GeneratedJourney } from '../assistantTypes'
import { isStepReady, nextStep, parseDays } from '../flow'

/**
 * Sample conversation: a fixed list of questions. The real backend is expected to read the text itself
 * and return the updated blueprint, the next step and the assistant's message.
 */
function sampleReply({ step, blueprint, text }: AssistantRequest): AssistantReplyWithConversation {
  const next: Blueprint = { ...blueprint }
  const ask = (target: typeof step, key = `assistant.q.${target}`): AssistantReply => ({ step: target, blueprint: next, message: { key } })

  if (step === 'destination') next.destination = text.trim().slice(0, 60)
  else if (step === 'days') {
    const days = parseDays(text)
    if (!days) return ask('days', 'assistant.q.daysRetry')
    next.days = days
  } else if (step === 'done') {
    next.notes = [...next.notes, text.trim()]
    return ask('done', 'assistant.q.noted')
  } else if (!isStepReady(step, next)) return ask(step, 'assistant.q.useChips')

  return ask(nextStep(next))
}

interface ConversationCreated { id: string }
interface AssistantMessage { content: string }

export async function sendAssistantMessage(request: AssistantRequest, existingConversationId?: string): Promise<AssistantReplyWithConversation> {
  if (USE_MOCKS) return mockResponse(sampleReply(request), 800)
  const conversationId = existingConversationId ?? (await api.post<ConversationCreated>('/assistant/conversations', { language: 'en' })).data.id
  const response = await api.post<AssistantMessage>(`/assistant/conversations/${conversationId}/messages`, { content: request.text })
  const flowReply = sampleReply(request)
  return { ...flowReply, message: { text: response.data.content }, conversationId }
}

export async function generateJourney(blueprint: Blueprint): Promise<GeneratedJourney> {
  if (USE_MOCKS) return mockResponse({ journeyId: 'luxor-nile-odyssey' }, 1400)
  if (!blueprint.days) throw new Error('Choose the trip duration before generating a journey.')
  const response = await api.post<string>('/journeys/generate', {
    title: blueprint.destination ? `${blueprint.destination} Journey` : null,
    durationDays: blueprint.days,
    interests: blueprint.interests,
    travelStyle: blueprint.pace,
    transportPreference: blueprint.transit.join(', ') || null,
    country: null,
    budgetAmount: null,
    budgetCurrency: null,
  })
  return { journeyId: response.data }
}
