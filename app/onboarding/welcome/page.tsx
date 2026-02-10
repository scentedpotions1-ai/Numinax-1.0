'use client'

import { useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Mail, Loader2 } from 'lucide-react'
import Link from 'next/link'

export default function WelcomePage() {
  const supabase = useMemo(() => createClient(), [])
  const [loading, setLoading] = useState<string | null>(null)

  const handleOAuthSignIn = async (provider: 'google' | 'apple') => {
    try {
      setLoading(provider)
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${globalThis.location.origin}/onboarding/birth-data`,
        },
      })
      if (error) throw error
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to sign in. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className='relative min-h-screen flex items-center justify-center px-4 overflow-hidden bg-[var(--dashboard-bg)]'>
      {/* Themed background */}
      <div className='absolute inset-0 bg-gradient-to-br from-[var(--dashboard-bg)] via-[var(--dashboard-bg-secondary)] to-[var(--dashboard-bg)]' />
      <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[var(--dashboard-accent)]/15 via-transparent to-transparent' />
      
      {/* Animated particles */}
      <div className='absolute inset-0 opacity-30'>
        {Array.from({ length: 50 }, (_, i) => (
          <div
            key={`particle-${i}`}
            className='absolute rounded-full bg-cyan-400/30'
            style={{
              width: Math.random() * 3 + 1 + 'px',
              height: Math.random() * 3 + 1 + 'px',
              top: Math.random() * 100 + '%',
              left: Math.random() * 100 + '%',
              animation: `float ${Math.random() * 10 + 10}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      <Card className='relative z-10 w-full max-w-md bg-[var(--dashboard-card)]/70 backdrop-blur-xl border-[var(--dashboard-card-border)] shadow-2xl'>
        <div className='p-8 space-y-8'>
          {/* Header */}
          <div className='text-center space-y-3'>
            <h1 className='text-3xl md:text-4xl font-["Playfair_Display"] font-bold bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
              Give us the exact time and place of your birth
            </h1>
            <p className='text-[var(--dashboard-text-secondary)] text-lg md:text-xl'>
              We use that single data point — the same way a master physician once used pulse diagnosis — to calculate your lifelong constitutional genotype.
            </p>
          </div>

          {/* OAuth Buttons */}
          <div className='space-y-3'>
            <Button
              onClick={() => handleOAuthSignIn('google')}
              disabled={loading !== null}
              className='w-full h-12 bg-white hover:bg-gray-100 text-gray-900 font-medium relative'
            >
              {loading === 'google' ? (
                <Loader2 className='h-5 w-5 animate-spin' />
              ) : (
                <>
                  <svg className='w-5 h-5 mr-2' viewBox='0 0 24 24'>
                    <path
                      fill='currentColor'
                      d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
                    />
                    <path
                      fill='currentColor'
                      d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
                    />
                    <path
                      fill='currentColor'
                      d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
                    />
                    <path
                      fill='currentColor'
                      d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
                    />
                  </svg>
                  Continue with Google
                </>
              )}
            </Button>

            <Button
              onClick={() => handleOAuthSignIn('apple')}
              disabled={loading !== null}
              className='w-full h-12 bg-black hover:bg-gray-900 text-white font-medium border border-gray-700'
            >
              {loading === 'apple' ? (
                <Loader2 className='h-5 w-5 animate-spin' />
              ) : (
                <>
                  <svg className='w-5 h-5 mr-2' fill='currentColor' viewBox='0 0 24 24'>
                    <path d='M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z' />
                  </svg>
                  Continue with Apple
                </>
              )}
            </Button>

            <div className='relative'>
              <div className='absolute inset-0 flex items-center'>
                <div className='w-full border-t border-gray-600' />
              </div>
              <div className='relative flex justify-center text-sm'>
                <span className='px-2 bg-[var(--dashboard-card)]/70 text-[var(--dashboard-text-muted)]'>or</span>
              </div>
            </div>

            <Button
              asChild
              variant='outline'
              className='w-full h-12 border-[var(--dashboard-accent-purple)]/30 hover:border-[var(--dashboard-accent-purple)]/50 hover:bg-[var(--dashboard-accent-purple)]/10'
            >
              <Link href='/signup'>
                <Mail className='w-5 h-5 mr-2' />
                Continue with Email
              </Link>
            </Button>
          </div>

          {/* Footer */}
          <div className='text-center text-sm text-[var(--dashboard-text-muted)]'>
            Already have an account?{' '}
            <Link href='/login' className='text-[var(--dashboard-accent)] hover:opacity-90 font-medium'>
              Sign in
            </Link>
          </div>
        </div>
      </Card>

      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(0);
          }
          33% {
            transform: translateY(-20px) translateX(10px);
          }
          66% {
            transform: translateY(-10px) translateX(-10px);
          }
        }
      `}</style>
    </div>
  )
}
