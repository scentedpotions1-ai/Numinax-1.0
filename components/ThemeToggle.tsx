'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/providers/ThemeProvider'
import { cn } from '@/lib/utils'

interface ThemeToggleProps {
  className?: string
}

export function ThemeToggle({ className }: Readonly<ThemeToggleProps>) {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        "relative p-2 rounded-lg transition-colors",
        "hover:bg-slate-700/50 dark:hover:bg-slate-700/50 light:hover:bg-slate-200",
        "focus:outline-none focus:ring-2 focus:ring-purple-500/50",
        className
      )}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      <div className="relative w-5 h-5">
        {/* Sun icon - visible in dark mode */}
        <Sun 
          className={cn(
            "absolute inset-0 h-5 w-5 transition-all duration-300",
            theme === 'dark' 
              ? "rotate-0 scale-100 text-yellow-400" 
              : "-rotate-90 scale-0 text-yellow-400"
          )}
        />
        {/* Moon icon - visible in light mode */}
        <Moon 
          className={cn(
            "absolute inset-0 h-5 w-5 transition-all duration-300",
            theme === 'light' 
              ? "rotate-0 scale-100 text-slate-600" 
              : "rotate-90 scale-0 text-slate-400"
          )}
        />
      </div>
    </button>
  )
}

// Larger toggle with text label for sidebar
export function ThemeToggleWithLabel({ className }: Readonly<ThemeToggleProps>) {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        "flex items-center gap-3 px-4 py-2.5 w-full rounded-lg transition-colors",
        theme === 'dark' 
          ? "text-slate-300 hover:bg-slate-700 hover:text-white" 
          : "text-slate-600 hover:bg-slate-200 hover:text-slate-900",
        className
      )}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      {theme === 'dark' ? (
        <Sun className="h-5 w-5 text-yellow-400" />
      ) : (
        <Moon className="h-5 w-5 text-slate-500" />
      )}
      <span className="font-medium text-sm">
        {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
      </span>
    </button>
  )
}
