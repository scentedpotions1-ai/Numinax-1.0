'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileText, BookOpen, Video, Crown, Star, ShoppingCart, Check, Users } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useTheme } from '@/providers/ThemeProvider'
import { cn } from '@/lib/utils'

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
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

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
    <div className='min-h-screen bg-[var(--dashboard-bg)]'>
      {/* Solid background overlay to hide animated background */}
      <div className={cn(
        "fixed inset-0 z-[1]",
        isDark ? "bg-[var(--dashboard-bg)]" : "bg-[var(--dashboard-bg)]"
      )} />
      <div className='max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12 relative z-10'>
        {/* Header */}
        <header className='mb-12'>
          <h1 className='text-3xl md:text-4xl font-["Playfair_Display"] font-bold text-[var(--dashboard-text-primary)] mb-2'>
            Premium Marketplace
          </h1>
          <p className='text-lg text-[var(--dashboard-text-secondary)]'>
            Enhance your journey with expert guides, courses, and personalized consultations
          </p>
        </header>

        {message && (
          <div className={cn(
            'mb-6 p-4 rounded-lg border',
            message.type === 'success' 
              ? 'bg-green-500/10 border-green-500/30 text-green-400' 
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          )}>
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
                className={cn(
                  'bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)] hover:border-[var(--dashboard-accent)]/50 transition-all duration-300',
                  product.is_featured && 'border-2 border-[var(--dashboard-accent)]'
                )}
              >
                {product.is_featured && (
                  <div className='bg-[var(--dashboard-accent)] text-[var(--dashboard-bg)] text-center py-1 text-sm font-semibold flex items-center justify-center gap-1'>
                    <Crown className='h-4 w-4' />
                    Featured
                  </div>
                )}
                <CardHeader>
                  <div className='flex items-start justify-between mb-2'>
                    <Icon className='h-8 w-8 text-[var(--dashboard-accent)]' />
                    <Badge className={cn(
                      'border',
                      isDark ? typeColors[product.product_type as keyof typeof typeColors] : typeColors[product.product_type as keyof typeof typeColors]
                    )}>
                      {product.product_type}
                    </Badge>
                  </div>
                  <CardTitle className='text-xl text-[var(--dashboard-text-primary)]'>{product.name}</CardTitle>
                  <CardDescription className='min-h-[48px] text-[var(--dashboard-text-secondary)]'>
                    {product.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='flex items-center gap-2 mb-4'>
                    <div className='flex items-center gap-1'>
                      <Star className='h-4 w-4 fill-yellow-400 text-yellow-400' />
                      <span className='font-semibold text-[var(--dashboard-text-primary)]'>{product.rating}</span>
                    </div>
                    <span className='text-sm text-[var(--dashboard-text-muted)]'>
                      ({product.review_count} reviews)
                    </span>
                  </div>
                  <div className='text-3xl font-bold text-[var(--dashboard-accent)]'>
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

        <div className='mt-16 bg-[var(--dashboard-card)] border border-[var(--dashboard-card-border)] rounded-xl p-8 text-center'>
          <h2 className='text-2xl font-bold mb-3 text-[var(--dashboard-text-primary)]'>
            Looking for something specific?
          </h2>
          <p className='text-[var(--dashboard-text-secondary)] mb-6'>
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
