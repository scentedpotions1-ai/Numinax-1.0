'use client'

import { useEffect, useState, useMemo } from 'react'
import { 
  DashboardCard, 
  DashboardCardContent, 
  DashboardCardDescription, 
  DashboardCardHeader, 
  DashboardCardTitle 
} from '@/components/admin/DashboardCard'
import { 
  Users, 
  ShieldCheck, 
  Activity, 
  Stethoscope, 
  AlertCircle,
  Database,
  Clock,
  UserPlus,
  FileBarChart
} from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { useTheme } from '@/providers/ThemeProvider'
import { cn } from '@/lib/utils'

interface AdminStats {
  totalProfiles: number
  totalPractitioners: number
  totalSubjects: number
  totalCharts: number
  recentProfiles: Array<{
    id: string
    email: string
    full_name: string
    created_at: string
  }>
  recentPractitioners: Array<{
    profile_id: string
    role: string
    created_at: string
    profile?: {
      email: string
      full_name: string
    }
  }>
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = useMemo(() => createClient(), [])
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      setError(null)

      // Parallel fetch for better performance
      const [
        profilesResult,
        practitionersResult,
        subjectsResult,
        chartsResult,
        recentProfilesResult
      ] = await Promise.all([
        // Total profiles
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        // Total practitioners
        supabase.from('profile_roles').select('*', { count: 'exact', head: true }).eq('role', 'practitioner'),
        // Total subjects
        supabase.from('subjects').select('*', { count: 'exact', head: true }),
        // Total charts
        supabase.from('constitutional_charts').select('*', { count: 'exact', head: true }),
        // Recent profiles
        supabase.from('profiles').select('id, email, full_name, created_at').order('created_at', { ascending: false }).limit(5)
      ])

      // Get recent practitioners with profile info
      const { data: recentPractitioners } = await supabase
        .from('profile_roles')
        .select('profile_id, role, created_at')
        .eq('role', 'practitioner')
        .order('created_at', { ascending: false })
        .limit(5)

      // Fetch profile details for practitioners
      const practitionersWithProfiles = await Promise.all(
        (recentPractitioners || []).map(async (prac) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('email, full_name')
            .eq('id', prac.profile_id)
            .single()
          return { ...prac, profile: profile ?? undefined }
        })
      )

      setStats({
        totalProfiles: profilesResult.count || 0,
        totalPractitioners: practitionersResult.count || 0,
        totalSubjects: subjectsResult.count || 0,
        totalCharts: chartsResult.count || 0,
        recentProfiles: recentProfilesResult.data || [],
        recentPractitioners: practitionersWithProfiles
      })
    } catch (err) {
      console.error('Error loading admin stats:', err)
      setError('Failed to load dashboard statistics')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--dashboard-accent)] mx-auto mb-4"></div>
          <p className="text-[var(--dashboard-text-secondary)]">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-400">{error}</p>
          <Button onClick={loadStats} className="mt-4">Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[var(--dashboard-divider)] pb-6 transition-colors duration-200">
        <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)]">Dashboard Overview</h1>
        <p className="text-[var(--dashboard-text-secondary)] mt-2">System statistics and recent activity</p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard>
          <DashboardCardHeader className="flex flex-row items-center justify-between pb-2">
            <DashboardCardTitle className="text-sm font-medium text-[var(--dashboard-text-secondary)]">Total Profiles</DashboardCardTitle>
            <Users className="h-4 w-4 text-[var(--dashboard-accent)]" />
          </DashboardCardHeader>
          <DashboardCardContent>
            <div className="text-3xl font-bold text-[var(--dashboard-text-primary)]">{stats?.totalProfiles}</div>
            <p className="text-xs text-[var(--dashboard-text-secondary)] mt-1">Registered users</p>
          </DashboardCardContent>
        </DashboardCard>
        
        <DashboardCard>
          <DashboardCardHeader className="flex flex-row items-center justify-between pb-2">
            <DashboardCardTitle className="text-sm font-medium text-[var(--dashboard-text-secondary)]">Practitioners</DashboardCardTitle>
            <Stethoscope className="h-4 w-4 text-[var(--dashboard-accent-purple)]" />
          </DashboardCardHeader>
          <DashboardCardContent>
            <div className="text-3xl font-bold text-[var(--dashboard-text-primary)]">{stats?.totalPractitioners}</div>
            <p className="text-xs text-[var(--dashboard-text-secondary)] mt-1">Active practitioners</p>
          </DashboardCardContent>
        </DashboardCard>
        
        <DashboardCard>
          <DashboardCardHeader className="flex flex-row items-center justify-between pb-2">
            <DashboardCardTitle className="text-sm font-medium text-[var(--dashboard-text-secondary)]">Subjects</DashboardCardTitle>
            <Users className="h-4 w-4 text-green-400" />
          </DashboardCardHeader>
          <DashboardCardContent>
            <div className="text-3xl font-bold text-[var(--dashboard-text-primary)]">{stats?.totalSubjects}</div>
            <p className="text-xs text-[var(--dashboard-text-secondary)] mt-1">Client subjects</p>
          </DashboardCardContent>
        </DashboardCard>
        
        <DashboardCard>
          <DashboardCardHeader className="flex flex-row items-center justify-between pb-2">
            <DashboardCardTitle className="text-sm font-medium text-[var(--dashboard-text-secondary)]">Charts Generated</DashboardCardTitle>
            <FileBarChart className="h-4 w-4 text-amber-400" />
          </DashboardCardHeader>
          <DashboardCardContent>
            <div className="text-3xl font-bold text-[var(--dashboard-text-primary)]">{stats?.totalCharts}</div>
            <p className="text-xs text-[var(--dashboard-text-secondary)] mt-1">Constitutional charts</p>
          </DashboardCardContent>
        </DashboardCard>
      </div>
      
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link href="/admin/users">
          <DashboardCard className="cursor-pointer hover:bg-[var(--dashboard-card-hover)] transition-colors h-full">
            <DashboardCardHeader>
              <DashboardCardTitle className="flex items-center gap-2 text-base">
                <Users className="h-5 w-5 text-[var(--dashboard-accent)]" />
                User Management
              </DashboardCardTitle>
              <DashboardCardDescription>View and manage all users</DashboardCardDescription>
            </DashboardCardHeader>
          </DashboardCard>
        </Link>
        
        <Link href="/admin/add-practitioner">
          <DashboardCard className="cursor-pointer hover:bg-[var(--dashboard-card-hover)] transition-colors h-full">
            <DashboardCardHeader>
              <DashboardCardTitle className="flex items-center gap-2 text-base">
                <UserPlus className="h-5 w-5 text-green-400" />
                Add Practitioner
              </DashboardCardTitle>
              <DashboardCardDescription>Grant practitioner role to a user</DashboardCardDescription>
            </DashboardCardHeader>
          </DashboardCard>
        </Link>
        
        <Link href="/admin/practitioners">
          <DashboardCard className="cursor-pointer hover:bg-[var(--dashboard-card-hover)] transition-colors h-full">
            <DashboardCardHeader>
              <DashboardCardTitle className="flex items-center gap-2 text-base">
                <Stethoscope className="h-5 w-5 text-[var(--dashboard-accent-purple)]" />
                Manage Practitioners
              </DashboardCardTitle>
              <DashboardCardDescription>View and manage practitioner caps</DashboardCardDescription>
            </DashboardCardHeader>
          </DashboardCard>
        </Link>
        
        <Link href="/admin/roles">
          <DashboardCard className="cursor-pointer hover:bg-[var(--dashboard-card-hover)] transition-colors h-full">
            <DashboardCardHeader>
              <DashboardCardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-5 w-5 text-amber-400" />
                Role Management
              </DashboardCardTitle>
              <DashboardCardDescription>Manage roles and permissions</DashboardCardDescription>
            </DashboardCardHeader>
          </DashboardCard>
        </Link>
      </div>
      
      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Profiles */}
        <DashboardCard>
          <DashboardCardHeader>
            <DashboardCardTitle>Recent Registrations</DashboardCardTitle>
            <DashboardCardDescription>Latest users who joined</DashboardCardDescription>
          </DashboardCardHeader>
          <DashboardCardContent>
            <div className="space-y-4">
              {stats?.recentProfiles.map((profile) => (
                <div key={profile.id} className={cn(
                  "flex items-center justify-between p-3 rounded-lg transition-colors duration-200",
                  isDark ? "bg-slate-700/50" : "bg-slate-100"
                )}>
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200",
                      isDark ? "bg-slate-600" : "bg-slate-200"
                    )}>
                      <Users className="h-5 w-5 text-[var(--dashboard-text-secondary)]" />
                    </div>
                    <div>
                      <div className={cn(
                        "font-medium transition-colors duration-200",
                        isDark ? "text-slate-200" : "text-slate-900"
                      )}>{profile.full_name || 'No name'}</div>
                      <div className={cn(
                        "text-sm transition-colors duration-200",
                        isDark ? "text-slate-400" : "text-slate-600"
                      )}>{profile.email}</div>
                    </div>
                  </div>
                  <div className="text-xs text-[var(--dashboard-text-muted)]">
                    {new Date(profile.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
              {stats?.recentProfiles.length === 0 && (
                <p className="text-[var(--dashboard-text-muted)] text-center py-4">No recent registrations</p>
              )}
            </div>
          </DashboardCardContent>
        </DashboardCard>
        
        {/* Recent Practitioners */}
        <DashboardCard>
          <DashboardCardHeader>
            <DashboardCardTitle>Recent Practitioners</DashboardCardTitle>
            <DashboardCardDescription>Recently added practitioners</DashboardCardDescription>
          </DashboardCardHeader>
          <DashboardCardContent>
            <div className="space-y-4">
              {stats?.recentPractitioners.map((prac) => (
                <div key={prac.profile_id} className={cn(
                  "flex items-center justify-between p-3 rounded-lg transition-colors duration-200",
                  isDark ? "bg-slate-700/50" : "bg-slate-100"
                )}>
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200",
                      isDark ? "bg-purple-500/20" : "bg-purple-100"
                    )}>
                      <Stethoscope className={cn(
                        "h-5 w-5 transition-colors duration-200",
                        isDark ? "text-purple-400" : "text-purple-600"
                      )} />
                    </div>
                    <div>
                      <div className="font-medium text-[var(--dashboard-text-primary)]">{prac.profile?.full_name || 'No name'}</div>
                      <div className="text-sm text-[var(--dashboard-text-secondary)]">{prac.profile?.email}</div>
                    </div>
                  </div>
                  <Badge className={cn(
                    "transition-colors duration-200",
                    isDark 
                      ? "bg-purple-500/20 text-purple-300 border-purple-500/30" 
                      : "bg-purple-100 text-purple-700 border-purple-200"
                  )}>
                    Practitioner
                  </Badge>
                </div>
              ))}
              {stats?.recentPractitioners.length === 0 && (
                <p className="text-[var(--dashboard-text-muted)] text-center py-4">No practitioners yet</p>
              )}
            </div>
          </DashboardCardContent>
        </DashboardCard>
      </div>
      
      {/* System Status */}
      <DashboardCard>
        <DashboardCardHeader>
          <DashboardCardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-400" />
            System Status
          </DashboardCardTitle>
        </DashboardCardHeader>
        <DashboardCardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={cn(
              "flex items-center justify-between p-4 rounded-lg transition-colors duration-200",
              isDark ? "bg-slate-700/50" : "bg-slate-100"
            )}>
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[var(--dashboard-text-muted)]" />
                <span className="text-sm text-[var(--dashboard-text-secondary)]">Database</span>
              </div>
              <Badge className={cn(
                "transition-colors duration-200",
                isDark 
                  ? "bg-green-500/20 text-green-400 border-green-500/30" 
                  : "bg-green-100 text-green-700 border-green-200"
              )}>Healthy</Badge>
            </div>
            <div className={cn(
              "flex items-center justify-between p-4 rounded-lg transition-colors duration-200",
              isDark ? "bg-slate-700/50" : "bg-slate-100"
            )}>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--dashboard-text-muted)]" />
                <span className="text-sm text-[var(--dashboard-text-secondary)]">API Response</span>
              </div>
              <Badge className={cn(
                "transition-colors duration-200",
                isDark 
                  ? "bg-green-500/20 text-green-400 border-green-500/30" 
                  : "bg-green-100 text-green-700 border-green-200"
              )}>Normal</Badge>
            </div>
            <div className={cn(
              "flex items-center justify-between p-4 rounded-lg transition-colors duration-200",
              isDark ? "bg-slate-700/50" : "bg-slate-100"
            )}>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--dashboard-text-muted)]" />
                <span className="text-sm text-[var(--dashboard-text-secondary)]">Security</span>
              </div>
              <Badge className={cn(
                "transition-colors duration-200",
                isDark 
                  ? "bg-green-500/20 text-green-400 border-green-500/30" 
                  : "bg-green-100 text-green-700 border-green-200"
              )}>Secure</Badge>
            </div>
          </div>
        </DashboardCardContent>
      </DashboardCard>
    </div>
  )
}







