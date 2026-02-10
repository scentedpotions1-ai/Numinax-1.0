'use client'

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CreditCard, Lock, ArrowLeft, Check } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTheme } from '@/providers/ThemeProvider'
import { cn } from '@/lib/utils'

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
  const [nameParts, setNameParts] = useState({ first: '', middle: '', last: '' })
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
  const supabase = useMemo(() => createClient(), [])
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  useEffect(() => {
    loadCheckoutData()
  }, [])

  useEffect(() => {
    const combinedName = [nameParts.first, nameParts.middle, nameParts.last].filter(Boolean).join(' ').trim()
    setFormData(prev => ({ ...prev, fullName: combinedName }))
  }, [nameParts])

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
      if (profileData.full_name) {
        const parts = profileData.full_name.trim().split(/\s+/)
        const first = parts[0] || ''
        const last = parts.length > 1 ? parts[parts.length - 1] : ''
        const middle = parts.length > 2 ? parts.slice(1, -1).join(' ') : ''
        setNameParts({ first, middle, last })
      }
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
        body: JSON.stringify({
          billingAddress: formData,
        }),
      })

      const data = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        globalThis.location.href = data.url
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
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-[#9F7AEA] mx-auto'></div>
          <p className='mt-4 text-muted-foreground'>Loading checkout...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen py-12 px-4 sm:px-6 lg:px-8'>
      {/* Solid background overlay to hide animated background */}
      <div className={cn(
        "fixed inset-0 z-[1]",
        isDark ? "bg-[#0B0E1A]" : "bg-white"
      )} />
      <div className='max-w-5xl mx-auto relative z-10'>
        <div className='mb-8'>
          <Link href='/cart' className='text-[#9F7AEA] hover:underline flex items-center gap-2 mb-4'>
            <ArrowLeft className='h-4 w-4' />
            Back to Cart
          </Link>
          <h1 className='text-4xl font-bold mb-2 bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>Checkout</h1>
          <div className='flex items-center gap-2 text-sm text-muted-foreground'>
            <Lock className='h-4 w-4' />
            Secure checkout powered by Stripe
          </div>
        </div>

        <div className='grid lg:grid-cols-3 gap-8'>
          <div className='lg:col-span-2'>
            <form onSubmit={handleSubmit} className='space-y-6'>
              <Card className='bg-card/40 backdrop-blur-md border-border'>
                <CardHeader>
                  <CardTitle className='text-foreground'>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='email' className='text-foreground'>Email</Label>
                    <Input
                      id='email'
                      type='email'
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder='you@example.com'
                    />
                  </div>
                  <div className='grid md:grid-cols-3 gap-4'>
                    <div className='space-y-2'>
                      <Label htmlFor='firstName' className='text-foreground'>First Name</Label>
                      <Input
                        id='firstName'
                        type='text'
                        required
                        value={nameParts.first}
                        onChange={(e) => setNameParts(prev => ({ ...prev, first: e.target.value }))}
                        placeholder='John'
                      />
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='middleName' className='text-foreground'>Middle Name</Label>
                      <Input
                        id='middleName'
                        type='text'
                        value={nameParts.middle}
                        onChange={(e) => setNameParts(prev => ({ ...prev, middle: e.target.value }))}
                        placeholder='A.'
                      />
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='lastName' className='text-foreground'>Last Name</Label>
                      <Input
                        id='lastName'
                        type='text'
                        required
                        value={nameParts.last}
                        onChange={(e) => setNameParts(prev => ({ ...prev, last: e.target.value }))}
                        placeholder='Doe'
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className='bg-card/40 backdrop-blur-md border-border'>
                <CardHeader>
                  <CardTitle className='text-foreground'>Billing Address</CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='address' className='text-foreground'>Address</Label>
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
                      <Label htmlFor='city' className='text-foreground'>City</Label>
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
                      <Label htmlFor='state' className='text-foreground'>State</Label>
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
                      <Label htmlFor='zipCode' className='text-foreground'>ZIP Code</Label>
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
                      <Label htmlFor='country' className='text-foreground'>Country</Label>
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

              <Card className='bg-card/40 backdrop-blur-md border-[#22d3ee]/30'>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2 text-foreground'>
                    <CreditCard className='h-5 w-5 text-[#22d3ee]' />
                    Payment Method
                  </CardTitle>
                  <CardDescription className='text-muted-foreground'>
                    Payment processing will be handled securely by Stripe
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='bg-card/60 rounded-lg p-4 border border-[#22d3ee]/30'>
                    <p className='text-sm text-foreground/80 mb-2'>
                      When you click "Place Order", you'll be redirected to Stripe's secure payment page to complete your purchase.
                    </p>
                    <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                      <Lock className='h-3 w-3' />
                      <span>Your payment information is encrypted and secure</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button
                type='submit'
                size='lg'
                className='w-full bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90'
                disabled={processing}
              >
                {processing ? 'Processing...' : 'Place Order'}
              </Button>
            </form>
          </div>

          <div className='lg:col-span-1'>
            <Card className='sticky top-4 bg-card/40 backdrop-blur-md border-border'>
              <CardHeader>
                <CardTitle className='text-foreground'>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='space-y-3'>
                  {cartItems.map((item) => (
                    <div key={item.id} className='flex justify-between text-sm pb-3 border-b border-border'>
                      <div className='flex-1'>
                        <p className='font-medium text-foreground'>{item.marketplace_products.name}</p>
                        <p className='text-foreground/70'>Qty: {item.quantity}</p>
                      </div>
                      <span className='font-medium text-foreground'>
                        ${(item.marketplace_products.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className='border-t border-border pt-4 space-y-2'>
                  <div className='flex justify-between text-sm'>
                    <span className='text-muted-foreground'>Subtotal</span>
                    <span className='font-medium text-foreground'>${calculateTotal().toFixed(2)}</span>
                  </div>
                  <div className='flex justify-between text-sm'>
                    <span className='text-muted-foreground'>Tax</span>
                    <span className='font-medium text-foreground'>Calculated at checkout</span>
                  </div>
                </div>

                <div className='border-t border-border pt-4'>
                  <div className='flex justify-between text-lg font-bold'>
                    <span className='text-foreground'>Total</span>
                    <span className='text-[#9F7AEA]'>${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>

                <div className='bg-[#22d3ee]/10 border border-[#22d3ee]/30 rounded-lg p-3 mt-4'>
                  <div className='flex items-start gap-2'>
                    <Check className='h-5 w-5 text-[#22d3ee] flex-shrink-0 mt-0.5' />
                    <div className='text-sm text-foreground'>
                      <p className='font-medium'>Secure Payment</p>
                      <p className='text-foreground/80'>Your payment is protected by Stripe</p>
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
