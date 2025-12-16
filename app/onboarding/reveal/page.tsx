'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2 } from 'lucide-react'

export default function RevealPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [ecmResult, setEcmResult] = useState<any>(null)

  useEffect(() => {
    const fetchGenotype = async () => {
      try {
        console.log('=== REVEAL PAGE: Fetching ECM Result ===')
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
          console.log('❌ No user found')
          router.push('/login')
          return
        }
        console.log('✓ User:', user.email)

        // Fetch client record and latest chart for this user
        const { data: client, error: clientError } = await supabase
          .from('clients')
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
          .eq('profile_id', user.id)
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(1)
          .single()

        if (clientError) {
          console.error('❌ Database error:', clientError)
          throw clientError
        }

        console.log('✓ Client data retrieved:', client)
        
        // Get ECM result from latest chart
        const latestChart = client.constitutional_charts?.[0]
        const ecmData = latestChart?.chart_data?.ecm || {
          type: client.ecm_type,
          nuances: client.ecm_nuances,
        }
        
        console.log('✓ ECM Result from database:', ecmData)
        console.log('✓ ECM Type:', ecmData.type)
        
        setEcmResult(ecmData)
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

  const selectedType = ecmResult?.type || 'Unknown'
  const summary = `Your constitutional analysis shows ${ecmResult?.type || 'an Unknown'} constitution with ${ecmResult?.baseElement || 'balanced'} elemental dominance.`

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
              Your Fixed Constitutional Genotype
            </h1>

            {/* Large Badge */}
            <div className='inline-block'>
              <Badge className='px-6 py-3 text-lg font-semibold border-2 border-[#FCD34D] bg-gradient-to-r from-purple-900/50 to-cyan-900/50 text-[#FCD34D]'>
                {selectedType.toUpperCase()}
              </Badge>
            </div>
          </div>

          {/* Disclaimer */}
          <div className='bg-cyan-950/20 border border-cyan-500/30 rounded-lg p-4'>
            <p className='text-cyan-300 font-semibold text-center text-sm'>
              This is not astrology.
            </p>
          </div>

          {/* Clinical Explanation */}
          <div className='bg-purple-950/30 border border-purple-500/20 rounded-lg p-6 space-y-4'>
            <p className='text-gray-300 leading-relaxed text-center'>
              This is the original blueprint of your physiology — the same patterns that Tibetan, Ayurvedic, and Korean Eight-Constitution physicians spent decades learning to feel in the pulse.
            </p>
            <p className='text-gray-400 text-sm text-center italic'>
              We simply bypass the 20-year apprenticeship.
            </p>
          </div>

          {/* Clinical Summary */}
          <div className='bg-gradient-to-br from-purple-900/30 to-cyan-900/30 border border-purple-500/20 rounded-lg p-6'>
            <p className='text-gray-200 leading-relaxed text-center'>
              {summary}
            </p>
          </div>

          {/* Enter Dashboard Button */}
          <Button
            onClick={() => router.push('/dashboard')}
            className='w-full h-14 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold text-lg'
          >
            Enter My Dashboard
          </Button>

          {/* Info */}
          <p className='text-center text-sm text-gray-500'>
            Your personalized health protocol is ready
          </p>
        </div>
      </Card>
    </div>
  )
}
