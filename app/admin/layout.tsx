import { ReactNode } from 'react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { 
  LayoutDashboard, 
  Users, 
  Shield, 
  UserCheck, 
  Activity, 
  Bug,
  Home,
  LogOut
} from 'lucide-react'

export default async function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  const supabase = await createClient()
  
  // Check authentication
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }
  
  // Check if user has admin role
  const { data: userRoles } = await supabase
    .from('user_roles')
    .select(`
      roles (
        name
      )
    `)
    .eq('user_id', user.id)
  
  const hasAdminRole = userRoles?.some((ur: any) => 
    ur.roles.name === 'admin' || ur.roles.name === 'super_admin'
  )
  
  if (!hasAdminRole) {
    redirect('/dashboard')
  }

  const navItems = [
    { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/admin/users', icon: Users, label: 'Users' },
    { href: '/admin/roles', icon: Shield, label: 'Roles' },
    { href: '/admin/practitioners', icon: UserCheck, label: 'Practitioners' },
    { href: '/admin/system', icon: Activity, label: 'System' },
    { href: '/admin/debug', icon: Bug, label: 'Debug' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar Navigation */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <Image src='/LOGO.png' alt='Numinax' width={32} height={32} className='object-contain' />
            <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
          </div>
          <p className="text-sm text-gray-500 mt-1">Management Console</p>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors group"
            >
              <item.icon className="h-5 w-5 text-gray-500 group-hover:text-blue-600" />
              <span className="font-medium text-gray-700">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Footer Links */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Home className="h-5 w-5 text-gray-500" />
            <span className="font-medium text-gray-700">Back to App</span>
          </Link>
          <Link
            href="/api/auth/logout"
            className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
          >
            <LogOut className="h-5 w-5 text-gray-500" />
            <span className="font-medium text-gray-700">Logout</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 min-h-screen">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}







