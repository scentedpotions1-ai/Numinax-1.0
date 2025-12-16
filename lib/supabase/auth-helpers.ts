import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

/**
 * Ensures user has a profile after authentication
 * Call this in server components that require profile
 */
export async function ensureUserProfile() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Check if profile exists
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .single()

  // Profile should be created automatically by trigger
  // But if not, create it now
  if (!profile) {
    const { error } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        full_name: user.user_metadata?.full_name || 'New User',
        email: user.email || null
      })

    if (error) {
      console.error('Error creating profile:', error)
    }
  }

  return user
}

/**
 * Get user with full profile data
 */
export async function getUserWithProfile() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return { user, profile }
}

/**
 * Check if user has specific role
 */
export async function checkUserRole(role: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false

  const { data: roles } = await supabase
    .from('profile_roles')
    .select('role')
    .eq('profile_id', user.id)

  return roles?.some(r => r.role === role) || false
}

/**
 * Require specific role or redirect
 */
export async function requireRole(role: string, redirectTo: string = '/app') {
  const hasRole = await checkUserRole(role)
  
  if (!hasRole) {
    redirect(redirectTo)
  }
}

/**
 * Get user's clinic membership
 */
export async function getUserClinicServer() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: membership } = await supabase
    .from('clinic_members')
    .select(`
      clinic_id,
      role,
      clinics (
        id,
        name,
        owner_id
      )
    `)
    .eq('profile_id', user.id)
    .single()

  return membership
}
