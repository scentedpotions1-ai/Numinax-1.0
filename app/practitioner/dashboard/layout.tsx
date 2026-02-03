'use client'

import { ReactNode, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { 
  Users, 
  GitCompare, 
  UserPlus, 
  FileText, 
  MessageSquare, 
  Settings,
  Home,
  Menu,
  X,
  ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePractitionerStats } from '@/hooks/usePractitioner'
import { ThemeProvider, useTheme } from '@/providers/ThemeProvider'

interface PractitionerLayoutProps {
  children: ReactNode
}

const navItems = [
  { href: '/practitioner/dashboard', icon: Users, label: 'Clients' },
  { href: '/practitioner/dashboard/compare', icon: GitCompare, label: 'Compare' },
  { href: '/practitioner/dashboard/new-client', icon: UserPlus, label: 'New Client' },
  { href: '/practitioner/dashboard/reports', icon: FileText, label: 'Reports' },
  { href: '/practitioner/dashboard/annotations', icon: MessageSquare, label: 'Annotations' },
  { href: '/practitioner/dashboard/settings', icon: Settings, label: 'Settings' },
]

function PractitionerLayoutContent({ children }: Readonly<PractitionerLayoutProps>) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { data: stats } = usePractitionerStats()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-200",
      "bg-[var(--dashboard-bg)]"
    )}>
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Below navbar (z-40) with top padding for navbar */}
      <aside className={cn(
        "fixed left-0 top-0 h-full w-64 border-r shadow-xl z-40 transition-all lg:translate-x-0 pt-20 overflow-y-auto duration-200",
        "bg-[var(--dashboard-sidebar)] border-[var(--dashboard-sidebar-border)]",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Header */}
        <div className={cn(
          "p-6 border-b transition-colors duration-200",
          "border-[var(--dashboard-divider)]"
        )}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Image src='/LOGO.png' alt='Numinax' width={32} height={32} className='object-contain' />
              <div>
                <h1 className={cn(
                  "text-xl font-bold transition-colors duration-200",
                  "text-[var(--dashboard-text-primary)]"
                )}>Practitioner</h1>
                <p className={cn(
                  "text-xs transition-colors duration-200",
                  "text-[var(--dashboard-text-secondary)]"
                )}>Dashboard</p>
              </div>
            </div>
            <button 
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "lg:hidden p-1 rounded transition-colors",
                "text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-card-hover)]"
              )}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          
          {/* Client Cap Indicator */}
          {stats && (
            <div className={cn(
              "mt-4 p-3 rounded-lg transition-colors duration-200",
              isDark 
                ? "bg-purple-500/10 border border-purple-500/20" 
                : "bg-purple-100 border border-purple-200"
            )}>
              <div className="flex justify-between text-sm">
                <span className={cn(
                  "transition-colors duration-200",
                  isDark ? "text-purple-300" : "text-purple-700"
                )}>Active Clients</span>
                <span className={cn(
                  "font-semibold transition-colors duration-200",
                  "text-[var(--dashboard-text-primary)]"
                )}>
                  {stats.active_clients}/{stats.cap}
                </span>
              </div>
              <div className={cn(
                "mt-2 h-2 rounded-full overflow-hidden transition-colors duration-200",
                isDark ? "bg-slate-700" : "bg-purple-200"
              )}>
                <div 
                  className={cn(
                    "h-full rounded-full transition-all",
                    stats.active_clients >= stats.cap ? "bg-red-500" : "bg-purple-500"
                  )}
                  style={{ width: `${Math.min((stats.active_clients / stats.cap) * 100, 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== '/practitioner/dashboard' && pathname.startsWith(item.href))
            
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors group",
                  isActive 
                    ? isDark 
                      ? "bg-purple-500/20 text-purple-300" 
                      : "bg-purple-100 text-purple-700"
                    : "text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-card-hover)] hover:text-[var(--dashboard-text-primary)]"
                )}
              >
                <item.icon className={cn(
                  "h-5 w-5 transition-colors",
                  isActive 
                    ? isDark ? "text-purple-400" : "text-purple-600"
                    : "text-[var(--dashboard-text-muted)] group-hover:text-[var(--dashboard-text-secondary)]"
                )} />
                <span className="font-medium">{item.label}</span>
                {isActive && <ChevronRight className="h-4 w-4 ml-auto" />}
              </Link>
            )
          })}
        </nav>

        {/* Footer Links */}
        <div className={cn(
          "absolute bottom-0 left-0 right-0 p-4 border-t space-y-1 transition-colors duration-200",
          "border-[var(--dashboard-divider)] bg-[var(--dashboard-sidebar)]"
        )}>
          <Link
            href="/subject"
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
              "text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-card-hover)] hover:text-[var(--dashboard-text-primary)]"
            )}
          >
            <Home className="h-5 w-5 text-[var(--dashboard-text-muted)]" />
            <span className="font-medium">Back to App</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "lg:ml-64 min-h-screen pt-20 transition-colors duration-200",
        "bg-[var(--dashboard-bg)]"
      )}>
        {/* Mobile Header */}
        <header className={cn(
          "lg:hidden fixed top-20 left-0 right-0 z-30 border-b px-4 py-3 transition-colors duration-200",
          "bg-[var(--dashboard-sidebar)] border-[var(--dashboard-sidebar-border)]"
        )}>
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setSidebarOpen(true)}
              className={cn(
                "p-2 rounded-lg transition-colors",
                "text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-card-hover)]"
              )}
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex items-center gap-2">
              <Image src='/LOGO.png' alt='Numinax' width={24} height={24} className='object-contain' />
              <span className="font-semibold text-[var(--dashboard-text-primary)]">Practitioner</span>
            </div>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}

export default function PractitionerLayout({ children }: Readonly<PractitionerLayoutProps>) {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="numinax-practitioner-theme">
      <PractitionerLayoutContent>{children}</PractitionerLayoutContent>
    </ThemeProvider>
  )
}
