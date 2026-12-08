import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { dismissNotification, getNotifications, markAllRead, markRead } from '../api/notifications'

const queryKey = ['notifications']

export function useNotifications() {
  const client = useQueryClient()
  const options = { onSuccess: () => client.invalidateQueries({ queryKey }) }
  return {
    query: useQuery({ queryKey, queryFn: getNotifications }),
    readAll: useMutation({ mutationFn: markAllRead, ...options }),
    read: useMutation({ mutationFn: markRead, ...options }),
    dismiss: useMutation({ mutationFn: dismissNotification, ...options }),
  }
}
