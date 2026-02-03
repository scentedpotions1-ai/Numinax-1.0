import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    
    // Verify admin privileges
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: roles } = await supabase
      .from('profile_roles')
      .select('role')
      .eq('profile_id', user.id)
    
    const isAdmin = roles?.some(r => r.role === 'super_admin' || r.role === 'admin')
    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 })
    }

    // Get request body
    const body = await request.json()
    const { email, password, full_name, role } = body

    if (!email || !password || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Create user with service role (admin API)
    const supabaseAdmin = createAdminClient()
    
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        full_name: full_name || email.split('@')[0]
      }
    })

    if (createError) {
      console.error('Error creating user:', createError)
      return NextResponse.json({ error: createError.message }, { status: 400 })
    }

    if (!newUser.user) {
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
    }

    // Create profile (using admin client to bypass RLS)
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: newUser.user.id,
        email: email,
        full_name: full_name || email.split('@')[0]
      })

    if (profileError) {
      console.error('Error creating profile:', profileError)
      // Profile might already exist from trigger, continue
    }

    // Assign role (using admin client to bypass RLS)
    const { error: roleError } = await supabaseAdmin
      .from('profile_roles')
      .insert({
        profile_id: newUser.user.id,
        role: role
      })

    if (roleError) {
      console.error('Error assigning role:', roleError)
      return NextResponse.json({ 
        error: `User created but failed to assign role: ${roleError.message}`,
        userId: newUser.user.id 
      }, { status: 500 })
    }

    // If practitioner, set default cap (using admin client)
    if (role === 'practitioner') {
      await supabaseAdmin
        .from('practitioner_limits')
        .insert({
          profile_id: newUser.user.id,
          active_client_cap: 15
        })
    }

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.user.id,
        email: newUser.user.email,
        full_name: full_name || email.split('@')[0],
        role: role
      }
    })

  } catch (error: any) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
