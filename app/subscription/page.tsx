'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Crown, Calendar, CreditCard, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function SubscriptionPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    loadUser()
  }, [])

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-[#9F7AEA] mx-auto'></div>
          <p className='mt-4 text-muted-foreground'>Loading subscription...</p>
        </div>
      </div>
    )
  }

  // Mock subscription data - in production, fetch from database
  const subscription = {
    plan: 'Free',
    status: 'active',
    nextBilling: null,
    calculationsUsed: 5,
    calculationsLimit: 10,
  }

  return (
    <div className='min-h-screen py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-4xl mx-auto'>
        <div className='mb-8'>
          <h1 className='text-4xl font-bold mb-2 bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>Subscription Management</h1>
          <p className='text-muted-foreground'>
            Manage your plan and billing information
          </p>
        </div>

        <div className='grid gap-6 mb-8'>
          <Card className='bg-card/40 backdrop-blur-md border-[#FCD34D]/30'>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <Crown className='h-8 w-8 text-[#FCD34D]' />
                  <div>
                    <CardTitle className='flex items-center gap-2'>
                      {subscription.plan} Plan
                      <Badge>{subscription.status}</Badge>
                    </CardTitle>
                    <CardDescription>
                      {user?.email}
                    </CardDescription>
                  </div>
                </div>
                {subscription.plan === 'Free' && (
                  <Button asChild>
                    <Link href='/pricing'>Upgrade Plan</Link>
                  </Button>
                )}
              </div>
            </CardHeader>
          </Card>

          <Card className='bg-card/40 backdrop-blur-md border-border'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-foreground'>
                <Calendar className='h-5 w-5 text-[#22d3ee]' />
                Usage Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                <div>
                  <div className='flex items-center justify-between mb-2'>
                    <span className='text-sm font-medium text-foreground'>BaZi Calculations</span>
                    <span className='text-sm text-muted-foreground'>
                      {subscription.calculationsUsed} / {subscription.calculationsLimit}
                    </span>
                  </div>
                  <div className='w-full bg-card/60 rounded-full h-2'>
                    <div
                      className='bg-[#9F7AEA] h-2 rounded-full'
                      style={{
                        width: `${(subscription.calculationsUsed / subscription.calculationsLimit) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <p className='text-sm text-muted-foreground'>
                  You have {subscription.calculationsLimit - subscription.calculationsUsed} calculations remaining this month.
                </p>
              </div>
            </CardContent>
          </Card>

          {subscription.nextBilling && (
            <Card className='bg-card/40 backdrop-blur-md border-border'>
              <CardHeader>
                <CardTitle className='flex items-center gap-2 text-foreground'>
                  <CreditCard className='h-5 w-5 text-[#22d3ee]' />
                  Billing Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-3'>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm text-muted-foreground'>Next billing date</span>
                    <span className='font-medium text-foreground'>{subscription.nextBilling}</span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm text-muted-foreground'>Payment method</span>
                    <span className='font-medium text-foreground'> 4242</span>
                  </div>
                  <Button variant='outline' className='w-full mt-4'>
                    Update Payment Method
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {subscription.plan === 'Free' && (
          <Card className='bg-card/40 backdrop-blur-md border-[#FCD34D]/30'>
            <CardHeader>
              <CardTitle className='text-xl text-foreground'>Unlock Premium Features</CardTitle>
              <CardDescription className='text-muted-foreground'>
                Upgrade to access unlimited calculations, advanced insights, and priority support
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className='space-y-2 mb-6'>
                <li className='flex items-center gap-2'>
                  <ArrowRight className='h-4 w-4 text-[#FCD34D]' />
                  <span className='text-sm text-foreground/80'>Unlimited BaZi calculations</span>
                </li>
                <li className='flex items-center gap-2'>
                  <ArrowRight className='h-4 w-4 text-[#FCD34D]' />
                  <span className='text-sm text-foreground/80'>Advanced health recommendations</span>
                </li>
                <li className='flex items-center gap-2'>
                  <ArrowRight className='h-4 w-4 text-[#FCD34D]' />
                  <span className='text-sm text-foreground/80'>Priority customer support</span>
                </li>
                <li className='flex items-center gap-2'>
                  <ArrowRight className='h-4 w-4 text-[#FCD34D]' />
                  <span className='text-sm text-foreground/80'>Exclusive marketplace discounts</span>
                </li>
              </ul>
              <Button asChild className='w-full bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90' size='lg'>
                <Link href='/pricing'>View All Plans</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {subscription.plan !== 'Free' && (
          <Card>
            <CardHeader>
              <CardTitle className='text-red-600'>Cancel Subscription</CardTitle>
              <CardDescription>
                You will continue to have access until the end of your billing period
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='outline' className='text-red-600 border-red-600'>
                Cancel Subscription
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
