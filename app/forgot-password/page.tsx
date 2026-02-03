'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = useMemo(() => createClient(), [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${globalThis.location.origin}/reset-password`,
      })

      if (error) {
        console.error('Password reset error:', error)
        setError(error.message)
        setLoading(false)
      } else {
        setSuccess('Check your email for a password reset link!')
        setLoading(false)
        setEmail('')
      }
    } catch (err: any) {
      console.error('Password reset exception:', err)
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
            <CardTitle className='text-2xl text-center text-foreground'>Reset your password</CardTitle>
            <CardDescription className='text-center text-muted-foreground'>
              Enter your email address and we'll send you a link to reset your password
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
                  disabled={loading}
                />
              </div>

              <Button type='submit' className='w-full' disabled={loading}>
                {loading ? 'Sending reset link...' : 'Send reset link'}
              </Button>

              <div className='flex items-center justify-center'>
                <Link
                  href='/login'
                  className='flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors'
                >
                  <ArrowLeft className='h-4 w-4' />
                  Back to login
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
