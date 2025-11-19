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
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Loading subscription...</p>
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
          <h1 className='text-4xl font-bold mb-2'>Subscription Management</h1>
          <p className='text-gray-600'>
            Manage your plan and billing information
          </p>
        </div>

        <div className='grid gap-6 mb-8'>
          <Card className='border-2'>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <Crown className='h-8 w-8 text-purple-600' />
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

          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Calendar className='h-5 w-5' />
                Usage Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                <div>
                  <div className='flex items-center justify-between mb-2'>
                    <span className='text-sm font-medium'>BaZi Calculations</span>
                    <span className='text-sm text-gray-600'>
                      {subscription.calculationsUsed} / {subscription.calculationsLimit}
                    </span>
                  </div>
                  <div className='w-full bg-gray-200 rounded-full h-2'>
                    <div
                      className='bg-purple-600 h-2 rounded-full'
                      style={{
                        width: `${(subscription.calculationsUsed / subscription.calculationsLimit) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <p className='text-sm text-gray-600'>
                  You have {subscription.calculationsLimit - subscription.calculationsUsed} calculations remaining this month.
                </p>
              </div>
            </CardContent>
          </Card>

          {subscription.nextBilling && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <CreditCard className='h-5 w-5' />
                  Billing Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-3'>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm text-gray-600'>Next billing date</span>
                    <span className='font-medium'>{subscription.nextBilling}</span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm text-gray-600'>Payment method</span>
                    <span className='font-medium'> 4242</span>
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
          <Card className='bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200'>
            <CardHeader>
              <CardTitle className='text-xl'>Unlock Premium Features</CardTitle>
              <CardDescription>
                Upgrade to access unlimited calculations, advanced insights, and priority support
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className='space-y-2 mb-6'>
                <li className='flex items-center gap-2'>
                  <ArrowRight className='h-4 w-4 text-purple-600' />
                  <span className='text-sm'>Unlimited BaZi calculations</span>
                </li>
                <li className='flex items-center gap-2'>
                  <ArrowRight className='h-4 w-4 text-purple-600' />
                  <span className='text-sm'>Advanced health recommendations</span>
                </li>
                <li className='flex items-center gap-2'>
                  <ArrowRight className='h-4 w-4 text-purple-600' />
                  <span className='text-sm'>Priority customer support</span>
                </li>
                <li className='flex items-center gap-2'>
                  <ArrowRight className='h-4 w-4 text-purple-600' />
                  <span className='text-sm'>Exclusive marketplace discounts</span>
                </li>
              </ul>
              <Button asChild className='w-full' size='lg'>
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
