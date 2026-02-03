// Admin API Routes - Reports & Email Log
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
    const status = url.searchParams.get('status') // for send logs
    const dateFrom = url.searchParams.get('date_from')
    const dateTo = url.searchParams.get('date_to')
    const limit = parseInt(url.searchParams.get('limit') || '50')
    const offset = parseInt(url.searchParams.get('offset') || '0')
    
    // Build query for reports with send logs
    let query = supabase
      .from('reports')
      .select(`
        *,
        subject:subject_id (
          id,
          full_name
        ),
        generator:generated_by (
          id,
          full_name,
          email
        ),
        chart:chart_id (
          id,
          genotype_id,
          ruleset_version
        ),
        send_log:report_send_log (
          id,
          recipients,
          status,
          error,
          created_at,
          sender:sent_by (
            id,
            full_name
          )
        )
      `, { count: 'exact' })
    
    // Apply filters
    if (practitionerId) {
      query = query.eq('generated_by', practitionerId)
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
    
    const { data: reports, error, count } = await query
    
    if (error) {
      console.error('Error fetching reports:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    // Filter by send status if specified
    let filteredReports = reports || []
    if (status) {
      filteredReports = filteredReports.filter((r: any) => 
        r.send_log?.some((sl: any) => sl.status === status)
      )
    }
    
    return NextResponse.json({
      reports: filteredReports,
      total: count,
      limit,
      offset
    })
  } catch (error) {
    console.error('Error in admin-reports API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
