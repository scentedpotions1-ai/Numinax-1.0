import { ReactNode } from 'react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AdminDashboardShell } from '@/components/admin/AdminDashboardShell'

export default async function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  const supabase = await createClient()
  
  // Check authentication
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }
  
  // Check if user has admin role
  const { data: userRoles } = await supabase
    .from('profile_roles')
    .select('role')
    .eq('profile_id', user.id)
  
  const hasAdminRole = userRoles?.some((ur: any) => 
    ur.role === 'admin' || ur.role === 'super_admin'
  )
  
  if (!hasAdminRole) {
    redirect('/dashboard')
  }

  return (
    <AdminDashboardShell>
      {children}
    </AdminDashboardShell>
  )
}







