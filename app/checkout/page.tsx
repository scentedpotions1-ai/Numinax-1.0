'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CreditCard, Lock, ArrowLeft, Check } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface CartItem {
  id: string
  product_id: string
  quantity: number
  marketplace_products: {
    id: string
    name: string
    description: string
    price: number
    product_type: string
  }
}

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    fullName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
  })
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadCheckoutData()
  }, [])

  const loadCheckoutData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    // Load cart items
    const { data, error } = await supabase
      .from('cart_items')
      .select(`
        id,
        product_id,
        quantity,
        marketplace_products!inner (
          id,
          name,
          description,
          price,
          product_type
        )
      `)
      .eq('user_id', user.id)

    if (!error && data) {
      // Transform the data to match our interface
      const transformedData = data.map(item => ({
        ...item,
        marketplace_products: Array.isArray(item.marketplace_products) 
          ? item.marketplace_products[0] 
          : item.marketplace_products
      })) as CartItem[]
      setCartItems(transformedData)
      if (transformedData.length === 0) {
        router.push('/cart')
      }
    }

    // Load user profile
    const { data: profileData } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', user.id)
      .single()

    if (profileData) {
      setFormData(prev => ({
        ...prev,
        email: profileData.email || '',
        fullName: profileData.full_name || '',
      }))
    }

    setLoading(false)
  }

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + (item.marketplace_products.price * item.quantity), 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setProcessing(true)

    try {
      // Create Stripe checkout session
      const response = await fetch('/api/checkout/create-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url
      }
    } catch (error: any) {
      console.error('Checkout error:', error)
      alert(error.message || 'Failed to start checkout. Please try again.')
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Loading checkout...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-gray-50'>
      <div className='max-w-5xl mx-auto'>
        <div className='mb-8'>
          <Link href='/cart' className='text-purple-600 hover:underline flex items-center gap-2 mb-4'>
            <ArrowLeft className='h-4 w-4' />
            Back to Cart
          </Link>
          <h1 className='text-4xl font-bold mb-2 gradient-text'>Checkout</h1>
          <div className='flex items-center gap-2 text-sm text-gray-600'>
            <Lock className='h-4 w-4' />
            Secure checkout powered by Stripe
          </div>
        </div>

        <div className='grid lg:grid-cols-3 gap-8'>
          <div className='lg:col-span-2'>
            <form onSubmit={handleSubmit} className='space-y-6'>
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='email'>Email</Label>
                    <Input
                      id='email'
                      type='email'
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder='you@example.com'
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='fullName'>Full Name</Label>
                    <Input
                      id='fullName'
                      type='text'
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder='John Doe'
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Billing Address</CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='address'>Address</Label>
                    <Input
                      id='address'
                      type='text'
                      required
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder='123 Main St'
                    />
                  </div>
                  <div className='grid md:grid-cols-2 gap-4'>
                    <div className='space-y-2'>
                      <Label htmlFor='city'>City</Label>
                      <Input
                        id='city'
                        type='text'
                        required
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        placeholder='New York'
                      />
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='state'>State</Label>
                      <Input
                        id='state'
                        type='text'
                        required
                        value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        placeholder='NY'
                      />
                    </div>
                  </div>
                  <div className='grid md:grid-cols-2 gap-4'>
                    <div className='space-y-2'>
                      <Label htmlFor='zipCode'>ZIP Code</Label>
                      <Input
                        id='zipCode'
                        type='text'
                        required
                        value={formData.zipCode}
                        onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                        placeholder='10001'
                      />
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='country'>Country</Label>
                      <Input
                        id='country'
                        type='text'
                        required
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className='bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200'>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <CreditCard className='h-5 w-5' />
                    Payment Method
                  </CardTitle>
                  <CardDescription>
                    Payment processing will be handled securely by Stripe
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='bg-white/50 rounded-lg p-4 border border-purple-200'>
                    <p className='text-sm text-gray-600 mb-2'>
                      When you click "Place Order", you'll be redirected to Stripe's secure payment page to complete your purchase.
                    </p>
                    <div className='flex items-center gap-2 text-xs text-gray-500'>
                      <Lock className='h-3 w-3' />
                      <span>Your payment information is encrypted and secure</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button
                type='submit'
                size='lg'
                className='w-full'
                disabled={processing}
              >
                {processing ? 'Processing...' : 'Place Order'}
              </Button>
            </form>
          </div>

          <div className='lg:col-span-1'>
            <Card className='sticky top-4'>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='space-y-3'>
                  {cartItems.map((item) => (
                    <div key={item.id} className='flex justify-between text-sm pb-3 border-b'>
                      <div className='flex-1'>
                        <p className='font-medium'>{item.marketplace_products.name}</p>
                        <p className='text-gray-500'>Qty: {item.quantity}</p>
                      </div>
                      <span className='font-medium'>
                        ${(item.marketplace_products.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className='border-t pt-4 space-y-2'>
                  <div className='flex justify-between text-sm'>
                    <span className='text-gray-600'>Subtotal</span>
                    <span className='font-medium'>${calculateTotal().toFixed(2)}</span>
                  </div>
                  <div className='flex justify-between text-sm'>
                    <span className='text-gray-600'>Tax</span>
                    <span className='font-medium'>Calculated at checkout</span>
                  </div>
                </div>

                <div className='border-t pt-4'>
                  <div className='flex justify-between text-lg font-bold'>
                    <span>Total</span>
                    <span className='text-purple-600'>${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>

                <div className='bg-green-50 border border-green-200 rounded-lg p-3 mt-4'>
                  <div className='flex items-start gap-2'>
                    <Check className='h-5 w-5 text-green-600 flex-shrink-0 mt-0.5' />
                    <div className='text-sm text-green-800'>
                      <p className='font-medium'>Secure Payment</p>
                      <p className='text-green-700'>Your payment is protected by Stripe</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
