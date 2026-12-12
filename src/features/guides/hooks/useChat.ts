import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMessages, sendMessage } from '../api/chat'
import { guideKeys } from './keys'

/** Messages with one guide. There is no websocket yet, so the list is re-read every few seconds. */
export const useMessages = (threadId: string, enabled: boolean, userId: string | null) =>
  useQuery({ queryKey: guideKeys.messages(threadId), queryFn: () => getMessages(threadId, userId), enabled: enabled && Boolean(threadId), refetchInterval: 5000 })

export function useSendMessage(threadId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (text: string) => sendMessage({ threadId, text }),
    onSuccess: () => client.invalidateQueries({ queryKey: guideKeys.messages(threadId) }),
  })
}
