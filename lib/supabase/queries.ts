// Supabase Query Helpers for New Schema
import { createClient as createBrowserClient } from '@/lib/supabase/client'
import { SupabaseClient } from '@supabase/supabase-js'

// =====================================================
// TYPES
// =====================================================

export type UserRole = 'user' | 'practitioner' | 'clinic_admin' | 'billing_manager' | 'super_admin' | 'founder'

export type ClinicMemberRole = 'owner' | 'admin' | 'practitioner' | 'billing'

export interface Profile {
  id: string
  full_name: string | null
  email: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface ProfileRole {
  profile_id: string
  role: UserRole
  granted_at: string
}

export interface Clinic {
  id: string
  name: string
  owner_id: string
  created_at: string
}

export interface ClinicMember {
  clinic_id: string
  profile_id: string
  role: ClinicMemberRole
  joined_at: string
}

export interface Client {
  id: string
  profile_id: string | null
  clinic_id: string | null
  created_by: string
  full_name: string
  birth_date: string
  birth_time: string | null
  birth_place: string
  shared_with: string[]
  created_at: string
  is_active: boolean
}

export interface ConstitutionRule {
  id: string
  genotype_id: string
  version: string
  is_active: boolean
  data: any
  created_at: string
  updated_at: string
  updated_by: string | null
}

export interface ConstitutionalChart {
  id: string
  client_id: string
  created_by: string
  clinic_id: string | null
  genotype_id: string
  chart_data: any
  version: string
  created_at: string
}

// =====================================================
// PROFILE QUERIES
// =====================================================

export async function getCurrentProfile(supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()
  
  const { data: { user } } = await client.auth.getUser()
  if (!user) return null

  const { data: profile } = await client
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return profile as Profile | null
}

export async function updateProfile(updates: Partial<Profile>, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()
  const { data: { user } } = await client.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  // First check if profile exists
  const { data: existingProfile } = await client
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .single()

  if (existingProfile) {
    // Profile exists, do a simple update
    const { data, error } = await client
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single()

    if (error) {
      console.error('Profile update error:', error)
      throw error
    }
    return data as Profile
  } else {
    // Profile doesn't exist, create it
    const { data, error } = await client
      .from('profiles')
      .insert({
        id: user.id,
        email: user.email,
        ...updates
      })
      .select()
      .single()

    if (error) {
      console.error('Profile insert error:', error)
      throw error
    }
    return data as Profile
  }
}

// =====================================================
// ROLE QUERIES
// =====================================================

export async function getUserRoles(profileId?: string, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()
  
  let userId = profileId
  if (!userId) {
    const { data: { user } } = await client.auth.getUser()
    if (!user) return []
    userId = user.id
  }

  const { data: roles } = await client
    .from('profile_roles')
    .select('role')
    .eq('profile_id', userId)

  return (roles || []).map(r => r.role) as UserRole[]
}

export async function hasRole(role: UserRole, supabase?: SupabaseClient): Promise<boolean> {
  const roles = await getUserRoles(undefined, supabase)
  return roles.includes(role)
}

export async function isPractitioner(supabase?: SupabaseClient): Promise<boolean> {
  return hasRole('practitioner', supabase)
}

export async function isClinicAdmin(supabase?: SupabaseClient): Promise<boolean> {
  return hasRole('clinic_admin', supabase)
}

export async function isFounder(supabase?: SupabaseClient): Promise<boolean> {
  return hasRole('founder', supabase)
}

export async function isAdmin(supabase?: SupabaseClient): Promise<boolean> {
  const roles = await getUserRoles(undefined, supabase)
  return roles.includes('super_admin') || roles.includes('clinic_admin')
}

// =====================================================
// CLINIC QUERIES
// =====================================================

export async function getUserClinic(supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()
  const { data: { user } } = await client.auth.getUser()
  if (!user) return null

  const { data: membership } = await client
    .from('clinic_members')
    .select('clinic_id, role')
    .eq('profile_id', user.id)
    .single()

  if (!membership) return null

  const { data: clinic } = await client
    .from('clinics')
    .select('*')
    .eq('id', membership.clinic_id)
    .single()

  return clinic ? { ...clinic, member_role: membership.role } : null
}

export async function getClinicMembers(clinicId: string, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()

  const { data: members } = await client
    .from('clinic_members')
    .select(`
      *,
      profiles:profile_id (
        id,
        full_name,
        email,
        avatar_url
      )
    `)
    .eq('clinic_id', clinicId)

  return members || []
}

export async function createClinic(name: string, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()
  const { data: { user } } = await client.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data: clinic, error } = await client
    .from('clinics')
    .insert({
      name,
      owner_id: user.id
    })
    .select()
    .single()

  if (error) throw error

  // Add creator as owner member
  await client
    .from('clinic_members')
    .insert({
      clinic_id: clinic.id,
      profile_id: user.id,
      role: 'owner'
    })

  return clinic as Clinic
}

// =====================================================
// CLIENT QUERIES
// =====================================================

export async function getMyClients(supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()
  const { data: { user } } = await client.auth.getUser()
  if (!user) return []

  const myClinic = await getUserClinic(client)

  // Build query to get clients created by me, in my clinic, or shared with me
  const { data: clients } = await client
    .from('clients')
    .select('*, constitutional_charts(*)')
    .or(`created_by.eq.${user.id},clinic_id.eq.${myClinic?.id || 'null'},shared_with.cs.{${user.id}}`)
    .order('created_at', { ascending: false })

  return clients || []
}

export async function getClient(clientId: string, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()

  const { data, error } = await client
    .from('clients')
    .select('*, constitutional_charts(*)')
    .eq('id', clientId)
    .single()

  if (error) throw error
  return data
}

export async function createNewClient(clientData: {
  full_name: string
  birth_date: string
  birth_time?: string
  birth_place: string
  profile_id?: string
  clinic_id?: string
}, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()
  const { data: { user } } = await client.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const myClinic = await getUserClinic(client)

  const { data, error } = await client
    .from('clients')
    .insert({
      ...clientData,
      created_by: user.id,
      clinic_id: clientData.clinic_id || myClinic?.id || null
    })
    .select()
    .single()

  if (error) throw error
  return data as Client
}

export async function shareClientWithPractitioner(
  clientId: string, 
  practitionerId: string,
  supabase?: SupabaseClient
) {
  const client = supabase || createBrowserClient()

  // Get current shared_with array
  const { data: currentClient } = await client
    .from('clients')
    .select('shared_with')
    .eq('id', clientId)
    .single()

  if (!currentClient) throw new Error('Client not found')

  const sharedWith = currentClient.shared_with || []
  if (sharedWith.includes(practitionerId)) {
    return // Already shared
  }

  const { data, error } = await client
    .from('clients')
    .update({
      shared_with: [...sharedWith, practitionerId]
    })
    .eq('id', clientId)
    .select()
    .single()

  if (error) throw error
  return data
}

// =====================================================
// CONSTITUTION QUERIES
// =====================================================

export async function getConstitutionRules(genotypeId: string, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()

  const { data: rules } = await client
    .from('constitution_rules')
    .select('data')
    .eq('genotype_id', genotypeId)
    .eq('is_active', true)
    .single()

  return rules?.data || null
}

export async function getAllConstitutionRules(supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()

  const { data: rules } = await client
    .from('constitution_rules')
    .select('*')
    .eq('is_active', true)

  return rules || []
}

export async function createConstitutionalChart(chartData: {
  client_id: string
  genotype_id: string
  chart_data: any
  clinic_id?: string
}, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()
  const { data: { user } } = await client.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const myClinic = await getUserClinic(client)

  const { data, error } = await client
    .from('constitutional_charts')
    .insert({
      ...chartData,
      created_by: user.id,
      clinic_id: chartData.clinic_id || myClinic?.id || null
    })
    .select()
    .single()

  if (error) throw error
  return data as ConstitutionalChart
}

export async function getClientCharts(clientId: string, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()

  const { data: charts } = await client
    .from('constitutional_charts')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })

  return charts || []
}

// =====================================================
// CONTACT QUERIES
// =====================================================

export async function getPrimaryEmail(profileId?: string, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()
  
  let userId = profileId
  if (!userId) {
    const { data: { user } } = await client.auth.getUser()
    if (!user) return null
    userId = user.id
  }

  const { data: email } = await client
    .from('profile_emails')
    .select('email')
    .eq('profile_id', userId)
    .order('priority')
    .limit(1)
    .single()

  return email?.email || null
}

export async function getPrimaryPhone(profileId?: string, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()
  
  let userId = profileId
  if (!userId) {
    const { data: { user } } = await client.auth.getUser()
    if (!user) return null
    userId = user.id
  }

  const { data: phone } = await client
    .from('profile_phones')
    .select('phone')
    .eq('profile_id', userId)
    .order('priority')
    .limit(1)
    .single()

  return phone?.phone || null
}

export async function getPrimaryAddress(profileId?: string, supabase?: SupabaseClient) {
  const client = supabase || createBrowserClient()
  
  let userId = profileId
  if (!userId) {
    const { data: { user } } = await client.auth.getUser()
    if (!user) return null
    userId = user.id
  }

  const { data: address } = await client
    .from('profile_addresses')
    .select('*')
    .eq('profile_id', userId)
    .order('priority')
    .limit(1)
    .single()

  return address || null
}

// =====================================================
// DASHBOARD ROUTING HELPER
// =====================================================

export async function getDashboardRoute(supabase?: SupabaseClient): Promise<string> {
  const client = supabase || createBrowserClient()
  
  const roles = await getUserRoles(undefined, client)
  const myClinic = await getUserClinic(client)

  // Founder dashboard
  if (roles.includes('founder')) {
    return '/founder-dashboard'
  }

  // Clinic dashboard
  if (myClinic) {
    return `/praxis/clinic/${myClinic.id}`
  }

  // Solo practitioner
  if (roles.includes('practitioner')) {
    return '/praxis/solo'
  }

  // Personal constitution app
  return '/app'
}

