'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { Sparkles, LayoutDashboard, LogOut, User, ShoppingCart, Stethoscope, Shield } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState, useMemo, useCallback } from 'react'
import Image from 'next/image'
import { useUser } from '@/hooks/useUser'
import { useUserRoles } from '@/hooks/useUserRoles'
import { useProfile } from '@/hooks/useProfile'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useTheme } from '@/providers/ThemeProvider'
import { cn } from '@/lib/utils'

export function Navbar() {
  const { user } = useUser()
  const { data: profile } = useProfile(user?.id)
  const { data: rolesData, isLoading: rolesLoading, error: rolesError } = useUserRoles(user?.id)
  const [showDropdown, setShowDropdown] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const router = useRouter()
  const pathname = usePathname()
  // Memoize the supabase client to prevent creating new instances on every render
  const supabase = useMemo(() => createClient(), [])
  const { theme } = useTheme()
  const isHomePage = pathname === '/'
  const isDark = isHomePage ? true : theme === 'dark'

  // Get display name with proper fallback
  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'

  const loadCartCount = useCallback(async (userId: string) => {
    const { count } = await supabase
      .from('cart_items')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
    
    setCartCount(count || 0)
  }, [supabase])

  useEffect(() => {
    if (user) {
      loadCartCount(user.id)
    } else {
      setCartCount(0)
    }
  }, [user, loadCartCount])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const hasRole = (role: string) => rolesData?.hasRole(role) ?? false

  return (
    <nav className={cn(
      'fixed top-0 left-0 right-0 z-50 border-b backdrop-blur-md transition-colors duration-200',
      isDark 
        ? 'bg-[#0B0E1A] border-[#22d3ee]/10' 
        : 'bg-white border-gray-200'
    )}>
      <div className='container mx-auto px-6'>
        <div className='flex justify-between items-center py-6'>
          <div className='flex items-center gap-8'>
            <Link href='/' className='flex items-center gap-2'>
              <Image src='/LOGO.png' alt='Numinax' width={40} height={40} className='object-contain' />
            </Link>
            <div className='hidden md:flex items-center gap-8'>
              <Link href='/about' className={cn(
                'text-sm font-medium transition-colors',
                isDark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
              )}>
                About
              </Link>
              <Link href='/pricing' className={cn(
                'text-sm font-medium transition-colors',
                isDark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
              )}>
                Pricing
              </Link>
              <Link href='/marketplace' className={cn(
                'text-sm font-medium transition-colors',
                isDark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
              )}>
                Marketplace
              </Link>
            </div>
          </div>

          <div className='flex items-center gap-4'>
            <ThemeToggle />
            
            {user ? (
              <>
                <Link href='/subject' className={cn(
                  'hidden lg:flex items-center gap-2 text-sm transition-colors',
                  isDark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
                )}>
                  <LayoutDashboard className='h-5 w-5' />
                  <span>Dashboard</span>
                </Link>
                
                {hasRole('practitioner') && (
                  <Link href='/practitioner/dashboard' className='hidden lg:flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors'>
                    <Stethoscope className='h-5 w-5' />
                    <span>Practitioner</span>
                  </Link>
                )}
                
                {(hasRole('admin') || hasRole('super_admin')) && (
                  <Link href='/admin' className='hidden lg:flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors'>
                    <Shield className='h-5 w-5' />
                    <span>Admin</span>
                  </Link>
                )}
                
                <Link href='/cart' className={cn(
                  'relative transition-colors',
                  isDark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
                )}>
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
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center',
                      isDark ? 'bg-gray-700' : 'bg-gray-200'
                    )}>
                      {profile?.avatar_url ? (
                        <Image 
                          src={profile.avatar_url} 
                          alt={displayName} 
                          width={32} 
                          height={32} 
                          className='rounded-full object-cover'
                        />
                      ) : (
                        <User className='h-4 w-4 text-gray-400 fill-current' />
                      )}
                    </div>
                    <div className='hidden lg:flex flex-col items-start text-left'>
                      <div className={cn(
                        'text-xs font-medium',
                        isDark ? 'text-white' : 'text-gray-900'
                      )}>{displayName}</div>
                      <div className={cn(
                        'text-xs',
                        isDark ? 'text-gray-400' : 'text-gray-600'
                      )}>{user?.email}</div>
                    </div>
                  </button>
                  
                  {showDropdown && (
                    <div className={cn(
                      'absolute right-0 mt-2 w-56 backdrop-blur-md rounded-lg shadow-xl py-1 z-50 transition-colors',
                      isDark 
                        ? 'bg-[#1a1f2e]/95 border border-gray-700' 
                        : 'bg-white border border-gray-200'
                    )}>
                      <div className={cn(
                        'px-4 py-3 border-b',
                        isDark ? 'border-gray-700' : 'border-gray-200'
                      )}>
                        <p className={cn(
                          'text-sm font-medium',
                          isDark ? 'text-white' : 'text-gray-900'
                        )}>
                          {displayName}
                        </p>
                        <p className={cn(
                          'text-xs truncate',
                          isDark ? 'text-gray-400' : 'text-gray-600'
                        )}>
                          {user.email}
                        </p>
                      </div>
                      <Link
                        href='/profile'
                        className={cn(
                          'flex items-center px-4 py-2 text-sm transition-colors',
                          isDark 
                            ? 'text-gray-300 hover:bg-gray-700/50 hover:text-white' 
                            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                        )}
                        onClick={() => setShowDropdown(false)}
                      >
                        <User className='mr-2 h-4 w-4' />
                        Profile Settings
                      </Link>
                      {hasRole('practitioner') && (
                        <Link
                          href='/practitioner/dashboard'
                          className={cn(
                            'flex items-center px-4 py-2 text-sm transition-colors',
                            isDark 
                              ? 'text-gray-300 hover:bg-gray-700/50 hover:text-white' 
                              : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                          )}
                          onClick={() => setShowDropdown(false)}
                        >
                          <Stethoscope className='mr-2 h-4 w-4' />
                          Practitioner Dashboard
                        </Link>
                      )}
                      {(hasRole('admin') || hasRole('super_admin')) && (
                        <Link
                          href='/admin'
                          className={cn(
                            'flex items-center px-4 py-2 text-sm border-b transition-colors',
                            isDark 
                              ? 'text-gray-300 hover:bg-gray-700/50 hover:text-white border-gray-700' 
                              : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 border-gray-200'
                          )}
                          onClick={() => setShowDropdown(false)}
                        >
                          <Shield className='mr-2 h-4 w-4' />
                          Admin Panel
                        </Link>
                      )}
                      <Link
                        href='/subscription'
                        className={cn(
                          'flex items-center px-4 py-2 text-sm transition-colors',
                          isDark 
                            ? 'text-gray-300 hover:bg-gray-700/50 hover:text-white' 
                            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                        )}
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
                        className='w-full flex items-center px-4 py-2 text-sm text-red-400 hover:bg-red-500/10'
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
                <Link href='/login' className={cn(
                  'text-sm font-medium transition-colors',
                  isDark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
                )}>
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
