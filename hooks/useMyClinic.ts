'use client'

import { useQuery } from '@tanstack/react-query'
import { getUserClinic } from '@/lib/supabase/queries'
import { createClient } from '@/lib/supabase/client'

export function useMyClinic(userId: string | undefined) {
  return useQuery({
    queryKey: ['my-clinic', userId],
    queryFn: async () => {
      if (!userId) return null
      const supabase = createClient()
      return await getUserClinic(supabase)
    },
    enabled: !!userId,
  })
}
