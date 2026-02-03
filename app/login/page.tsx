'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, Mail } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getDashboardRoute } from '@/lib/supabase/queries'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [useMagicLink, setUseMagicLink] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      // Get appropriate dashboard route based on user role
      const dashboardRoute = await getDashboardRoute(supabase)
      router.push(dashboardRoute)
      router.refresh()
    }
  }

  const handleMagicLinkLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${globalThis.location.origin}/auth/callback`,
        },
      })

      if (error) {
        console.error('Magic link error:', error)
        // Provide more helpful error message for common issues
        if (error.message.includes('Invalid API key') || error.message.includes('API key')) {
          setError('Email authentication is not properly configured. Please contact support.')
        } else {
          setError(error.message)
        }
        setLoading(false)
      } else {
        setSuccess('Check your email for the magic link!')
        setLoading(false)
      }
    } catch (err: any) {
      console.error('Magic link exception:', err)
      setError('An unexpected error occurred. Please try again.')
      setLoading(false)
    }
  }

  const handleSubmit = useMagicLink ? handleMagicLinkLogin : handlePasswordLogin

  const handleGoogleLogin = async () => {
    setError('')
    setGoogleLoading(true)

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${globalThis.location.origin}/auth/callback`,
        },
      })

      if (error) {
        console.error('Google login error:', error)
        setError(error.message)
        setGoogleLoading(false)
      }
      // If successful, user will be redirected to Google
    } catch (err: any) {
      console.error('Google login exception:', err)
      setError('An unexpected error occurred. Please try again.')
      setGoogleLoading(false)
    }
  }

  return (
    <div className='relative min-h-screen flex flex-col justify-center py-8 px-6 overflow-hidden'>
      <div className='sm:mx-auto sm:w-full sm:max-w-md relative z-10'>
        <div className='flex justify-center items-center gap-3 mb-8'>
          <Image src='/LOGO.png' alt='Numinax' width={48} height={48} className='object-contain' />
          <h1 className='text-3xl font-bold font-[\"Playfair_Display\"] bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
            Numinax
          </h1>
        </div>

        <Card className='bg-card/40 backdrop-blur-md border-border'>
          <CardHeader className='space-y-1'>
            <CardTitle className='text-2xl text-center text-foreground'>Welcome back</CardTitle>
            <CardDescription className='text-center text-muted-foreground'>
              {useMagicLink ? 'Sign in with a magic link' : 'Sign in to your account to continue'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className='space-y-4' onSubmit={handleSubmit}>
              {error && (
                <div className='bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-md text-sm backdrop-blur-md'>
                  {error}
                </div>
              )}

              {success && (
                <div className='bg-green-500/10 border border-green-500/30 text-green-600 px-4 py-3 rounded-md text-sm backdrop-blur-md'>
                  {success}
                </div>
              )}

              <div className='space-y-2'>
                <Label htmlFor='email'>Email address</Label>
                <Input
                  id='email'
                  name='email'
                  type='email'
                  autoComplete='email'
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder='you@example.com'
                />
              </div>

              {!useMagicLink && (
                <div className='space-y-2'>
                  <div className='flex items-center justify-between'>
                    <Label htmlFor='password'>Password</Label>
                    <Link
                      href='/forgot-password'
                      className='text-xs text-purple-600 hover:text-purple-500 hover:underline'
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <Input
                    id='password'
                    name='password'
                    type='password'
                    autoComplete='current-password'
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              )}

              <Button type='submit' className='w-full' disabled={loading}>
                {(() => {
                  if (loading) {
                    return useMagicLink ? 'Sending magic link...' : 'Signing in...'
                  }
                  return useMagicLink ? 'Send magic link' : 'Sign in'
                })()}
              </Button>

              <div className='relative'>
                <div className='absolute inset-0 flex items-center'>
                  <span className='w-full border-t border-gray-600' />
                </div>
                <div className='relative flex justify-center text-xs uppercase'>
                  <span className='bg-card px-2 text-gray-400'>Or continue with</span>
                </div>
              </div>

              <Button
                type='button'
                variant='outline'
                className='w-full'
                onClick={handleGoogleLogin}
                disabled={googleLoading || loading}
              >
                <svg className='h-5 w-5 mr-2' viewBox='0 0 24 24'>
                  <path
                    fill='#4285F4'
                    d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
                  />
                  <path
                    fill='#34A853'
                    d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
                  />
                  <path
                    fill='#FBBC05'
                    d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
                  />
                  <path
                    fill='#EA4335'
                    d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
                  />
                </svg>
                {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
              </Button>

              <Button
                type='button'
                variant='outline'
                className='w-full'
                onClick={() => setUseMagicLink(!useMagicLink)}
              >
                <Mail className='h-4 w-4 mr-2' />
                {useMagicLink ? 'Use password instead' : 'Use magic link'}
              </Button>

              <p className='text-center text-sm text-gray-600'>
                Don't have an account?{' '}
                <Link href='/signup' className='font-medium text-purple-600 hover:underline'>
                  Sign up
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
