'use client'

import { useQuery } from '@tanstack/react-query'
import { getUserRoles } from '@/lib/supabase/queries'

export function useUserRoles(userId: string | undefined) {
  return useQuery({
    queryKey: ['roles', userId],
    queryFn: async () => {
      if (!userId) {
        return {
          roles: [],
          isPractitioner: false,
          isClinicAdmin: false,
          isFounder: false,
          isSuperAdmin: false,
          hasRole: () => false,
        }
      }

      const roles = await getUserRoles(userId)

      const hasRole = (role: string) => roles.includes(role as any)

      return {
        roles,
        isPractitioner: roles.includes('practitioner'),
        isClinicAdmin: roles.includes('clinic_admin'),
        isFounder: roles.includes('founder'),
        isSuperAdmin: roles.includes('super_admin'),
        hasRole,
      }
    },
    enabled: !!userId,
  })
}
