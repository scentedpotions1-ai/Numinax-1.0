'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileText, BookOpen, Video, Crown, Star, ShoppingCart, Check, Users } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface MarketplaceProduct {
  id: string
  name: string
  description: string
  product_type: string
  price: number
  rating: number
  review_count: number
  is_featured: boolean
  features: string[]
}

const typeColors = {
  guide: 'bg-blue-100 text-blue-700',
  course: 'bg-purple-100 text-purple-700',
  consultation: 'bg-green-100 text-green-700',
  report: 'bg-pink-100 text-pink-700',
  other: 'bg-gray-100 text-gray-700',
}

const typeIcons = {
  guide: BookOpen,
  course: Video,
  consultation: Users,
  report: FileText,
  other: FileText,
}

export default function MarketplacePage() {
  const [products, setProducts] = useState<MarketplaceProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [addingToCart, setAddingToCart] = useState<string | null>(null)
  const [addedItems, setAddedItems] = useState<Set<string>>(new Set())
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    const { data, error } = await supabase
      .from('marketplace_products')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })

    if (!error && data) {
      setProducts(data)
    }
    setLoading(false)
  }

  const handleAddToCart = async (product: MarketplaceProduct) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    setAddingToCart(product.id)

    const { error } = await supabase
      .from('cart_items')
      .insert({
        user_id: user.id,
        product_id: product.id,
        quantity: 1,
      })

    setAddingToCart(null)

    if (error) {
      if (error.code === '23505') {
        setMessage({ type: 'error', text: 'This item is already in your cart' })
      } else {
        console.error('Cart error:', error)
        setMessage({ type: 'error', text: 'Failed to add item to cart' })
      }
    } else {
      setAddedItems(new Set([...addedItems, product.id]))
      setMessage({ type: 'success', text: `${product.name} added to cart!` })
    }

    setTimeout(() => setMessage(null), 3000)
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Loading marketplace...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='relative min-h-screen py-8 px-6 overflow-hidden'>
      <div className='max-w-7xl mx-auto relative z-10'>
        <div className='mb-12'>
          <h1 className='text-4xl md:text-5xl font-["Playfair_Display"] font-bold bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent mb-4'>Premium Marketplace</h1>
          <p className='text-lg text-foreground/70'>
            Enhance your BaZi journey with expert guides, courses, and personalized consultations
          </p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-800' 
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            {message.text}
          </div>
        )}

        <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {products.map((product) => {
            const Icon = typeIcons[product.product_type as keyof typeof typeIcons]
            const isAdded = addedItems.has(product.id)
            const isAdding = addingToCart === product.id
            
            return (
              <Card
                key={product.id}
                className={`bg-card/40 backdrop-blur-md border-border hover:border-[#22d3ee]/50 transition-all duration-300 ${product.is_featured ? 'border-2 border-[#9F7AEA]' : ''}`}
              >
                {product.is_featured && (
                  <div className='bg-[#9F7AEA] text-[#0B0E1A] text-center py-1 text-sm font-semibold flex items-center justify-center gap-1'>
                    <Crown className='h-4 w-4' />
                    Featured
                  </div>
                )}
                <CardHeader>
                  <div className='flex items-start justify-between mb-2'>
                    <Icon className='h-8 w-8 text-[#22d3ee]' />
                    <Badge className={typeColors[product.product_type as keyof typeof typeColors]}>
                      {product.product_type}
                    </Badge>
                  </div>
                  <CardTitle className='text-xl'>{product.name}</CardTitle>
                  <CardDescription className='min-h-[48px]'>
                    {product.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='flex items-center gap-2 mb-4'>
                    <div className='flex items-center gap-1'>
                      <Star className='h-4 w-4 fill-yellow-400 text-yellow-400' />
                      <span className='font-semibold'>{product.rating}</span>
                    </div>
                    <span className='text-sm text-gray-500'>
                      ({product.review_count} reviews)
                    </span>
                  </div>
                  <div className='text-3xl font-bold text-[#FCD34D]'>
                    ${product.price}
                  </div>
                </CardContent>
                <CardFooter>
                  {isAdded ? (
                    <Button 
                      className='w-full' 
                      variant='outline'
                      onClick={() => router.push('/cart')}
                    >
                      <Check className='mr-2 h-4 w-4' />
                      View in Cart
                    </Button>
                  ) : (
                    <Button 
                      className='w-full'
                      onClick={() => handleAddToCart(product)}
                      disabled={isAdding}
                    >
                      {isAdding ? (
                        'Adding...'
                      ) : (
                        <>
                          <ShoppingCart className='mr-2 h-4 w-4' />
                          Add to Cart
                        </>
                      )}
                    </Button>
                  )}
                </CardFooter>
              </Card>
            )
          })}
        </div>

        <div className='mt-16 bg-gradient-to-r from-[#22d3ee]/10 to-[#9F7AEA]/10 backdrop-blur-md border border-[#22d3ee]/30 rounded-xl p-8 text-center'>
          <h2 className='text-2xl font-bold mb-3 text-foreground'>
            Looking for something specific?
          </h2>
          <p className='text-foreground/70 mb-6'>
            Request a custom analysis or consultation tailored to your needs
          </p>
          <Button size='lg'>
            Request Custom Service
          </Button>
        </div>
      </div>
    </div>
  )
}
