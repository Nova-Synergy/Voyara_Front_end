export type Step = 'destination' | 'days' | 'interests' | 'style' | 'budget' | 'done'
export type Pace = 'relaxed' | 'fast'
export type Budget = 'budget' | 'moderate' | 'premium'

/** What the assistant has understood about the trip so far. Shown live in the side panel. */
export interface Blueprint {
  destination: string
  days: number | null
  interests: string[]
  pace: Pace | null
  transit: string[]
  budget: Budget | null
  /** Free-text adjustments typed after the blueprint is complete */
  notes: string[]
}

export interface ChatMessage {
  id: string
  role: 'assistant' | 'user'
  /** Translation key. Used by the sample conversation. */
  key?: string
  /** Plain text, typed by the user or returned by the real API */
  text?: string
  /** The question this message asks. The chip choices for that step are drawn under it. */
  step?: Step
}

export interface AssistantRequest {
  step: Step
  blueprint: Blueprint
  text: string
}

export interface AssistantReply {
  step: Step
  blueprint: Blueprint
  message: { key?: string; text?: string }
}

export interface GeneratedJourney {
  journeyId: string
}

export interface AssistantReplyWithConversation extends AssistantReply {
  conversationId?: string
}
