'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, Mail, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getDashboardRoute } from '@/lib/supabase/queries'

export default function SignupPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [confirmEmail, setConfirmEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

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
          const dashboardRoute = await getDashboardRoute(supabase)
          router.push(dashboardRoute)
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
                      setFullName('')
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

                <div className='space-y-2'>
                  <Label htmlFor='fullName' className='text-foreground'>Full Name</Label>
                  <Input
                    id='fullName'
                    name='fullName'
                    type='text'
                    autoComplete='name'
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder='John Doe'
                    className='bg-card/30'
                  />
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
