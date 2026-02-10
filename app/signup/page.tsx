'use client'

import { Suspense, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, Mail, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getDashboardRoute } from '@/lib/supabase/queries'

function SignupPageInner() {
  const [firstName, setFirstName] = useState('')
  const [middleName, setMiddleName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [confirmEmail, setConfirmEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = useMemo(() => createClient(), [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const fullName = [firstName, middleName, lastName].filter(Boolean).join(' ').trim()

    // Validate email confirmation
    if (email !== confirmEmail) {
      setError('Email addresses do not match. Please check and try again.')
      return
    }

    // Validate password
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
          emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || globalThis.location.origin}/auth/callback`,
        },
      })

      if (error) {
        setError(error.message)
        setLoading(false)
      } else if (data.user) {
        // Check if email confirmation is required
        if (data.user.identities?.length === 0) {
          setError('An account with this email already exists.')
          setLoading(false)
        } else if (data.session) {
          // User is automatically signed in (email confirmation disabled)
          const redirectUrl = searchParams.get('redirect')
          if (redirectUrl) {
            router.push(redirectUrl)
          } else {
            const dashboardRoute = await getDashboardRoute(supabase)
            router.push(dashboardRoute)
          }
          router.refresh()
        } else {
          // Email confirmation required - show success message
          setEmailSent(true)
          setLoading(false)
        }
      }
    } catch (err) {
      console.error('Signup error:', err)
      setError('Failed to connect. Please check your internet connection and try again.')
      setLoading(false)
    }
  }

  const handleGoogleSignup = async () => {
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
        console.error('Google signup error:', error)
        setError(error.message)
        setGoogleLoading(false)
      }
      // If successful, user will be redirected to Google
    } catch (err: any) {
      console.error('Google signup exception:', err)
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
            <CardTitle className='text-2xl text-center text-foreground'>Create an account</CardTitle>
            <CardDescription className='text-center text-muted-foreground'>
              Enter your details to get started
            </CardDescription>
          </CardHeader>
          <CardContent>
            {emailSent ? (
              <div className='space-y-6 py-4'>
                <div className='flex justify-center'>
                  <div className='rounded-full bg-[#22d3ee]/20 p-4'>
                    <Mail className='h-12 w-12 text-[#22d3ee]' />
                  </div>
                </div>
                <div className='text-center space-y-2'>
                  <h3 className='text-xl font-semibold text-foreground'>Check your email</h3>
                  <p className='text-muted-foreground text-sm'>
                    We've sent a confirmation email to:
                  </p>
                  <p className='text-[#22d3ee] font-medium'>{email}</p>
                </div>
                <div className='bg-[#22d3ee]/10 border border-[#22d3ee]/30 rounded-lg p-4 space-y-3'>
                  <div className='flex items-start gap-3'>
                    <CheckCircle className='h-5 w-5 text-[#22d3ee] flex-shrink-0 mt-0.5' />
                    <div className='text-sm text-foreground/80'>
                      <p className='font-medium mb-1'>Next steps:</p>
                      <ol className='list-decimal list-inside space-y-1 text-muted-foreground'>
                        <li>Open the email from Numinax</li>
                        <li>Click the confirmation link</li>
                        <li>You'll be redirected to your dashboard</li>
                      </ol>
                    </div>
                  </div>
                </div>
                <div className='text-center text-sm text-muted-foreground'>
                  <p>Didn't receive the email? Check your spam folder or</p>
                  <button
                    onClick={() => {
                      setEmailSent(false)
                      setEmail('')
                      setConfirmEmail('')
                      setPassword('')
                      setFirstName('')
                      setMiddleName('')
                      setLastName('')
                    }}
                    className='text-[#22d3ee] hover:underline font-medium'
                  >
                    try again with a different email
                  </button>
                </div>
                <Button asChild className='w-full'>
                  <Link href='/login'>Go to login</Link>
                </Button>
              </div>
            ) : (
              <form className='space-y-4' onSubmit={handleSubmit}>
                {error && (
                  <div className='bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-md text-sm backdrop-blur-md'>
                    {error}
                  </div>
                )}

                <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='firstName' className='text-foreground'>First Name</Label>
                    <Input
                      id='firstName'
                      name='firstName'
                      type='text'
                      autoComplete='given-name'
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder='John'
                      className='bg-card/30'
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='middleName' className='text-foreground'>Middle Name</Label>
                    <Input
                      id='middleName'
                      name='middleName'
                      type='text'
                      autoComplete='additional-name'
                      value={middleName}
                      onChange={(e) => setMiddleName(e.target.value)}
                      placeholder='A.'
                      className='bg-card/30'
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='lastName' className='text-foreground'>Last Name</Label>
                    <Input
                      id='lastName'
                      name='lastName'
                      type='text'
                      autoComplete='family-name'
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder='Doe'
                      className='bg-card/30'
                    />
                  </div>
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='email' className='text-foreground'>Email address</Label>
                  <Input
                    id='email'
                    name='email'
                    type='email'
                    autoComplete='email'
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder='you@example.com'
                    className='bg-card/30'
                  />
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='confirmEmail' className='text-foreground'>Confirm Email address</Label>
                  <Input
                    id='confirmEmail'
                    name='confirmEmail'
                    type='email'
                    autoComplete='email'
                    required
                    value={confirmEmail}
                    onChange={(e) => setConfirmEmail(e.target.value)}
                    placeholder='you@example.com'
                    className={`bg-card/30 ${confirmEmail && email !== confirmEmail ? 'border-destructive' : ''}`}
                  />
                  {confirmEmail && email !== confirmEmail && (
                    <p className='text-xs text-destructive'>Email addresses do not match</p>
                  )}
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='password' className='text-foreground'>Password</Label>
                  <Input
                    id='password'
                    name='password'
                    type='password'
                    autoComplete='new-password'
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder='Minimum 6 characters'
                    className='bg-card/30'
                  />
                </div>

                <Button 
                  type='submit' 
                  className='w-full bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90' 
                  disabled={loading || (confirmEmail.length > 0 && email !== confirmEmail)}
                >
                  {loading ? 'Creating account...' : 'Sign up'}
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
                  onClick={handleGoogleSignup}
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
                  {googleLoading ? 'Connecting to Google...' : 'Sign up with Google'}
                </Button>

                <p className='text-center text-sm text-muted-foreground'>
                  Already have an account?{' '}
                  <Link href='/login' className='font-medium text-[#22d3ee] hover:underline'>
                    Sign in
                  </Link>
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function SignupPage() {
  // Next.js requires a Suspense boundary when using `useSearchParams()`.
  return (
    <Suspense fallback={<div className='min-h-screen bg-[var(--dashboard-bg)]' />}>
      <SignupPageInner />
    </Suspense>
  )
}
