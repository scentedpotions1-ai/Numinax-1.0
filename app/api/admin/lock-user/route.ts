import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Check if user has admin role
    const { data: userRoles } = await supabase
      .from('user_roles')
      .select(`
        roles (
          name
        )
      `)
      .eq('user_id', user.id)
    
    const hasAdminRole = userRoles?.some((ur: any) => 
      ur.roles.name === 'admin' || ur.roles.name === 'super_admin'
    )
    
    if (!hasAdminRole) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    
    const { userProfileId, isLocked, reason } = await request.json()
    
    if (!userProfileId || typeof isLocked !== 'boolean') {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    
    // Update lock status
    const { error: updateError } = await supabase
      .from('user_profile')
      .update({
        is_locked: isLocked,
        locked_reason: isLocked ? (reason || 'Locked by admin') : null,
        locked_until: null
      })
      .eq('id', userProfileId)
    
    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating lock status:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
