'use client'

import { useQuery } from '@tanstack/react-query'
import { getCurrentProfile } from '@/lib/supabase/queries'

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: async () => {
      if (!userId) return null
      const profile = await getCurrentProfile()
      console.log('Profile loaded:', profile)
      return profile
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // Consider fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  })
}
