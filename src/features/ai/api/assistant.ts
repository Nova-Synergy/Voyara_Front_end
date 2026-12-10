import { api } from '@/api/client'
import { mockResponse, USE_MOCKS } from '@/lib/mock'
import type { AssistantReply, AssistantRequest, Blueprint, GeneratedJourney } from '../assistantTypes'
import { isStepReady, nextStep, parseDays } from '../flow'

/**
 * Sample conversation: a fixed list of questions. The real backend is expected to read the text itself
 * and return the updated blueprint, the next step and the assistant's message.
 */
function sampleReply({ step, blueprint, text }: AssistantRequest): AssistantReply {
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

export async function sendAssistantMessage(request: AssistantRequest): Promise<AssistantReply> {
  if (USE_MOCKS) return mockResponse(sampleReply(request), 800)
  return (await api.post<AssistantReply>('/assistant/chat', request)).data
}

export async function generateJourney(blueprint: Blueprint): Promise<GeneratedJourney> {
  // The sample trip lives in features/journey/api/journey.ts
  if (USE_MOCKS) return mockResponse({ journeyId: 'luxor-nile-odyssey' }, 1400)
  return (await api.post<GeneratedJourney>('/assistant/generate', blueprint)).data
}
