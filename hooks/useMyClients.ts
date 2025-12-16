'use client'

import { useQuery } from '@tanstack/react-query'
import { getMyClients } from '@/lib/supabase/queries'
import { createClient } from '@/lib/supabase/client'

export function useMyClients(userId: string | undefined, clinicId?: string) {
  return useQuery({
    queryKey: ['my-clients', userId, clinicId],
    queryFn: async () => {
      if (!userId) return []
      const supabase = createClient()
      return await getMyClients(supabase)
    },
    enabled: !!userId,
  })
}
