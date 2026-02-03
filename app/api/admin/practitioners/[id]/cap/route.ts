// Admin API Routes - Update Practitioner Cap
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { id: practitionerId } = await params
    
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
    
    const body = await request.json()
    const { cap } = body
    
    if (typeof cap !== 'number' || cap < 0) {
      return NextResponse.json({ error: 'Invalid cap value: must be a non-negative number' }, { status: 400 })
    }
    
    // Call RPC function to update cap
    const { error } = await supabase.rpc('rpc_admin_update_practitioner_cap', {
      p_practitioner_id: practitionerId,
      p_new_cap: cap
    })
    
    if (error) {
      console.error('Error updating cap:', error)
      
      if (error.message.includes('not authorized')) {
        return NextResponse.json({ error: error.message }, { status: 403 })
      }
      
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error in update-cap API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
