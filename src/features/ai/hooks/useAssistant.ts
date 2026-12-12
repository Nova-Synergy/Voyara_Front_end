import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { generateJourney, sendAssistantMessage } from '../api/assistant'
import type { Blueprint, ChatMessage, Step } from '../assistantTypes'
import { emptyBlueprint, isStepReady, toggleChip, type ChipGroupId } from '../flow'

const welcome: ChatMessage = { id: 'welcome', role: 'assistant', key: 'assistant.q.destination', step: 'destination' }

/** The conversation, the blueprint built from it, and the requests that move it forward */
export function useAssistantChat() {
  const [blueprint, setBlueprint] = useState<Blueprint>(emptyBlueprint)
  const [step, setStep] = useState<Step>('destination')
  const [messages, setMessages] = useState<ChatMessage[]>([welcome])
  const conversationId = useRef<string | undefined>(undefined)
  const chat = useMutation({ mutationFn: (request: Parameters<typeof sendAssistantMessage>[0]) => sendAssistantMessage(request, conversationId.current) })

  const send = (text: string) => {
    const value = text.trim()
    if (!value || chat.isPending) return
    setMessages((list) => [...list, { id: crypto.randomUUID(), role: 'user', text: value }])
    chat.mutate(
      { step, blueprint, text: value },
      {
        onSuccess: (reply) => {
          conversationId.current = reply.conversationId ?? conversationId.current
          setBlueprint(reply.blueprint)
          setStep(reply.step)
          setMessages((list) => [...list, { id: crypto.randomUUID(), role: 'assistant', ...reply.message, step: reply.step }])
        },
      },
    )
  }

  /** Chips update the blueprint straight away. Nothing is sent until the user continues. */
  const choose = (group: ChipGroupId, value: string) => {
    if (!chat.isPending) setBlueprint((current) => toggleChip(current, group, value))
  }

  /** Sends the chosen chips as the user's answer, written out as text by the caller */
  const confirmChips = (summary: string) => {
    if (isStepReady(step, blueprint)) send(summary)
  }

  /** Goes back to a question from the side panel */
  const edit = (target: Exclude<Step, 'done'>) => {
    if (chat.isPending) return
    setStep(target)
    setMessages((list) => [...list, { id: crypto.randomUUID(), role: 'assistant', key: `assistant.q.${target}`, step: target }])
  }

  return { blueprint, step, messages, isTyping: chat.isPending, isError: chat.isError, send, choose, confirmChips, edit }
}

export function useGenerateJourney() {
  const client = useQueryClient()
  // 'journey' is the query key prefix used by features/journey
  return useMutation({ mutationFn: generateJourney, onSuccess: () => client.invalidateQueries({ queryKey: ['journey'] }) })
}
