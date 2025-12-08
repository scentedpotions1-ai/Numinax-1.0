'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from './ui/button'
import { Sparkles, LayoutDashboard, Calculator, LogOut, User, ChevronDown, ShoppingCart, Stethoscope } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import Image from 'next/image'
import { useUserRoles } from '@/hooks/useUserRoles'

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
  const { hasRole } = useUserRoles()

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
    <nav className='fixed top-0 left-0 right-0 z-50 border-b border-[#22d3ee]/10 bg-[#0B0E1A]/40 backdrop-blur-md'>
      <div className='container mx-auto px-6'>
        <div className='flex justify-between items-center py-6'>
          <div className='flex items-center gap-8'>
            <Link href='/' className='flex items-center gap-2'>
              <Sparkles className='h-8 w-8 text-[#22d3ee] fill-current' />
            </Link>
            <div className='hidden md:flex items-center gap-8'>
              <Link href='/about' className='text-sm font-medium text-foreground/80 hover:text-foreground transition-colors'>
                About
              </Link>
              <Link href='/pricing' className='text-sm font-medium text-foreground/80 hover:text-foreground transition-colors'>
                Pricing
              </Link>
              <Link href='/marketplace' className='text-sm font-medium text-foreground/80 hover:text-foreground transition-colors'>
                Marketplace
              </Link>
            </div>
          </div>

          <div className='flex items-center gap-4'>
            {user ? (
              <>
                <Link href='/dashboard' className='hidden lg:flex items-center gap-2 text-sm text-foreground/80 hover:text-foreground transition-colors'>
                  <LayoutDashboard className='h-5 w-5' />
                  <span>Dashboard</span>
                </Link>
                
                <Link href='/cart' className='relative text-foreground/80 hover:text-foreground transition-colors'>
                  <ShoppingCart className='h-5 w-5' />
                  {cartCount > 0 && (
                    <span className='absolute -top-1 -right-1 bg-[#22d3ee] text-[#0B0E1A] text-xs w-4 h-4 rounded-full flex items-center justify-center font-medium'>
                      {cartCount}
                    </span>
                  )}
                </Link>
                
                <div className='relative'>
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className='flex items-center gap-2 text-sm'
                  >
                    <div className='w-8 h-8 rounded-full bg-muted flex items-center justify-center'>
                      <User className='h-4 w-4 text-foreground/60 fill-current' />
                    </div>
                    <div className='hidden lg:flex flex-col items-start text-left'>
                      <div className='text-xs font-medium text-foreground'>{profile?.full_name || 'User'}</div>
                      <div className='text-xs text-muted-foreground capitalize'>{profile?.subscription_tier || 'free'}</div>
                    </div>
                  </button>
                  
                  {showDropdown && (
                    <div className='absolute right-0 mt-2 w-56 bg-card/95 backdrop-blur-md rounded-lg shadow-xl border border-border py-1 z-50'>
                      <div className='px-4 py-3 border-b border-border'>
                        <p className='text-sm font-medium text-foreground'>
                          {profile?.full_name || 'User'}
                        </p>
                        <p className='text-xs text-muted-foreground truncate'>
                          {user.email}
                        </p>
                      </div>
                      <Link
                        href='/profile'
                        className='flex items-center px-4 py-2 text-sm text-foreground/80 hover:bg-accent/10 hover:text-foreground'
                        onClick={() => setShowDropdown(false)}
                      >
                        <User className='mr-2 h-4 w-4' />
                        Profile Settings
                      </Link>
                      {hasRole('practitioner') && (
                        <Link
                          href='/practitioner/dashboard'
                          className='flex items-center px-4 py-2 text-sm text-foreground/80 hover:bg-accent/10 hover:text-foreground border-b border-border'
                          onClick={() => setShowDropdown(false)}
                        >
                          <Stethoscope className='mr-2 h-4 w-4' />
                          Practitioner Dashboard
                        </Link>
                      )}
                      <Link
                        href='/subscription'
                        className='flex items-center px-4 py-2 text-sm text-foreground/80 hover:bg-accent/10 hover:text-foreground'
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
                        className='w-full flex items-center px-4 py-2 text-sm text-destructive hover:bg-destructive/10'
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
                <Link href='/login' className='text-sm font-medium text-foreground/80 hover:text-foreground transition-colors'>
                  Login
                </Link>
                <Link href='/signup' className='text-sm font-medium bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90 px-6 py-2 rounded-lg transition-colors'>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
