'use client'

import { useState, useEffect, Suspense, useMemo } from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

function ResetPasswordForm() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [needsToken, setNeedsToken] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    // Check for token in URL (from email link)
    const tokenFromUrl = searchParams.get('token') || searchParams.get('access_token')
    
    if (tokenFromUrl) {
      // User clicked email link with token
      setToken(tokenFromUrl)
      setNeedsToken(false)
      
      // Verify session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!session) {
          setNeedsToken(true)
          setError('Session expired. Please enter your email and the code from the email.')
        }
      })
    } else {
      // No token in URL, need manual entry
      setNeedsToken(true)
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!session) {
          setError('Please enter your email and the code from the password reset email.')
        }
      })
    }
  }, [supabase, searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Validate passwords
    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      // If we need to verify with token and email (OTP flow)
      if (needsToken && token && email) {
        // Verify OTP and update password
        const { error: verifyError } = await supabase.auth.verifyOtp({
          email: email,
          token: token,
          type: 'recovery',
        })

        if (verifyError) {
          console.error('Token verification error:', verifyError)
          setError(verifyError.message)
          setLoading(false)
          return
        }
      }

      // Update password
      const { error } = await supabase.auth.updateUser({
        password: password,
      })

      if (error) {
        console.error('Password update error:', error)
        setError(error.message)
        setLoading(false)
      } else {
        setSuccess('Password updated successfully! Redirecting to login...')
        setTimeout(() => {
          router.push('/login')
        }, 2000)
      }
    } catch (err: any) {
      console.error('Password update exception:', err)
      setError('An unexpected error occurred. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className='relative min-h-screen flex flex-col justify-center py-8 px-6 overflow-hidden'>
      <div className='sm:mx-auto sm:w-full sm:max-w-md relative z-10'>
        <div className='flex justify-center items-center gap-3 mb-8'>
          <Image src='/LOGO.png' alt='Numinax' width={48} height={48} className='object-contain' />
          <h1 className='text-3xl font-bold font-["Playfair_Display"] bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
            Numinax
          </h1>
        </div>

        <Card className='bg-card/40 backdrop-blur-md border-border'>
          <CardHeader className='space-y-1'>
            <CardTitle className='text-2xl text-center text-foreground'>Set new password</CardTitle>
            <CardDescription className='text-center text-muted-foreground'>
              Enter your new password below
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

              {needsToken && (
                <>
                  <div className='space-y-2'>
                    <Label htmlFor='email'>Email Address</Label>
                    <Input
                      id='email'
                      name='email'
                      type='email'
                      autoComplete='email'
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder='your@email.com'
                      disabled={loading}
                    />
                    <p className='text-xs text-muted-foreground'>
                      Enter the email address you requested the reset for
                    </p>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='token'>Reset Code</Label>
                    <Input
                      id='token'
                      name='token'
                      type='text'
                      required
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      placeholder='Enter the code from your email'
                      disabled={loading}
                    />
                    <p className='text-xs text-muted-foreground'>
                      Enter the 6-digit code from the password reset email
                    </p>
                  </div>
                </>
              )}

              <div className='space-y-2'>
                <Label htmlFor='password'>New Password</Label>
                <Input
                  id='password'
                  name='password'
                  type='password'
                  autoComplete='new-password'
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder='Enter new password'
                  disabled={loading}
                  minLength={6}
                />
                <p className='text-xs text-muted-foreground'>
                  Must be at least 6 characters long
                </p>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='confirmPassword'>Confirm New Password</Label>
                <Input
                  id='confirmPassword'
                  name='confirmPassword'
                  type='password'
                  autoComplete='new-password'
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder='Confirm new password'
                  disabled={loading}
                  minLength={6}
                />
              </div>

              <Button type='submit' className='w-full' disabled={loading}>
                {loading ? 'Updating password...' : 'Update password'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className='min-h-screen flex items-center justify-center'>Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  )
}
