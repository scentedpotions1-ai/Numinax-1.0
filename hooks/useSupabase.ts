'use client'

/**
 * @deprecated These hooks are deprecated in favor of React Query-based hooks.
 * 
 * Please migrate to:
 * - useUser() from '@/hooks/useUser' instead of managing auth state manually
 * - useProfile(userId) from '@/hooks/useProfile' instead of useProfile()
 * - useUserRoles(userId) from '@/hooks/useUserRoles' instead of useRoles()
 * - useMyClinic(userId) from '@/hooks/useMyClinic' instead of useClinic()
 * - useMyClients(userId, clinicId) from '@/hooks/useMyClients' instead of useClients()
 * 
 * The new hooks provide:
 * - Automatic caching and background refetching
 * - Better performance (no unnecessary re-fetches)
 * - Simplified API with React Query
 * - Consistent loading/error states
 */

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  getCurrentProfile,
  getUserRoles,
  getUserClinic,
  getMyClients,
  getDashboardRoute,
  type Profile,
  type UserRole,
  type Client
} from '@/lib/supabase/queries'

// =====================================================
// useProfile - Get current user profile
// =====================================================

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getCurrentProfile()
        setProfile(data)
      } catch (err) {
        setError(err as Error)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  return { profile, loading, error }
}

// =====================================================
// useRoles - Get current user roles
// =====================================================

export function useRoles() {
  const [roles, setRoles] = useState<UserRole[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const loadRoles = async () => {
      try {
        const data = await getUserRoles()
        setRoles(data)
      } catch (err) {
        setError(err as Error)
      } finally {
        setLoading(false)
      }
    }

    loadRoles()
  }, [])

  const hasRole = (role: UserRole) => roles.includes(role)
  const isPractitioner = hasRole('practitioner')
  const isClinicAdmin = hasRole('clinic_admin')
  const isFounder = hasRole('founder')
  const isAdmin = hasRole('super_admin') || hasRole('clinic_admin')

  return { 
    roles, 
    loading, 
    error, 
    hasRole,
    isPractitioner,
    isClinicAdmin,
    isFounder,
    isAdmin
  }
}

// =====================================================
// useClinic - Get current user's clinic
// =====================================================

export function useClinic() {
  const [clinic, setClinic] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const loadClinic = async () => {
      try {
        const data = await getUserClinic()
        setClinic(data)
      } catch (err) {
        setError(err as Error)
      } finally {
        setLoading(false)
      }
    }

    loadClinic()
  }, [])

  return { clinic, loading, error }
}

// =====================================================
// useClients - Get user's clients
// =====================================================

export function useClients() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadClients = async () => {
    try {
      setLoading(true)
      const data = await getMyClients()
      setClients(data as any)
    } catch (err) {
      setError(err as Error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClients()
  }, [])

  return { clients, loading, error, refetch: loadClients }
}

// =====================================================
// useDashboardRoute - Get appropriate dashboard route
// =====================================================

export function useDashboardRoute() {
  const [route, setRoute] = useState<string>('/app')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadRoute = async () => {
      try {
        const dashboardRoute = await getDashboardRoute()
        setRoute(dashboardRoute)
      } catch (err) {
        console.error('Error loading dashboard route:', err)
      } finally {
        setLoading(false)
      }
    }

    loadRoute()
  }, [])

  return { route, loading }
}

// =====================================================
// useSupabaseQuery - Generic query hook
// =====================================================

export function useSupabaseQuery<T>(
  queryFn: () => Promise<T>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const refetch = async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await queryFn()
      setData(result)
    } catch (err) {
      setError(err as Error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refetch()
  }, dependencies)

  return { data, loading, error, refetch }
}

// =====================================================
// useAuth - Current auth state
// =====================================================

export function useAuth() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  return { user, loading }
}
