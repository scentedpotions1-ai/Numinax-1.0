'use client'

/**
 * Birth Data Collection Page
 * 
 * NOTE: Birth data is NOT stored in the profiles table.
 * Instead, we:
 * 1. Store temporarily in sessionStorage during onboarding
 * 2. Save to the 'calculations' table when the BaZi computation runs
 * 
 * This approach avoids database schema issues with missing columns in profiles table
 * and keeps birth data properly associated with calculations.
 */

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'

export default function BirthDataPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    timeUnknown: false,
    location: '',
  })

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser()
        
        if (error || !user) {
          console.log('Not authenticated, redirecting to login')
          router.push('/login')
          return
        }
        
        console.log('User authenticated:', user.email)
      } catch (error) {
        console.error('Auth check error:', error)
        router.push('/login')
      } finally {
        setChecking(false)
      }
    }

    checkAuth()
  }, [router, supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.date || !formData.location) {
      alert('Please fill in all required fields')
      return
    }
    
    if (!formData.timeUnknown && !formData.time) {
      alert('Please enter a birth time or check "Time unknown"')
      return
    }
    
    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/login')
        return
      }

      // Store birth data in sessionStorage for the computing step
      // This will be saved to the calculations table during computation
      sessionStorage.setItem('onboarding_birth_data', JSON.stringify({
        date: formData.date,
        time: formData.timeUnknown ? 'unknown' : formData.time,
        timeUnknown: formData.timeUnknown,
        location: formData.location,
      }))

      console.log('Birth data saved to sessionStorage:', {
        date: formData.date,
        time: formData.timeUnknown ? 'unknown' : formData.time,
        location: formData.location,
      })

      // Navigate to computing screen
      router.push('/onboarding/computing')
    } catch (error) {
      console.error('Error saving birth data:', error)
      alert('Failed to process birth data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (checking) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0A0118] via-[#1a0b2e] to-[#0A0118]'>
        <Loader2 className='h-8 w-8 animate-spin text-purple-500' />
      </div>
    )
  }

  return (
    <div className='relative min-h-screen flex items-center justify-center px-4 overflow-hidden'>
      {/* Background */}
      <div className='absolute inset-0 bg-gradient-to-br from-[#0A0118] via-[#1a0b2e] to-[#0A0118]' />
      <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent' />

      <Card className='relative z-10 w-full max-w-lg bg-black/40 backdrop-blur-xl border-purple-500/20 shadow-2xl'>
        <div className='p-8 space-y-6'>
          {/* Header */}
          <div className='text-center space-y-2'>
            <h1 className='text-3xl font-["Playfair_Display"] font-bold text-[#FAFAFA]'>
              We only need this once
            </h1>
            <p className='text-gray-400 text-base md:text-lg leading-relaxed max-w-md mx-auto'>
              Your birth moment is the most accurate diagnostic tool in constitutional medicine — more precise than blood tests or questionnaires.
            </p>
            <p className='text-gray-300 text-sm md:text-base italic pt-2'>
              It reveals the elemental ratios you were born with and never change.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className='space-y-5'>
            <div className='space-y-2'>
              <Label htmlFor='date' className='text-gray-300'>
                Date of Birth
              </Label>
              <Input
                id='date'
                type='date'
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className='bg-black/30 border-purple-500/30 text-white focus:border-purple-500'
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='time' className='text-gray-300'>
                Time of Birth
              </Label>
              <Input
                id='time'
                type='time'
                disabled={formData.timeUnknown}
                required={!formData.timeUnknown}
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className='bg-black/30 border-purple-500/30 text-white focus:border-purple-500 disabled:opacity-50'
              />
              <div className='flex items-center space-x-2 mt-2'>
                <input
                  type='checkbox'
                  id='timeUnknown'
                  checked={formData.timeUnknown}
                  onChange={(e) =>
                    setFormData({ ...formData, timeUnknown: e.target.checked, time: '' })
                  }
                  className='rounded border-gray-600 bg-black/30'
                />
                <Label htmlFor='timeUnknown' className='text-sm text-gray-400 cursor-pointer'>
                  Time unknown
                </Label>
              </div>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='location' className='text-gray-300'>
                City, Country
              </Label>
              <Input
                id='location'
                type='text'
                required
                placeholder='e.g., Los Angeles, USA'
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className='bg-black/30 border-purple-500/30 text-white focus:border-purple-500 placeholder:text-gray-600'
              />
            </div>

            <Button
              type='submit'
              disabled={loading}
              className='w-full h-12 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-medium mt-6'
            >
              {loading ? (
                <>
                  <Loader2 className='mr-2 h-5 w-5 animate-spin' />
                  Processing...
                </>
              ) : (
                'Calculate My Genotype'
              )}
            </Button>
          </form>
        </div>
      </Card>
    </div>
  )
}
