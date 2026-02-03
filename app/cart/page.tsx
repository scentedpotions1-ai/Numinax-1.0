'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, ArrowLeft } from 'lucide-react'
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

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const loadCart = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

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
      .order('created_at', { ascending: false })

    if (!error && data) {
      // Transform the data to match our interface since Supabase returns marketplace_products as an array
      const transformedData = data.map(item => ({
        ...item,
        marketplace_products: Array.isArray(item.marketplace_products) 
          ? item.marketplace_products[0] 
          : item.marketplace_products
      })) as CartItem[]
      setCartItems(transformedData)
    }
    setLoading(false)
  }, [supabase, router])

  useEffect(() => {
    loadCart()
  }, [loadCart])

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return

    setUpdating(true)
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity: newQuantity })
      .eq('id', itemId)

    if (!error) {
      setCartItems(cartItems.map(item => 
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      ))
    }
    setUpdating(false)
  }

  const removeItem = async (itemId: string) => {
    setUpdating(true)
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', itemId)

    if (!error) {
      setCartItems(cartItems.filter(item => item.id !== itemId))
    }
    setUpdating(false)
  }

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + (item.marketplace_products.price * item.quantity), 0)
  }

  const handleCheckout = () => {
    if (cartItems.length === 0) return
    router.push('/checkout')
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Loading your cart...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-6xl mx-auto'>
        <div className='mb-8'>
          <Link href='/marketplace' className='text-purple-600 hover:underline flex items-center gap-2 mb-4'>
            <ArrowLeft className='h-4 w-4' />
            Continue Shopping
          </Link>
          <h1 className='text-4xl font-bold mb-2 gradient-text'>Shopping Cart</h1>
          <p className='text-gray-600'>
            {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>

        {cartItems.length === 0 ? (
          <Card>
            <CardContent className='py-16 text-center'>
              <ShoppingCart className='h-16 w-16 text-gray-400 mx-auto mb-4' />
              <h3 className='text-xl font-semibold text-gray-900 mb-2'>Your cart is empty</h3>
              <p className='text-gray-600 mb-6'>
                Add items from the marketplace to get started
              </p>
              <Button asChild>
                <Link href='/marketplace'>Browse Marketplace</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className='grid lg:grid-cols-3 gap-8'>
            <div className='lg:col-span-2 space-y-4'>
              {cartItems.map((item) => (
                <Card key={item.id}>
                  <CardContent className='p-6'>
                    <div className='flex gap-4'>
                      <div className='flex-1'>
                        <h3 className='font-semibold text-lg mb-1 text-foreground'>{item.marketplace_products.name}</h3>
                        <p className='text-sm text-foreground/80 mb-3'>{item.marketplace_products.description}</p>
                        <p className='text-sm text-foreground/60 capitalize'>{item.marketplace_products.product_type}</p>
                      </div>
                      <div className='flex flex-col items-end gap-4'>
                        <div className='text-right'>
                          <p className='text-lg font-bold text-purple-600'>${item.marketplace_products.price.toFixed(2)}</p>
                          {item.quantity > 1 && (
                            <p className='text-sm text-gray-500'>each</p>
                          )}
                        </div>
                        <div className='flex items-center gap-2'>
                          <Button
                            size='sm'
                            variant='outline'
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={updating || item.quantity === 1}
                          >
                            <Minus className='h-3 w-3' />
                          </Button>
                          <span className='w-8 text-center font-medium'>{item.quantity}</span>
                          <Button
                            size='sm'
                            variant='outline'
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={updating}
                          >
                            <Plus className='h-3 w-3' />
                          </Button>
                        </div>
                        <Button
                          size='sm'
                          variant='ghost'
                          className='text-red-600 hover:text-red-700 hover:bg-red-50'
                          onClick={() => removeItem(item.id)}
                          disabled={updating}
                        >
                          <Trash2 className='h-4 w-4' />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className='lg:col-span-1'>
              <Card className='sticky top-4'>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='space-y-2'>
                    {cartItems.map((item) => (
                      <div key={item.id} className='flex justify-between text-sm'>
                        <span className='text-foreground/70'>
                          {item.marketplace_products.name} × {item.quantity}
                        </span>
                        <span className='font-medium text-foreground'>
                          ${(item.marketplace_products.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className='border-t pt-4'>
                    <div className='flex justify-between text-lg font-bold'>
                      <span>Total</span>
                      <span className='text-purple-600'>${calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>

                  <Button
                    className='w-full'
                    size='lg'
                    onClick={handleCheckout}
                    disabled={cartItems.length === 0}
                  >
                    Proceed to Checkout
                    <ArrowRight className='ml-2 h-5 w-5' />
                  </Button>

                  <div className='text-xs text-center text-muted-foreground'>
                    Secure checkout powered by Stripe
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
