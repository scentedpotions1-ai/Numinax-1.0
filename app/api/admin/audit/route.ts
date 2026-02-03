// Admin API Routes - Audit Log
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
    const actorId = url.searchParams.get('actor_id')
    const action = url.searchParams.get('action')
    const targetType = url.searchParams.get('target_type')
    const targetId = url.searchParams.get('target_id')
    const dateFrom = url.searchParams.get('date_from')
    const dateTo = url.searchParams.get('date_to')
    const limit = parseInt(url.searchParams.get('limit') || '100')
    const offset = parseInt(url.searchParams.get('offset') || '0')
    
    // Build query
    let query = supabase
      .from('audit_log')
      .select(`
        *,
        actor:actor_id (
          id,
          full_name,
          email
        )
      `, { count: 'exact' })
    
    // Apply filters
    if (actorId) {
      query = query.eq('actor_id', actorId)
    }
    if (action) {
      query = query.eq('action', action)
    }
    if (targetType) {
      query = query.eq('target_type', targetType)
    }
    if (targetId) {
      query = query.eq('target_id', targetId)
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
    
    const { data: logs, error, count } = await query
    
    if (error) {
      console.error('Error fetching audit logs:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({
      logs,
      total: count,
      limit,
      offset
    })
  } catch (error) {
    console.error('Error in admin-audit API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
