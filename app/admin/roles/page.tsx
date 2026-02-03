'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Shield, 
  Users, 
  Stethoscope,
  Crown,
  AlertCircle
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface RoleStats {
  role: string
  count: number
  users: Array<{
    profile_id: string
    email: string
    full_name: string | null
  }>
}

const ROLE_CONFIG = {
  super_admin: {
    label: 'Super Admin',
    description: 'Full system access with all permissions',
    icon: Crown,
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/30'
  },
  admin: {
    label: 'Admin',
    description: 'Administrative access to manage users and settings',
    icon: Shield,
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/20',
    borderColor: 'border-amber-500/30'
  },
  practitioner: {
    label: 'Practitioner',
    description: 'Access to practitioner dashboard and client management',
    icon: Stethoscope,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-500/30'
  },
  founder: {
    label: 'Founder',
    description: 'Early supporter with special benefits',
    icon: Crown,
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/20',
    borderColor: 'border-cyan-500/30'
  },
  parent: {
    label: 'Parent',
    description: 'Access to manage dependent subjects',
    icon: Users,
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/30'
  }
}

export default function AdminRolesPage() {
  const [roleStats, setRoleStats] = useState<RoleStats[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedRole, setExpandedRole] = useState<string | null>(null)
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    loadRoleStats()
  }, [])

  const loadRoleStats = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      // Get all role assignments
      const { data: roleAssignments, error: rolesError } = await supabase
        .from('profile_roles')
        .select('profile_id, role')
        .order('role')

      if (rolesError) throw rolesError

      // Group by role and fetch user details
      const roleGroups: Record<string, string[]> = {}
      for (const assignment of roleAssignments || []) {
        if (!roleGroups[assignment.role]) {
          roleGroups[assignment.role] = []
        }
        roleGroups[assignment.role].push(assignment.profile_id)
      }

      // Fetch user details for each role
      const stats: RoleStats[] = await Promise.all(
        Object.entries(roleGroups).map(async ([role, profileIds]) => {
          const { data: profiles } = await supabase
            .from('profiles')
            .select('id, email, full_name')
            .in('id', profileIds)

          return {
            role,
            count: profileIds.length,
            users: (profiles || []).map(p => ({
              profile_id: p.id,
              email: p.email,
              full_name: p.full_name
            }))
          }
        })
      )

      // Sort by role name
      stats.sort((a, b) => a.role.localeCompare(b.role))
      setRoleStats(stats)
    } catch (err: any) {
      console.error('Error loading roles:', err)
      setError(err.message || 'Failed to load role statistics')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-[var(--dashboard-text-secondary)]">Loading roles...</p>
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
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[var(--dashboard-card-border)] pb-6">
        <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)]">Role Management</h1>
        <p className="text-[var(--dashboard-text-secondary)] mt-2">View and manage system roles</p>
      </div>

      {/* Role Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(ROLE_CONFIG).map(([roleKey, config]) => {
          const stats = roleStats.find(r => r.role === roleKey)
          const Icon = config.icon
          
          return (
            <Card 
              key={roleKey}
              className={`bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)] cursor-pointer transition-all ${
                expandedRole === roleKey ? 'ring-2 ring-cyan-500' : 'hover:bg-slate-750'
              }`}
              onClick={() => setExpandedRole(expandedRole === roleKey ? null : roleKey)}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-lg ${config.bgColor}`}>
                    <Icon className={`h-6 w-6 ${config.color}`} />
                  </div>
                  <Badge className={`${config.bgColor} ${config.color} ${config.borderColor}`}>
                    {stats?.count || 0} users
                  </Badge>
                </div>
                <CardTitle className="text-[var(--dashboard-text-primary)] mt-4">{config.label}</CardTitle>
                <CardDescription className="text-[var(--dashboard-text-secondary)]">
                  {config.description}
                </CardDescription>
              </CardHeader>
              
              {expandedRole === roleKey && stats && stats.users.length > 0 && (
                <CardContent>
                  <div className="border-t border-[var(--dashboard-card-border)] pt-4 space-y-2">
                    <p className="text-xs text-[var(--dashboard-text-muted)] uppercase tracking-wider mb-3">Users with this role</p>
                    {stats.users.slice(0, 5).map((user) => (
                      <div key={user.profile_id} className="flex items-center gap-2 text-sm">
                        <div className="w-6 h-6 rounded-full bg-[var(--dashboard-input-bg)] flex items-center justify-center">
                          <Users className="h-3 w-3 text-[var(--dashboard-text-secondary)]" />
                        </div>
                        <span className="text-[var(--dashboard-text-primary)]">{user.full_name || 'No name'}</span>
                        <span className="text-[var(--dashboard-text-muted)]">({user.email})</span>
                      </div>
                    ))}
                    {stats.users.length > 5 && (
                      <p className="text-xs text-[var(--dashboard-text-muted)] mt-2">
                        +{stats.users.length - 5} more users
                      </p>
                    )}
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>

      {/* All Role Assignments */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)]">All Role Assignments</CardTitle>
          <CardDescription className="text-[var(--dashboard-text-secondary)]">
            Complete list of users by role
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {roleStats.map((stat) => {
              const config = ROLE_CONFIG[stat.role as keyof typeof ROLE_CONFIG] || {
                label: stat.role,
                color: 'text-[var(--dashboard-text-secondary)]',
                bgColor: 'bg-[var(--dashboard-bg-secondary)]',
                borderColor: 'border-[var(--dashboard-input-border)]'
              }
              
              return (
                <div key={stat.role}>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={`${config.bgColor} ${config.color} ${config.borderColor}`}>
                      {config.label || stat.role}
                    </Badge>
                    <span className="text-[var(--dashboard-text-muted)] text-sm">({stat.count} users)</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {stat.users.map((user) => (
                      <div 
                        key={user.profile_id}
                        className="p-2 bg-[var(--dashboard-bg-secondary)] rounded text-sm"
                      >
                        <div className="text-[var(--dashboard-text-primary)]">{user.full_name || 'No name'}</div>
                        <div className="text-[var(--dashboard-text-secondary)] text-xs">{user.email}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
            
            {roleStats.length === 0 && (
              <p className="text-[var(--dashboard-text-muted)] text-center py-4">No role assignments found</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}







