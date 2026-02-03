// Admin API Routes - Get All Subjects (Global View)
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
    const search = url.searchParams.get('search')
    const ecmType = url.searchParams.get('ecm_type')
    const subtype = url.searchParams.get('subtype')
    const consent = url.searchParams.get('consent')
    const hasOwner = url.searchParams.get('has_owner')
    const limit = parseInt(url.searchParams.get('limit') || '50')
    const offset = parseInt(url.searchParams.get('offset') || '0')
    
    // Build query
    let query = supabase
      .from('subjects')
      .select(`
        *,
        owner:owner_profile_id (
          id,
          full_name,
          email
        ),
        creator:created_by (
          id,
          full_name
        ),
        subject_access!subject_access_subject_id_fkey (
          id,
          manager_profile_id,
          relationship_type,
          consent,
          is_active,
          manager:manager_profile_id (
            id,
            full_name
          )
        )
      `, { count: 'exact' })
    
    // Apply filters
    if (search) {
      query = query.ilike('full_name', `%${search}%`)
    }
    if (ecmType) {
      query = query.eq('latest_ecm_type', ecmType)
    }
    if (subtype) {
      query = query.eq('latest_subtype', subtype)
    }
    if (hasOwner === 'true') {
      query = query.not('owner_profile_id', 'is', null)
    } else if (hasOwner === 'false') {
      query = query.is('owner_profile_id', null)
    }
    
    // Apply pagination
    query = query.order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)
    
    const { data: subjects, error, count } = await query
    
    if (error) {
      console.error('Error fetching subjects:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    // If consent filter is set, filter in-memory (since it's on a joined table)
    let filteredSubjects = subjects || []
    if (consent) {
      filteredSubjects = filteredSubjects.filter((s: any) => 
        s.subject_access?.some((sa: any) => sa.consent === consent)
      )
    }
    
    return NextResponse.json({
      subjects: filteredSubjects,
      total: count,
      limit,
      offset
    })
  } catch (error) {
    console.error('Error in admin-subjects API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
