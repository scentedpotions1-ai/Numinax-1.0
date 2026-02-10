import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'
import { OnboardingPrompt } from '@/components/OnboardingPrompt'
import { getDashboardRoute } from '@/lib/supabase/queries'
import { DASHBOARD_SECTIONS } from '@/lib/dashboardSections'
import { SectionGrid } from '@/components/SectionGrid'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  // Smart routing - redirect to appropriate dashboard
  const dashboardRoute = await getDashboardRoute(supabase)
  
  // If route is different from /dashboard, redirect
  if (dashboardRoute !== '/dashboard' && dashboardRoute !== '/app') {
    redirect(dashboardRoute)
  }

  // Fetch user profile (new schema)
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Check if user has completed onboarding by looking for their subject record with ECM type
  const { data: clientData } = await supabase
    .from('subjects')
    .select(`
      id,
      ecm_type,
      constitutional_charts (
        id,
        genotype_id
      )
    `)
    .eq('owner_profile_id', user.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const genotype = clientData?.ecm_type || 'Not yet calculated'

  const [{ data: subscription }, { data: purchases }] = await Promise.all([
    supabase
      .from('subscriptions')
      .select('id')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .limit(1),
    supabase
      .from('purchases')
      .select('id')
      .or(`user_id.eq.${user.id},profile_id.eq.${user.id}`)
      .limit(1),
  ])

  const hasPremiumAccess = (subscription?.length || 0) > 0 || (purchases?.length || 0) > 0
  const lockedIds = hasPremiumAccess
    ? []
    : DASHBOARD_SECTIONS.filter((section) => section.id !== 'genotype').map((section) => section.id)

  return (
    <div className='relative min-h-screen py-8 px-4 md:px-6 overflow-hidden'>
      {/* Main Content */}
      <div className='max-w-7xl mx-auto relative z-10'>
        <div className='mb-8'>
          <h1 className='text-3xl md:text-4xl font-["Playfair_Display"] font-bold text-[#FAFAFA] mb-2'>
            Welcome back, {profile?.full_name || 'there'}
          </h1>
          <p className='text-lg text-gray-400'>
            Your Constitutional Medicine Dashboard
          </p>
          <p className='text-sm text-gray-500 mt-1 italic'>
            Every protocol calibrated to your fixed genotype
          </p>
        </div>

        {/* Onboarding Prompt or Current Genotype */}
        {genotype === 'Not yet calculated' ? (
          <OnboardingPrompt />
        ) : (
          <>
            {/* First-time paid user welcome - can be controlled by a profile flag */}
            {profile?.full_name && (
              <Card className='mb-6 bg-gradient-to-r from-purple-900/40 to-cyan-900/40 border-purple-500/30'>
                <CardHeader>
                  <CardTitle className='text-xl text-[#FAFAFA]'>
                    Your blueprint is now fully available.
                  </CardTitle>
                  <CardDescription className='text-gray-300 text-base leading-relaxed'>
                    You don't need to apply everything at once.<br />
                    This system works best when you return to it slowly.
                  </CardDescription>
                </CardHeader>
              </Card>
            )}

            <div className='mb-6 flex items-center justify-between bg-gradient-to-r from-purple-900/30 to-cyan-900/30 border border-purple-500/20 rounded-lg p-4'>
              <div className='flex items-center space-x-4'>
                <Badge className='px-4 py-2 border-2 border-[#FCD34D] bg-gradient-to-r from-purple-900/50 to-cyan-900/50 text-[#FCD34D] text-base font-medium'>
                  {genotype.toUpperCase()}
                </Badge>
                <div>
                  <p className='text-sm text-gray-400'>Your Constitutional Genotype</p>
                  <p className='text-xs text-gray-500'>Calculated from your birth data</p>
                </div>
              </div>
              <Button asChild variant='outline' size='sm' className='border-purple-500/30 hover:border-purple-500/50'>
                <Link href='/onboarding/birth-data'>
                  Recalculate
                </Link>
              </Button>
            </div>
          </>
        )}

        {/* 14 Dashboard Cards */}
        <SectionGrid lockedIds={lockedIds} />
      </div>
    </div>
  )
}
