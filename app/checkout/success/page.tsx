'use client'

import { useEffect, useState, Suspense, useMemo } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, Package, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface Order {
  id: string
  order_number: string
  total_amount: number
  currency: string
  status: string
  created_at: string
  items: Array<{
    name: string
    quantity: number
    price: number
  }>
}

function CheckoutSuccessContent() {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    loadOrder()
  }, [])

  const loadOrder = async () => {
    const sessionId = searchParams.get('session_id')
    
    if (!sessionId) {
      router.push('/marketplace')
      return
    }

    // Get authenticated user
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    // Find order by Stripe session ID
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .eq('stripe_checkout_session_id', sessionId)
      .single()

    if (error || !data) {
      // Order might not be created yet, wait a bit and try again
      setTimeout(loadOrder, 2000)
      return
    }

    setOrder(data)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Processing your order...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <Card className='max-w-md'>
          <CardContent className='py-16 text-center'>
            <p className='text-gray-600 mb-6'>Order not found</p>
            <Button asChild>
              <Link href='/marketplace'>Return to Marketplace</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className='min-h-screen py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-3xl mx-auto'>
        <div className='text-center mb-8'>
          <div className='inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4'>
            <CheckCircle className='h-8 w-8 text-green-600' />
          </div>
          <h1 className='text-4xl font-bold mb-2 gradient-text'>Payment Successful!</h1>
          <p className='text-gray-600'>
            Thank you for your purchase. Your order has been confirmed.
          </p>
        </div>

        <Card className='mb-6'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Package className='h-5 w-5' />
              Order Details
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid md:grid-cols-2 gap-4 text-sm'>
              <div>
                <p className='text-gray-600'>Order Number</p>
                <p className='font-semibold'>{order.order_number}</p>
              </div>
              <div>
                <p className='text-gray-600'>Order Date</p>
                <p className='font-semibold'>
                  {new Date(order.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <div>
                <p className='text-gray-600'>Status</p>
                <p className='font-semibold capitalize text-green-600'>{order.status}</p>
              </div>
              <div>
                <p className='text-gray-600'>Total Amount</p>
                <p className='font-semibold text-purple-600'>
                  ${order.total_amount.toFixed(2)} {order.currency.toUpperCase()}
                </p>
              </div>
            </div>

            <div className='border-t pt-4'>
              <h3 className='font-semibold mb-3'>Items</h3>
              <div className='space-y-2'>
                {order.items.map((item) => (
                  <div key={`${item.name}-${item.quantity}`} className='flex justify-between text-sm'>
                    <span className='text-gray-600'>
                      {item.name} × {item.quantity}
                    </span>
                    <span className='font-medium'>
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className='bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200'>
          <CardContent className='py-6'>
            <h3 className='font-semibold mb-2'>What's Next?</h3>
            <p className='text-sm text-gray-600 mb-4'>
              We've sent a confirmation email with your order details. You can access your purchased items from your profile.
            </p>
            <div className='flex flex-wrap gap-3'>
              <Button asChild>
                <Link href='/profile'>
                  View Profile
                  <ArrowRight className='ml-2 h-4 w-4' />
                </Link>
              </Button>
              <Button variant='outline' asChild>
                <Link href='/marketplace'>Continue Shopping</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className='mt-6 text-center text-sm text-gray-500'>
          <p>
            Questions about your order? <Link href='/profile' className='text-purple-600 hover:underline'>Contact Support</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Loading...</p>
        </div>
      </div>
    }>
      <CheckoutSuccessContent />
    </Suspense>
  )
}
