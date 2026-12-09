import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getProfile, getVisits, savePreferences, updateProfile } from '../api/profile'

/** Pass enabled = false to skip the request (for example when nobody is signed in). */
export const useProfile = (enabled = true) => useQuery({ queryKey: ['profile'], queryFn: getProfile, enabled })
export const useVisits = () => useQuery({ queryKey: ['profile', 'visits'], queryFn: getVisits })

export function useUpdateProfile() {
  const client = useQueryClient()
  return useMutation({ mutationFn: updateProfile, onSuccess: () => client.invalidateQueries({ queryKey: ['profile'] }) })
}

export function useSavePreferences() {
  const client = useQueryClient()
  return useMutation({ mutationFn: savePreferences, onSuccess: () => client.invalidateQueries({ queryKey: ['profile'] }) })
}
