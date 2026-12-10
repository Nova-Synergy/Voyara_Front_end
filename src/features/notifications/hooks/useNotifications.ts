import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { dismissNotification, getNotifications, markAllRead, markRead } from '../api/notifications'

const queryKey = ['notifications']

export function useNotifications() {
  const client = useQueryClient()
  // Notifications with a request still running, so their buttons can be disabled
  const [pendingIds, setPendingIds] = useState<string[]>([])
  const refresh = () => client.invalidateQueries({ queryKey })

  // onSettled runs after the list has been refreshed, so the buttons stay off until the new list is shown
  const forOne = (mutationFn: (id: string) => Promise<void>) => ({
    mutationFn,
    onMutate: (id: string) => setPendingIds((ids) => [...ids, id]),
    onSuccess: refresh,
    onSettled: (_data: unknown, _error: unknown, id: string) => setPendingIds((ids) => ids.filter((value) => value !== id)),
  })

  const readAll = useMutation({ mutationFn: markAllRead, onSuccess: refresh })
  return {
    query: useQuery({ queryKey, queryFn: getNotifications }),
    readAll,
    read: useMutation(forOne(markRead)),
    dismiss: useMutation(forOne(dismissNotification)),
    isBusy: (id: string) => readAll.isPending || pendingIds.includes(id),
  }
}
