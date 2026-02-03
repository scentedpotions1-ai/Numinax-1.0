'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2 } from 'lucide-react'

export default function RevealPage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [loading, setLoading] = useState(true)
  const [ecmResult, setEcmResult] = useState<any>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const fetchGenotype = async () => {
      try {

        const { data: { user } } = await supabase.auth.getUser()
        
        if (user) {
          // Authenticated user - fetch from database

          setIsAuthenticated(true)

          // Check user roles - admins and practitioners should skip pricing
          const { data: roles } = await supabase
            .from('profile_roles')
            .select('role')
            .eq('profile_id', user.id)

          const userRoles = roles?.map(r => r.role) || []
          const isAdmin = userRoles.includes('super_admin') || userRoles.includes('admin')
          const isPractitioner = userRoles.includes('practitioner')


          const { data: client, error: clientError } = await supabase
            .from('subjects')
            .select(`
              id,
              ecm_type,
              ecm_nuances,
              constitutional_charts (
                id,
                genotype_id,
                chart_data,
                created_at
              )
            `)
            .eq('owner_profile_id', user.id)
            .eq('is_active', true)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

          if (clientError) {
            console.error('❌ Database error:', clientError)
            throw clientError
          }


          const latestChart = client.constitutional_charts?.[0]
          const ecmData = latestChart?.chart_data?.ecm || {
            type: client.ecm_type,
            nuances: client.ecm_nuances,
          }
          

          setEcmResult(ecmData)

          // Auto-redirect admins and practitioners to subject dashboard
          if (isAdmin || isPractitioner) {

            setTimeout(() => {
              router.push('/subject')
            }, 2000) // Show constitution briefly then redirect
            return
          }

          // Check if subject has license from practitioner/admin
          const { data: hasLicense } = await supabase
            .from('subject_access')
            .select('id')
            .eq('subject_id', client.id)
            .eq('is_active', true)
            .in('relationship_type', ['practitioner', 'clinic_admin'])
            .limit(1)

          if (hasLicense && hasLicense.length > 0) {

            setTimeout(() => {
              router.push('/subject')
            }, 2000)
            return
          }

          // Check if subject has active subscription
          const { data: subscription } = await supabase
            .from('subscriptions')
            .select('id, status')
            .eq('profile_id', user.id)
            .eq('status', 'active')
            .limit(1)

          if (subscription && subscription.length > 0) {

            setTimeout(() => {
              router.push('/subject')
            }, 2000)
            return
          }


          setEcmResult(ecmData)
        } else {
          // Free/anonymous user - fetch from sessionStorage

          setIsAuthenticated(false)
          
          const freeResultStr = sessionStorage.getItem('free_ecm_result')
          if (!freeResultStr) {

            router.push('/onboarding/birth-data')
            return
          }

          const freeResult = JSON.parse(freeResultStr)

          setEcmResult({ type: freeResult.ecmType, dominantElement: freeResult.dominantElement })
        }
      } catch (error) {
        console.error('❌ Error fetching genotype:', error)
        router.push('/onboarding/birth-data')
      } finally {
        setLoading(false)
      }
    }

    fetchGenotype()
  }, [router, supabase])

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <Loader2 className='h-8 w-8 animate-spin text-purple-500' />
      </div>
    )
  }

  const constitutionType = ecmResult?.type || 'Unknown'
  const dominantElement = ecmResult?.dominantElement || 'balanced'

  return (
    <div className='relative min-h-screen flex items-center justify-center px-4 overflow-hidden'>
      {/* Background */}
      <div className='absolute inset-0 bg-gradient-to-br from-[#0A0118] via-[#1a0b2e] to-[#0A0118]' />
      <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent' />

      <Card className='relative z-10 w-full max-w-2xl bg-black/40 backdrop-blur-xl border-purple-500/20 shadow-2xl'>
        <div className='p-10 space-y-8'>
          {/* Header */}
          <div className='text-center space-y-4'>
            <h1 className='text-2xl font-["Playfair_Display"] font-bold text-[#FAFAFA]'>
              Your Constitution
            </h1>

            {/* Constitution Badge */}
            <div className='inline-block'>
              <Badge className='px-6 py-3 text-xl font-semibold border-2 border-[#FCD34D] bg-gradient-to-r from-purple-900/50 to-cyan-900/50 text-[#FCD34D]'>
                {constitutionType.toUpperCase()}
              </Badge>
            </div>

            <p className='text-gray-300 leading-relaxed max-w-xl mx-auto'>
              A {dominantElement}-centered constitutional pattern that influences how your body processes food, stress, and energy.
            </p>
          </div>

          {/* Subtype Section */}
          <div className='bg-purple-950/30 border border-purple-500/20 rounded-lg p-6'>
            <h2 className='text-lg font-semibold text-[#FCD34D] mb-2'>Your Subtype</h2>
            <p className='text-gray-200 text-base'>{constitutionType}</p>
            <p className='text-gray-400 text-sm mt-2 italic'>
              This adds nuance—not labels.
            </p>
          </div>

          {/* Reflective Insight */}
          <div className='bg-gradient-to-br from-purple-900/20 to-cyan-900/20 border border-purple-500/20 rounded-lg p-6'>
            <p className='text-gray-200 leading-relaxed'>
              People with this configuration often notice patterns around energy, digestion, or stress that don't match general advice.
            </p>
            <p className='text-gray-200 leading-relaxed mt-3'>
              These tendencies aren't flaws—they're signals.
            </p>
          </div>

          {/* CTAs */}
          <div className='space-y-4'>
            {!isAuthenticated && (
              <>
                <Button
                  onClick={() => router.push('/pricing')}
                  className='w-full h-14 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold text-lg'
                >
                  Unlock Deeper Insight
                </Button>

                <Button
                  onClick={() => {
                    // Store that user has seen free results
                    sessionStorage.setItem('has_viewed_free_results', 'true')
                    router.push('/signup')
                  }}
                  variant='outline'
                  className='w-full h-14 border-2 border-purple-500/30 hover:bg-purple-500/10 text-gray-200 font-medium text-lg'
                >
                  Continue for Now
                </Button>

                <p className='text-center text-sm text-gray-500 pt-2'>
                  No pressure. Many people sit with this first.
                </p>
              </>
            )}

            {isAuthenticated && (
              <>
                <Button
                  onClick={() => router.push('/subject')}
                  className='w-full h-14 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold text-lg'
                >
                  Go to Your Dashboard
                </Button>

                <Button
                  onClick={() => router.push('/pricing')}
                  variant='outline'
                  className='w-full h-14 border-2 border-purple-500/30 hover:bg-purple-500/10 text-gray-200 font-medium text-lg'
                >
                  Unlock Full Blueprint
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
