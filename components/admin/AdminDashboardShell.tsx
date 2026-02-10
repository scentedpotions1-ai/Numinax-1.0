'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Users, 
  Shield, 
  UserCheck, 
  Activity, 
  Bug,
  Home,
  FileBarChart,
  UsersRound,
  Mail,
  ClipboardList,
  UserPlus,
  LucideIcon
} from 'lucide-react'
import { ThemeProvider, useTheme } from '@/providers/ThemeProvider'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  icon: LucideIcon
  label: string
}

const mainNavItems: NavItem[] = [
  { href: '/admin', icon: LayoutDashboard, label: 'Overview' },
  { href: '/admin/users', icon: Users, label: 'Users' },
  { href: '/admin/practitioners', icon: UserCheck, label: 'Practitioners' },
  { href: '/admin/add-user', icon: UserPlus, label: 'Add User' },
  { href: '/admin/add-practitioner', icon: UserPlus, label: 'Add Practitioner' },
  { href: '/admin/subjects', icon: UsersRound, label: 'Subjects' },
  { href: '/admin/charts', icon: FileBarChart, label: 'Charts Explorer' },
  { href: '/admin/reports', icon: Mail, label: 'Reports & Email' },
]

const systemNavItems: NavItem[] = [
  { href: '/admin/audit', icon: ClipboardList, label: 'Audit Log' },
  { href: '/admin/roles', icon: Shield, label: 'Roles' },
  { href: '/admin/system', icon: Activity, label: 'System' },
  { href: '/admin/debug', icon: Bug, label: 'Debug' },
]

function AdminShellContent({ children }: Readonly<{ children: ReactNode }>) {
  const { theme } = useTheme()
  const pathname = usePathname()
  const isDark = theme === 'dark'

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-200",
      isDark ? "bg-[var(--dashboard-bg)]" : "bg-[var(--dashboard-bg)]"
    )}>
      {/* Sidebar Navigation - Fixed below navbar */}
      <aside className={cn(
        "fixed left-0 top-0 h-full w-64 border-r shadow-xl z-40 overflow-y-auto pt-20 transition-colors duration-200",
        isDark 
          ? "bg-[var(--dashboard-sidebar)] border-[var(--dashboard-sidebar-border)]" 
          : "bg-[var(--dashboard-sidebar)] border-[var(--dashboard-sidebar-border)]"
      )}>
        {/* Header */}
        <div className={cn(
          "p-6 border-b transition-colors duration-200",
          isDark ? "border-[var(--dashboard-divider)]" : "border-[var(--dashboard-divider)]"
        )}>
          <div className="flex items-center gap-3 mb-2">
            <Image src='/LOGO.png' alt='Numinax' width={32} height={32} className='object-contain' />
            <h1 className={cn(
              "text-xl font-bold transition-colors duration-200",
              isDark ? "text-[var(--dashboard-text-primary)]" : "text-[var(--dashboard-text-primary)]"
            )}>Super Admin</h1>
          </div>
          <p className={cn(
            "text-sm mt-1 transition-colors duration-200",
            isDark ? "text-[var(--dashboard-text-secondary)]" : "text-[var(--dashboard-text-secondary)]"
          )}>Management Console</p>
        </div>

        {/* Main Navigation */}
        <nav className="p-4 space-y-1">
          <p className={cn(
            "px-4 text-xs font-semibold uppercase tracking-wider mb-2 transition-colors duration-200",
            isDark ? "text-[var(--dashboard-text-muted)]" : "text-[var(--dashboard-text-muted)]"
          )}>Main</p>
          {mainNavItems.map((item) => (
            (() => {
              const isActive = pathname === item.href
              return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors group",
                isActive
                  ? "bg-[var(--dashboard-card-hover)] text-[var(--dashboard-text-primary)]"
                  : "text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-card-hover)] hover:text-[var(--dashboard-text-primary)]"
              )}
            >
              <item.icon className={cn(
                "h-5 w-5 transition-colors",
                isActive
                  ? "text-[var(--dashboard-accent)]"
                  : "text-[var(--dashboard-text-muted)] group-hover:text-[var(--dashboard-accent)]"
              )} />
              <span className="font-medium text-sm">{item.label}</span>
            </Link>
              )
            })()
          ))}
        </nav>

        {/* System Navigation */}
        <nav className="p-4 pt-0 space-y-1">
          <p className={cn(
            "px-4 text-xs font-semibold uppercase tracking-wider mb-2 transition-colors duration-200",
            isDark ? "text-[var(--dashboard-text-muted)]" : "text-[var(--dashboard-text-muted)]"
          )}>System</p>
          {systemNavItems.map((item) => (
            (() => {
              const isActive = pathname === item.href
              return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors group",
                isActive
                  ? "bg-[var(--dashboard-card-hover)] text-[var(--dashboard-text-primary)]"
                  : "text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-card-hover)] hover:text-[var(--dashboard-text-primary)]"
              )}
            >
              <item.icon className={cn(
                "h-5 w-5 transition-colors",
                isActive
                  ? "text-[var(--dashboard-accent)]"
                  : "text-[var(--dashboard-text-muted)] group-hover:text-[var(--dashboard-accent)]"
              )} />
              <span className="font-medium text-sm">{item.label}</span>
            </Link>
              )
            })()
          ))}
        </nav>

        {/* Footer Links */}
        <div className={cn(
          "absolute bottom-0 left-0 right-0 p-4 border-t space-y-1 transition-colors duration-200",
          isDark 
            ? "border-[var(--dashboard-divider)] bg-[var(--dashboard-sidebar)]" 
            : "border-[var(--dashboard-divider)] bg-[var(--dashboard-sidebar)]"
        )}>
          <Link
            href="/subject"
            className={cn(
              "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors",
              isDark 
                ? "text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-card-hover)] hover:text-[var(--dashboard-text-primary)]" 
                : "text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-card-hover)] hover:text-[var(--dashboard-text-primary)]"
            )}
          >
            <Home className={cn(
              "h-5 w-5 transition-colors",
              isDark ? "text-[var(--dashboard-text-muted)]" : "text-[var(--dashboard-text-muted)]"
            )} />
            <span className="font-medium text-sm">Back to App</span>
          </Link>
        </div>
      </aside>

      {/* Main Content - with left margin to account for sidebar */}
      <main className={cn(
        "ml-64 min-h-screen transition-colors duration-200",
        isDark ? "bg-[var(--dashboard-bg)]" : "bg-[var(--dashboard-bg)]"
      )}>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}

export function AdminDashboardShell({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="numinax-admin-theme">
      <AdminShellContent>{children}</AdminShellContent>
    </ThemeProvider>
  )
}
