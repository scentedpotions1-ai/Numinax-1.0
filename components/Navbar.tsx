'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from './ui/button'
import { Sparkles, LayoutDashboard, Calculator, LogOut, User, ChevronDown, ShoppingCart } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import Image from 'next/image'

interface UserProfile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  subscription_tier: string
}

export function Navbar() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [showDropdown, setShowDropdown] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      
      if (user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('id, email, full_name, avatar_url, subscription_tier')
          .eq('id', user.id)
          .single()
        
        if (profileData) {
          setProfile(profileData)
        }

        // Load cart count
        loadCartCount(user.id)
      }
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (!session?.user) {
        setProfile(null)
        setCartCount(0)
      } else {
        loadCartCount(session.user.id)
      }
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const loadCartCount = async (userId: string) => {
    const { count } = await supabase
      .from('cart_items')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
    
    setCartCount(count || 0)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <nav className='border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-between h-16'>
          <div className='flex items-center gap-6'>
            <Link href='/' className='flex items-center gap-2'>
              <Sparkles className='h-6 w-6 text-purple-600' />
              <span className='text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent'>
                Numinax
              </span>
            </Link>
            <div className='hidden md:flex items-center gap-1'>
              <Button variant='ghost' size='sm' asChild>
                <Link href='/pricing'>Pricing</Link>
              </Button>
              <Button variant='ghost' size='sm' asChild>
                <Link href='/marketplace'>Marketplace</Link>
              </Button>
            </div>
          </div>

          <div className='flex items-center gap-3'>
            {user ? (
              <>
                <Button variant='ghost' size='sm' asChild className='hidden lg:flex'>
                  <Link href='/dashboard'>
                    <LayoutDashboard className='mr-2 h-4 w-4' />
                    Dashboard
                  </Link>
                </Button>
                <Button variant='ghost' size='sm' asChild>
                  <Link href='/calculator'>
                    <Calculator className='mr-2 h-4 w-4' />
                    Calculator
                  </Link>
                </Button>
                
                <Link href='/cart' className='relative p-2 hover:bg-gray-100 rounded-lg transition-colors'>
                  <ShoppingCart className='h-5 w-5 text-gray-700' />
                  {cartCount > 0 && (
                    <span className='absolute -top-1 -right-1 bg-purple-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium'>
                      {cartCount}
                    </span>
                  )}
                </Link>
                
                <div className='relative'>
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className='flex items-center gap-2 hover:bg-gray-100 rounded-lg px-3 py-2 transition-colors'
                  >
                    {profile?.avatar_url ? (
                      <Image
                        src={profile.avatar_url}
                        alt={profile.full_name || 'User'}
                        width={32}
                        height={32}
                        className='rounded-full object-cover'
                      />
                    ) : (
                      <div className='w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center'>
                        <User className='h-4 w-4 text-purple-600' />
                      </div>
                    )}
                    <div className='hidden lg:flex flex-col items-start'>
                      <span className='text-sm font-medium'>
                        {profile?.full_name || 'User'}
                      </span>
                      <span className='text-xs text-gray-500 capitalize'>
                        {profile?.subscription_tier || 'free'}
                      </span>
                    </div>
                    <ChevronDown className='h-4 w-4 text-gray-500' />
                  </button>
                  
                  {showDropdown && (
                    <div className='absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50'>
                      <div className='px-4 py-3 border-b border-gray-100'>
                        <p className='text-sm font-medium text-gray-900'>
                          {profile?.full_name || 'User'}
                        </p>
                        <p className='text-xs text-gray-500 truncate'>
                          {user.email}
                        </p>
                      </div>
                      <Link
                        href='/profile'
                        className='flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100'
                        onClick={() => setShowDropdown(false)}
                      >
                        <User className='mr-2 h-4 w-4' />
                        Profile Settings
                      </Link>
                      <Link
                        href='/subscription'
                        className='flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100'
                        onClick={() => setShowDropdown(false)}
                      >
                        <Sparkles className='mr-2 h-4 w-4' />
                        Subscription
                      </Link>
                      <button
                        onClick={() => {
                          setShowDropdown(false)
                          handleSignOut()
                        }}
                        className='w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50'
                      >
                        <LogOut className='mr-2 h-4 w-4' />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Button variant='ghost' size='sm' asChild>
                  <Link href='/login'>Login</Link>
                </Button>
                <Button size='sm' asChild>
                  <Link href='/signup'>Sign Up</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
