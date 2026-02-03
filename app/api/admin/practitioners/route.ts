// Admin API Routes - Practitioners Management
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Check if user is super_admin
    const { data: isSuperAdmin } = await supabase.rpc('is_super_admin', {
      p_profile_id: user.id
    })
    
    if (!isSuperAdmin) {
      return NextResponse.json({ error: 'Forbidden: Super admin required' }, { status: 403 })
    }
    
    // Get all practitioners
    const { data: practitioners, error } = await supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        email,
        avatar_url,
        created_at,
        profile_roles!inner (
          role,
          granted_at
        ),
        practitioner_limits (
          active_client_cap
        ),
        clinic_members (
          clinic_id,
          role,
          clinic:clinic_id (
            id,
            name
          )
        )
      `)
      .eq('profile_roles.role', 'practitioner')
    
    if (error) {
      console.error('Error fetching practitioners:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    // Get additional stats for each practitioner
    const practitionersWithStats = await Promise.all(
      (practitioners || []).map(async (practitioner: any) => {
        // Get active client count
        const { data: activeCount } = await supabase.rpc('active_practitioner_client_count', {
          p_practitioner: practitioner.id
        })
        
        // Get chart count (last 30 days)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
        
        const { count: chartsMonth } = await supabase
          .from('constitutional_charts')
          .select('*', { count: 'exact', head: true })
          .eq('created_by', practitioner.id)
          .gte('created_at', thirtyDaysAgo.toISOString())
        
        // Get report count (last 30 days)
        const { count: reportsMonth } = await supabase
          .from('reports')
          .select('*', { count: 'exact', head: true })
          .eq('generated_by', practitioner.id)
          .gte('created_at', thirtyDaysAgo.toISOString())
        
        // Get pending consent count
        const { count: pendingConsent } = await supabase
          .from('subject_access')
          .select('*', { count: 'exact', head: true })
          .eq('manager_profile_id', practitioner.id)
          .eq('consent', 'pending')
          .eq('is_active', true)
        
        return {
          ...practitioner,
          active_clients: activeCount || 0,
          cap: practitioner.practitioner_limits?.[0]?.active_client_cap || 15,
          charts_30d: chartsMonth || 0,
          reports_30d: reportsMonth || 0,
          pending_consent: pendingConsent || 0
        }
      })
    )
    
    return NextResponse.json({ practitioners: practitionersWithStats })
  } catch (error) {
    console.error('Error in admin-practitioners API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
