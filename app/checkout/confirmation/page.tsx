'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, Loader2 } from 'lucide-react'

export default function ConfirmationPage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const verifySubscription = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
          router.push('/login')
          return
        }

        // Verify user has an active subscription
        // This is just a placeholder - in production, you'd check subscription status
        console.log('✓ User confirmed:', user.email)
        
        setLoading(false)
      } catch (error) {
        console.error('Error verifying subscription:', error)
        router.push('/pricing')
      }
    }

    verifySubscription()
  }, [router, supabase])

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <Loader2 className='h-8 w-8 animate-spin text-purple-500' />
      </div>
    )
  }

  return (
    <div className='relative min-h-screen flex items-center justify-center px-4 overflow-hidden'>
      {/* Background */}
      <div className='absolute inset-0 bg-gradient-to-br from-[#0A0118] via-[#1a0b2e] to-[#0A0118]' />
      <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent' />

      <Card className='relative z-10 w-full max-w-xl bg-black/40 backdrop-blur-xl border-purple-500/20 shadow-2xl'>
        <div className='p-12 space-y-8 text-center'>
          {/* Success Icon */}
          <div className='flex justify-center'>
            <div className='p-4 rounded-full bg-green-500/10 border-2 border-green-500/30'>
              <CheckCircle className='h-16 w-16 text-green-400' />
            </div>
          </div>

          {/* Header */}
          <div className='space-y-4'>
            <h1 className='text-3xl font-["Playfair_Display"] font-bold text-[#FAFAFA]'>
              You're in.
            </h1>
            
            <p className='text-lg text-gray-300 leading-relaxed max-w-md mx-auto'>
              Nothing to memorize.<br />
              Just notice what resonates.
            </p>
          </div>

          {/* CTA */}
          <Button
            onClick={() => router.push('/dashboard')}
            className='w-full h-14 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold text-lg'
          >
            Continue
          </Button>
        </div>
      </Card>
    </div>
  )
}
