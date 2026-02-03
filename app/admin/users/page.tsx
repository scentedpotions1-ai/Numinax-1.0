'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  Users,
  Shield,
  Stethoscope,
  AlertCircle,
  Mail,
  Calendar
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface ProfileData {
  id: string
  email: string
  full_name: string | null
  created_at: string
  updated_at: string
  roles: string[]
}

export default function AdminUsersPage() {
  const [profiles, setProfiles] = useState<ProfileData[]>([])
  const [filteredProfiles, setFilteredProfiles] = useState<ProfileData[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    loadProfiles()
  }, [])

  useEffect(() => {
    filterProfiles()
  }, [searchTerm, roleFilter, profiles])

  const loadProfiles = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      // Get all profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, email, full_name, created_at, updated_at')
        .order('created_at', { ascending: false })

      if (profilesError) throw profilesError

      // Fetch roles for each profile
      const profilesWithRoles = await Promise.all(
        (profilesData || []).map(async (profile) => {
          const { data: roles } = await supabase
            .from('profile_roles')
            .select('role')
            .eq('profile_id', profile.id)
          
          return {
            ...profile,
            roles: (roles || []).map(r => r.role)
          }
        })
      )

      setProfiles(profilesWithRoles)
      setFilteredProfiles(profilesWithRoles)
    } catch (err: any) {
      console.error('Error loading profiles:', err)
      setError(err.message || 'Failed to load users')
    } finally {
      setIsLoading(false)
    }
  }

  const filterProfiles = () => {
    let filtered = profiles

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(p => p.roles.includes(roleFilter))
    }

    setFilteredProfiles(filtered)
  }

  const addRole = async (profileId: string, role: string) => {
    try {
      const { error } = await supabase
        .from('profile_roles')
        .insert({ profile_id: profileId, role })

      if (error) throw error
      loadProfiles()
    } catch (err: any) {
      alert(`Failed to add role: ${err.message}`)
    }
  }

  const removeRole = async (profileId: string, role: string) => {
    if (!confirm(`Are you sure you want to remove the ${role} role?`)) return
    
    try {
      const { error } = await supabase
        .from('profile_roles')
        .delete()
        .eq('profile_id', profileId)
        .eq('role', role)

      if (error) throw error
      loadProfiles()
    } catch (err: any) {
      alert(`Failed to remove role: ${err.message}`)
    }
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'bg-red-500/20 text-red-300 border-red-500/30'
      case 'admin':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30'
      case 'practitioner':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30'
      case 'founder':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
      default:
        return 'bg-[var(--dashboard-bg-secondary)] text-[var(--dashboard-text-secondary)]'
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-[var(--dashboard-text-secondary)]">Loading users...</p>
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
          <Button onClick={loadProfiles} className="mt-4">Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[var(--dashboard-card-border)] pb-6">
        <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)]">User Management</h1>
        <p className="text-[var(--dashboard-text-secondary)] mt-2">View and manage all registered users</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)]">{profiles.length}</div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">Total Users</p>
              </div>
              <Users className="h-8 w-8 text-cyan-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)]">
                  {profiles.filter(p => p.roles.includes('super_admin') || p.roles.includes('admin')).length}
                </div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">Admins</p>
              </div>
              <Shield className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)]">
                  {profiles.filter(p => p.roles.includes('practitioner')).length}
                </div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">Practitioners</p>
              </div>
              <Stethoscope className="h-8 w-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)]">
                  {profiles.filter(p => p.roles.includes('founder')).length}
                </div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">Founders</p>
              </div>
              <Shield className="h-8 w-8 text-cyan-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-[var(--dashboard-text-secondary)]" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)] placeholder:text-[var(--dashboard-text-secondary)]"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 bg-[var(--dashboard-input-bg)] border border-[var(--dashboard-input-border)] rounded-md text-[var(--dashboard-text-primary)]"
            >
              <option value="all">All Roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="practitioner">Practitioner</option>
              <option value="founder">Founder</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)]">Users ({filteredProfiles.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredProfiles.map((profile) => (
              <div 
                key={profile.id}
                className="p-4 bg-[var(--dashboard-bg-secondary)] rounded-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[var(--dashboard-bg-secondary)] flex items-center justify-center">
                      <Users className="h-6 w-6 text-[var(--dashboard-text-secondary)]" />
                    </div>
                    <div>
                      <div className="font-medium text-[var(--dashboard-text-primary)]">
                        {profile.full_name || 'No name set'}
                      </div>
                      <div className="text-sm text-[var(--dashboard-text-secondary)] flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {profile.email}
                      </div>
                      <div className="text-xs text-[var(--dashboard-text-muted)] flex items-center gap-1 mt-1">
                        <Calendar className="h-3 w-3" />
                        Joined: {new Date(profile.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 flex-wrap justify-end">
                    {profile.roles.map((role) => (
                      <Badge 
                        key={role}
                        className={`${getRoleBadgeColor(role)} cursor-pointer hover:opacity-80`}
                        onClick={() => removeRole(profile.id, role)}
                        title="Click to remove role"
                      >
                        {role}
                      </Badge>
                    ))}
                    {profile.roles.length === 0 && (
                      <Badge className="bg-[var(--dashboard-bg-secondary)] text-[var(--dashboard-text-secondary)]">No roles</Badge>
                    )}
                    
                    {/* Quick add role buttons */}
                    <div className="flex gap-1 ml-2">
                      {!profile.roles.includes('practitioner') && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => addRole(profile.id, 'practitioner')}
                          className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/20 text-xs"
                          title="Add practitioner role"
                        >
                          +Prac
                        </Button>
                      )}
                      {!profile.roles.includes('admin') && !profile.roles.includes('super_admin') && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => addRole(profile.id, 'admin')}
                          className="text-amber-400 hover:text-amber-300 hover:bg-amber-500/20 text-xs"
                          title="Add admin role"
                        >
                          +Admin
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {filteredProfiles.length === 0 && (
              <div className="text-center py-8 text-[var(--dashboard-text-muted)]">
                {searchTerm || roleFilter !== 'all' ? 'No users found matching your filters' : 'No users yet'}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}







