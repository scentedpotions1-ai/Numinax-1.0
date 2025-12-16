import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Users, 
  ShieldCheck, 
  Activity, 
  Stethoscope, 
  TrendingUp, 

  AlertCircle,
  Database,
  Clock,
  DollarSign
} from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'

async function getAdminStats() {
  const supabase = await createClient()
  
  console.log('🔍 Fetching admin stats...')
  
  // Get total users
  const { count: totalUsers, error: totalUsersError } = await supabase
    .from('user_profile')
    .select('*', { count: 'exact', head: true })
  
  console.log('👥 Total users:', totalUsers, totalUsersError ? `Error: ${totalUsersError.message}` : '')
  
  // Get active users (logged in last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  
  const { count: activeUsers, error: activeUsersError } = await supabase
    .from('user_profile')
    .select('*', { count: 'exact', head: true })
    .gte('last_login', thirtyDaysAgo.toISOString())
  
  console.log('✅ Active users:', activeUsers, activeUsersError ? `Error: ${activeUsersError.message}` : '')
  
  // Get practitioners count
  const { count: practitionersCount, error: practitionersError } = await supabase
    .from('user_roles')
    .select('*, roles!inner(*)', { count: 'exact', head: true })
    .eq('roles.name', 'practitioner')
  
  console.log('🩺 Practitioners:', practitionersCount, practitionersError ? `Error: ${practitionersError.message}` : '')
  
  // Get locked accounts
  const { count: lockedAccounts, error: lockedError } = await supabase
    .from('user_profile')
    .select('*', { count: 'exact', head: true })
    .eq('is_locked', true)
  
  console.log('🔒 Locked accounts:', lockedAccounts, lockedError ? `Error: ${lockedError.message}` : '')
  
  // Get subscription breakdown
  const { data: subscriptions, error: subscriptionsError } = await supabase
    .from('user_profile')
    .select('subscription_tier')
  
  console.log('💰 Subscriptions:', subscriptions?.length, subscriptionsError ? `Error: ${subscriptionsError.message}` : '')
  
  const subBreakdown = subscriptions?.reduce((acc, user) => {
    acc[user.subscription_tier] = (acc[user.subscription_tier] || 0) + 1
    return acc
  }, {} as Record<string, number>)
  
  // Get recent registrations (last 7 days)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  
  const { count: recentRegistrations } = await supabase
    .from('user_profile')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', sevenDaysAgo.toISOString())

  // Get total calculations
  const { data: calcData } = await supabase
    .from('user_profile')
    .select('calculations_used')
  
  const totalCalculations = calcData?.reduce((sum, u) => sum + (u.calculations_used || 0), 0) || 0

  return {
    totalUsers: totalUsers || 0,
    activeUsers: activeUsers || 0,
    practitionersCount: practitionersCount || 0,
    lockedAccounts: lockedAccounts || 0,
    subscriptions: subBreakdown || {},
    recentRegistrations: recentRegistrations || 0,
    totalCalculations
  }
}

async function getRecentActivity() {
  const supabase = await createClient()
  
  const { data: recentUsers } = await supabase
    .from('user_profile')
    .select(`
      id,
      user_id,
      created_at,
      last_login,
      subscription_tier,
      is_locked
    `)
    .order('created_at', { ascending: false })
    .limit(5)
  
  const usersWithPerson = await Promise.all(
    (recentUsers || []).map(async (user) => {
      const { data: person } = await supabase
        .from('person_profile')
        .select('full_name')
        .eq('user_id', user.user_id)
        .single()
      
      return {
        ...user,
        full_name: person?.full_name || 'Unknown'
      }
    })
  )
  
  return usersWithPerson
}

export default async function AdminDashboard() {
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
  
  const stats = await getAdminStats()
  const recentActivity = await getRecentActivity()
  
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-gray-200 pb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Overview of system statistics and recent activity</p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-gray-900 text-sm font-medium text-gray-900">Total Users</CardTitle>
              <Users className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.totalUsers}</div>
              <p className="text-xs text-gray-600 mt-1">
                +{stats.recentRegistrations} this week
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-gray-900 text-sm font-medium text-gray-900">Active Users</CardTitle>
              <Activity className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.activeUsers}</div>
              <p className="text-xs text-gray-600 mt-1">
                Last 30 days
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-gray-900 text-sm font-medium text-gray-900">Practitioners</CardTitle>
              <Stethoscope className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.practitionersCount}</div>
              <p className="text-xs text-gray-600 mt-1">
                Active practitioners
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-gray-900 text-sm font-medium text-gray-900">Calculations</CardTitle>
              <TrendingUp className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.totalCalculations}</div>
              <p className="text-xs text-gray-600 mt-1">
                Total processed
              </p>
            </CardContent>
          </Card>
        </div>
        
        {/* Subscription Breakdown & Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-gray-900 flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Subscription Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(stats.subscriptions).map(([tier, count]) => (
                  <div key={tier} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant={tier === 'free' ? 'outline' : 'default'}>
                        {tier.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="text-2xl font-bold text-gray-900">{count}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-gray-900 flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                System Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.lockedAccounts > 0 && (
                  <div className="flex items-center justify-between p-3 bg-destructive/10 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-destructive" />
                      <span className="text-sm text-gray-700">Locked Accounts</span>
                    </div>
                    <Badge variant="destructive">{stats.lockedAccounts}</Badge>
                  </div>
                )}
                <div className="flex items-center justify-between p-3 bg-gray-100 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm text-gray-700">System Status</span>
                  </div>
                  <Badge variant="outline" className="bg-green-500/10 text-green-500">Healthy</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link href="/admin/users">
            <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
              <CardHeader>
                <CardTitle className="text-gray-900 flex items-center gap-2 text-base">
                  <Users className="h-5 w-5" />
                  User Management
                </CardTitle>
                <CardDescription className="text-gray-600">View and manage all users</CardDescription>
              </CardHeader>
            </Card>
          </Link>
          
          <Link href="/admin/roles">
            <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
              <CardHeader>
                <CardTitle className="text-gray-900 flex items-center gap-2 text-base">
                  <ShieldCheck className="h-5 w-5" />
                  Role Management
                </CardTitle>
                <CardDescription className="text-gray-600">Manage roles and permissions</CardDescription>
              </CardHeader>
            </Card>
          </Link>
          
          <Link href="/admin/practitioners">
            <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
              <CardHeader>
                <CardTitle className="text-gray-900 flex items-center gap-2 text-base">
                  <Stethoscope className="h-5 w-5" />
                  Practitioners
                </CardTitle>
                <CardDescription className="text-gray-600">Verify and manage practitioners</CardDescription>
              </CardHeader>
            </Card>
          </Link>
          
          <Link href="/admin/system">
            <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
              <CardHeader>
                <CardTitle className="text-gray-900 flex items-center gap-2 text-base">
                  <Database className="h-5 w-5" />
                  System Monitor
                </CardTitle>
                <CardDescription className="text-gray-600">Database and API metrics</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>
        
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-gray-900">Recent User Registrations</CardTitle>
            <CardDescription className="text-gray-600">Latest users who joined the platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{user.full_name}</div>
                      <div className="text-sm text-gray-600">
                        Joined {new Date(user.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={user.subscription_tier === 'free' ? 'outline' : 'default'}>
                      {user.subscription_tier}
                    </Badge>
                    {user.is_locked && (
                      <Badge variant="destructive">Locked</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
    </div>
  )
}







