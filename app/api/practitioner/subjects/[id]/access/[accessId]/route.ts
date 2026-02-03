// Practitioner API Routes - Revoke Subject Access
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string; accessId: string }>
}

// Revoke a specific access grant
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { accessId } = await params
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Call RPC function to revoke access
    const { error } = await supabase.rpc('rpc_revoke_subject_access', {
      p_access_id: accessId
    })
    
    if (error) {
      console.error('Error revoking access:', error)
      
      if (error.message.includes('not authorized')) {
        return NextResponse.json({ error: error.message }, { status: 403 })
      }
      
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error in revoke-access API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
