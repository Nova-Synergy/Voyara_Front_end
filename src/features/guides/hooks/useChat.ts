import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMessages, sendMessage } from '../api/chat'
import { guideKeys } from './keys'

/** Messages with one guide. There is no websocket yet, so the list is re-read every few seconds. */
export const useMessages = (guideId: string, enabled: boolean) =>
  useQuery({ queryKey: guideKeys.messages(guideId), queryFn: () => getMessages(guideId), enabled, refetchInterval: 5000 })

export function useSendMessage(guideId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (text: string) => sendMessage({ guideId, text }),
    onSuccess: () => client.invalidateQueries({ queryKey: guideKeys.messages(guideId) }),
  })
}
