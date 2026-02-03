'use client'

import { useEffect, useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Sparkles, User, Calendar, TrendingUp } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getCurrentProfile } from '@/lib/supabase/queries'

export default function AppPage() {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()

  useEffect(() => {
    const loadProfile = async () => {
      const data = await getCurrentProfile(supabase)
      if (!data) {
        router.push('/login')
        return
      }
      setProfile(data)
      setLoading(false)
    }

    loadProfile()
  }, [supabase, router])

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-6xl mx-auto'>
        {/* Header */}
        <div className='mb-8'>
          <h1 className='text-4xl font-bold mb-2 bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
            Welcome back, {profile?.full_name || 'Friend'}!
          </h1>
          <p className='text-gray-600'>
            Your personal constitution dashboard
          </p>
        </div>

        {/* Quick Actions */}
        <div className='grid md:grid-cols-3 gap-6 mb-8'>
          <Card className='border-purple-200 hover:shadow-lg transition-shadow'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-purple-600'>
                <Sparkles className='h-5 w-5' />
                Calculate BaZi
              </CardTitle>
              <CardDescription>
                Discover your Four Pillars constitution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className='w-full'>
                <Link href='/calculator'>
                  Start Calculation
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='border-cyan-200 hover:shadow-lg transition-shadow'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-cyan-600'>
                <User className='h-5 w-5' />
                My Profile
              </CardTitle>
              <CardDescription>
                View and update your personal information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant='outline' className='w-full'>
                <Link href='/profile'>
                  View Profile
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='border-yellow-200 hover:shadow-lg transition-shadow'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-yellow-600'>
                <TrendingUp className='h-5 w-5' />
                Upgrade
              </CardTitle>
              <CardDescription>
                Get unlimited calculations and more
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant='outline' className='w-full'>
                <Link href='/pricing'>
                  View Plans
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity or Saved Charts */}
        <Card>
          <CardHeader>
            <CardTitle>My Constitution Reports</CardTitle>
            <CardDescription>
              Your saved BaZi calculations and health insights
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='text-center py-12'>
              <Calendar className='h-16 w-16 mx-auto mb-4 text-gray-400' />
              <p className='text-lg text-gray-600 mb-2'>
                No reports yet
              </p>
              <p className='text-sm text-gray-500 mb-6'>
                Calculate your BaZi chart to get personalized health insights
              </p>
              <Button asChild>
                <Link href='/calculator'>
                  <Sparkles className='h-4 w-4 mr-2' />
                  Calculate Now
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
