import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export interface UserRole {
  role_name: string
  role_id: string
  granted_at: string
}

export interface UseUserRolesReturn {
  roles: UserRole[]
  hasRole: (roleName: string) => boolean
  isLoading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

/**
 * Hook to manage user roles
 * Fetches and caches user's active roles from the database
 */
export function useUserRoles(): UseUserRolesReturn {
  const [roles, setRoles] = useState<UserRole[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const supabase = createClient()

  const fetchRoles = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        setRoles([])
        return
      }

      // Fetch user roles
      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select(`
          role_id,
          granted_at,
          roles (
            name,
            id
          )
        `)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .or('expires_at.is.null,expires_at.gt.now()')

      if (rolesError) throw rolesError

      const formattedRoles: UserRole[] = userRoles?.map((ur: any) => ({
        role_name: ur.roles.name,
        role_id: ur.roles.id,
        granted_at: ur.granted_at
      })) || []

      setRoles(formattedRoles)
    } catch (err) {
      console.error('Error fetching user roles:', err)
      setError(err instanceof Error ? err : new Error('Failed to fetch roles'))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchRoles()

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchRoles()
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const hasRole = (roleName: string): boolean => {
    return roles.some(role => role.role_name === roleName)
  }

  return {
    roles,
    hasRole,
    isLoading,
    error,
    refetch: fetchRoles
  }
}
