// Practitioner API Routes - Subject Access Grant/Revoke
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

// Grant access to a subject
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { id: subjectId } = await params
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    const { 
      manager_id, 
      relationship_type, 
      access_scope, 
      consent,
      expires_at
    } = body
    
    if (!manager_id || !relationship_type || !access_scope) {
      return NextResponse.json({ 
        error: 'Missing required fields: manager_id, relationship_type, and access_scope are required' 
      }, { status: 400 })
    }
    
    // Call RPC function to grant access
    const { data: accessId, error } = await supabase.rpc('rpc_grant_subject_access', {
      p_subject_id: subjectId,
      p_manager_id: manager_id,
      p_relationship_type: relationship_type,
      p_access_scope: access_scope,
      p_consent: consent || 'pending',
      p_expires_at: expires_at || null
    })
    
    if (error) {
      console.error('Error granting access:', error)
      
      if (error.message.includes('not authorized')) {
        return NextResponse.json({ error: error.message }, { status: 403 })
      }
      if (error.message.includes('already exists')) {
        return NextResponse.json({ error: error.message }, { status: 409 })
      }
      
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ 
      success: true, 
      access_id: accessId 
    })
  } catch (error) {
    console.error('Error in grant-access API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Get all access grants for a subject
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { id: subjectId } = await params
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { data: accessGrants, error } = await supabase
      .from('subject_access')
      .select(`
        *,
        manager:manager_profile_id (
          id,
          full_name,
          email
        )
      `)
      .eq('subject_id', subjectId)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching access grants:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ access_grants: accessGrants })
  } catch (error) {
    console.error('Error in get-access API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
