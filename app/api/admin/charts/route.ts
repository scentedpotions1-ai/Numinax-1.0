// Admin API Routes - Charts Explorer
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
    
    // Parse query parameters for filtering
    const url = new URL(request.url)
    const practitionerId = url.searchParams.get('practitioner_id')
    const clinicId = url.searchParams.get('clinic_id')
    const rulesetVersion = url.searchParams.get('ruleset_version')
    const status = url.searchParams.get('status')
    const ecmType = url.searchParams.get('ecm_type')
    const dateFrom = url.searchParams.get('date_from')
    const dateTo = url.searchParams.get('date_to')
    const limit = parseInt(url.searchParams.get('limit') || '50')
    const offset = parseInt(url.searchParams.get('offset') || '0')
    
    // Build query
    let query = supabase
      .from('constitutional_charts')
      .select(`
        *,
        subject:subject_id (
          id,
          full_name,
          birth_date
        ),
        creator:created_by (
          id,
          full_name,
          email
        )
      `, { count: 'exact' })
    
    // Apply filters
    if (practitionerId) {
      query = query.eq('created_by', practitionerId)
    }
    if (clinicId) {
      query = query.eq('clinic_id', clinicId)
    }
    if (rulesetVersion) {
      query = query.eq('ruleset_version', rulesetVersion)
    }
    if (status) {
      query = query.eq('status', status)
    }
    if (dateFrom) {
      query = query.gte('created_at', dateFrom)
    }
    if (dateTo) {
      query = query.lte('created_at', dateTo)
    }
    
    // Apply pagination
    query = query.order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)
    
    const { data: charts, error, count } = await query
    
    if (error) {
      console.error('Error fetching charts:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    // Filter by ECM type (which is in chart_data JSON)
    let filteredCharts = charts || []
    if (ecmType) {
      filteredCharts = filteredCharts.filter((c: any) => 
        c.chart_data?.ecm_type === ecmType
      )
    }
    
    return NextResponse.json({
      charts: filteredCharts,
      total: count,
      limit,
      offset
    })
  } catch (error) {
    console.error('Error in admin-charts API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
