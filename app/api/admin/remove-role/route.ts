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
    
    const { userId, roleName } = await request.json()
    
    if (!userId || !roleName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    
    // Get role ID
    const { data: role, error: roleError } = await supabase
      .from('roles')
      .select('id')
      .eq('name', roleName)
      .single()
    
    if (roleError || !role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 })
    }
    
    // Remove role
    const { error: removeError } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId)
      .eq('role_id', role.id)
    
    if (removeError) {
      return NextResponse.json({ error: removeError.message }, { status: 500 })
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error removing role:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
