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
    
    const { userProfileId, tier } = await request.json()
    
    if (!userProfileId || !tier) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    
    // Validate tier
    const validTiers = ['free', 'pro', 'expert', 'lifetime']
    if (!validTiers.includes(tier)) {
      return NextResponse.json({ error: 'Invalid tier' }, { status: 400 })
    }
    
    // Set calculation limits based on tier
    const limits = {
      free: 3,
      pro: 100,
      expert: 500,
      lifetime: 999999
    }
    
    // Update subscription
    const { error: updateError } = await supabase
      .from('user_profile')
      .update({
        subscription_tier: tier,
        calculations_limit: limits[tier as keyof typeof limits]
      })
      .eq('id', userProfileId)
    
    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating subscription:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
