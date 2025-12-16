'use client'

import { useState } from 'react'
import Link from 'next/link'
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
  const router = useRouter()
  const supabase = createClient()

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

  return (
    <div className='relative min-h-screen flex flex-col justify-center py-8 px-6 overflow-hidden'>
      <div className='sm:mx-auto sm:w-full sm:max-w-md relative z-10'>
        <div className='flex justify-center items-center gap-2 mb-8'>
          <Sparkles className='h-8 w-8 text-[#22d3ee]' />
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
                  <span className='bg-card px-2 text-gray-400'>Or</span>
                </div>
              </div>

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
