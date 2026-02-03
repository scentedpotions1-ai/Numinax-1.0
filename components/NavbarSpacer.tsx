'use client'

import { usePathname } from 'next/navigation'
import { useTheme } from '@/providers/ThemeProvider'
import { cn } from '@/lib/utils'

export function NavbarSpacer() {
  const pathname = usePathname()
  const { theme } = useTheme()
  const isHomePage = pathname === '/'
  const isDark = isHomePage ? true : theme === 'dark'

  return (
    <div 
      className={cn(
        "relative h-24 z-[45] transition-colors duration-200",
        isDark ? 'bg-[#0B0E1A]' : 'bg-white'
      )} 
    />
  )
}
