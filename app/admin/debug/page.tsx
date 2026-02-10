'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Bug, RefreshCw, User, Shield, FileText, Database, Search, AlertTriangle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface DebugUser {
  id: string
  email: string
  full_name: string | null
  roles: string[]
  has_profile: boolean
  subject_count: number
  chart_count: number
}

export default function AdminDebugPage() {
  const [searchEmail, setSearchEmail] = useState('')
  const [debugUser, setDebugUser] = useState<DebugUser | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [orphanedRoles, setOrphanedRoles] = useState<any[]>([])
  const [profilesWithoutAuth, setProfilesWithoutAuth] = useState<any[]>([])
  const supabase = useMemo(() => createClient(), [])

  const searchUser = async () => {
    if (!searchEmail) return
    setIsLoading(true)
    setDebugUser(null)

    try {
      // Get profile by email
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, email, full_name')
        .eq('email', searchEmail)
        .single()

      if (!profile) {
        alert('User not found in profiles table')
        setIsLoading(false)
        return
      }

      // Get roles
      const { data: roles } = await supabase
        .from('profile_roles')
        .select('role')
        .eq('profile_id', profile.id)

      // Get subject count
      const { count: subjectCount } = await supabase
        .from('subjects')
        .select('*', { count: 'exact', head: true })
        .or(`owner_profile_id.eq.${profile.id},created_by.eq.${profile.id}`)

      // Get chart count via subjects
      const { data: userSubjects } = await supabase
        .from('subjects')
        .select('id')
        .or(`owner_profile_id.eq.${profile.id},created_by.eq.${profile.id}`)
      
      let chartCount = 0
      if (userSubjects && userSubjects.length > 0) {
        const subjectIds = userSubjects.map(s => s.id)
        const { count } = await supabase
          .from('constitutional_charts')
          .select('*', { count: 'exact', head: true })
          .in('subject_id', subjectIds)
        chartCount = count || 0
      }

      setDebugUser({
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        roles: roles?.map(r => r.role) || [],
        has_profile: true,
        subject_count: subjectCount || 0,
        chart_count: chartCount
      })
    } catch (err) { 
      console.error('Error:', err) 
      alert('Error searching user')
    }
    finally { setIsLoading(false) }
  }

  const runDiagnostics = async () => {
    setIsLoading(true)
    try {
      // Check for orphaned roles (profile_roles without matching profile)
      const { data: allRoles } = await supabase
        .from('profile_roles')
        .select('profile_id, role')

      const { data: allProfiles } = await supabase
        .from('profiles')
        .select('id')

      const profileIds = new Set(allProfiles?.map(p => p.id) || [])
      const orphaned = allRoles?.filter(r => !profileIds.has(r.profile_id)) || []
      setOrphanedRoles(orphaned)

    } catch (err) { console.error('Error:', err) }
    finally { setIsLoading(false) }
  }

  const addRole = async (role: string) => {
    if (!debugUser) return
    try {
      await supabase.from('profile_roles').insert({ profile_id: debugUser.id, role })
      setDebugUser({ ...debugUser, roles: [...debugUser.roles, role] })
    } catch (err) { console.error('Error:', err) }
  }

  const removeRole = async (role: string) => {
    if (!debugUser) return
    try {
      await supabase.from('profile_roles').delete().eq('profile_id', debugUser.id).eq('role', role)
      setDebugUser({ ...debugUser, roles: debugUser.roles.filter(r => r !== role) })
    } catch (err) { console.error('Error:', err) }
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--dashboard-card-border)] pb-6">
        <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)] flex items-center gap-2">
          <Bug className="h-8 w-8 text-amber-400" />
          Debug Tools
        </h1>
        <p className="text-[var(--dashboard-text-secondary)] mt-2">Advanced debugging and diagnostics for admins</p>
      </div>

      {/* User Lookup */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)] flex items-center gap-2">
            <Search className="h-5 w-5 text-cyan-400" />
            User Lookup
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-6">
            <input
              type="email"
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              placeholder="Enter user email..."
              className="flex-1 px-4 py-2 bg-[var(--dashboard-input-bg)] border border-[var(--dashboard-input-border)] rounded-lg text-[var(--dashboard-text-primary)] placeholder:text-[var(--dashboard-text-secondary)]"
              onKeyDown={(e) => e.key === 'Enter' && searchUser()}
            />
            <Button onClick={searchUser} disabled={isLoading} className="bg-cyan-600 hover:bg-cyan-700">
              Search
            </Button>
          </div>

          {debugUser && (
            <div className="space-y-4 p-4 bg-[var(--dashboard-bg-secondary)] rounded-lg">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 bg-[var(--dashboard-bg-secondary)] rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-[var(--dashboard-text-secondary)]" />
                </div>
                <div>
                  <div className="text-lg font-bold text-[var(--dashboard-text-primary)]">{debugUser.full_name || 'No Name'}</div>
                  <div className="text-sm text-[var(--dashboard-text-secondary)]">{debugUser.email}</div>
                  <div className="text-xs text-[var(--dashboard-text-muted)] font-mono">{debugUser.id}</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="p-3 bg-[var(--dashboard-card)] rounded-lg text-center">
                  <div className="text-2xl font-bold text-cyan-400">{debugUser.subject_count}</div>
                  <div className="text-xs text-[var(--dashboard-text-secondary)]">Subjects</div>
                </div>
                <div className="p-3 bg-[var(--dashboard-card)] rounded-lg text-center">
                  <div className="text-2xl font-bold text-purple-400">{debugUser.chart_count}</div>
                  <div className="text-xs text-[var(--dashboard-text-secondary)]">Charts</div>
                </div>
                <div className="p-3 bg-[var(--dashboard-card)] rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-400">{debugUser.roles.length}</div>
                  <div className="text-xs text-[var(--dashboard-text-secondary)]">Roles</div>
                </div>
              </div>

              <div className="mt-4">
                <div className="text-sm text-[var(--dashboard-text-secondary)] mb-2">Current Roles:</div>
                <div className="flex flex-wrap gap-2">
                  {debugUser.roles.length > 0 ? debugUser.roles.map((role) => (
                    <Badge key={role} className="bg-cyan-500/20 text-cyan-400 cursor-pointer hover:bg-red-500/20 hover:text-red-400" onClick={() => removeRole(role)}>
                      {role} ✕
                    </Badge>
                  )) : <span className="text-[var(--dashboard-text-muted)]">No roles assigned</span>}
                </div>
              </div>

              <div className="mt-4">
                <div className="text-sm text-[var(--dashboard-text-secondary)] mb-2">Quick Add Role:</div>
                <div className="flex flex-wrap gap-2">
                  {['super_admin', 'admin', 'practitioner', 'founder', 'parent'].filter(r => !debugUser.roles.includes(r)).map((role) => (
                    <Button key={role} size="sm" variant="outline" className="border-[var(--dashboard-input-border)] text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-input-bg)]" onClick={() => addRole(role)}>
                      + {role}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Diagnostics */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-[var(--dashboard-text-primary)] flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
            System Diagnostics
          </CardTitle>
          <Button onClick={runDiagnostics} disabled={isLoading} variant="outline" className="border-[var(--dashboard-input-border)] text-[var(--dashboard-text-secondary)]">
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Run Diagnostics
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-[var(--dashboard-bg-secondary)] rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[var(--dashboard-text-secondary)]">Orphaned Roles</span>
                <Badge className={orphanedRoles.length === 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                  {orphanedRoles.length}
                </Badge>
              </div>
              <p className="text-xs text-[var(--dashboard-text-muted)]">Roles assigned to non-existent profiles</p>
              {orphanedRoles.length > 0 && (
                <div className="mt-2 text-xs text-red-400">
                  {orphanedRoles.map((r, i) => (
                    <div key={i}>{r.profile_id}: {r.role}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Reference */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)]">Quick SQL Reference</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-3 bg-slate-900 rounded-lg">
              <div className="text-xs text-[var(--dashboard-text-secondary)] mb-1">Add Role to User:</div>
              <code className="text-sm text-cyan-400">INSERT INTO profile_roles (profile_id, role) SELECT id, 'ROLE' FROM profiles WHERE email = 'EMAIL';</code>
            </div>
            <div className="p-3 bg-slate-900 rounded-lg">
              <div className="text-xs text-[var(--dashboard-text-secondary)] mb-1">Remove Role from User:</div>
              <code className="text-sm text-cyan-400">DELETE FROM profile_roles WHERE profile_id = 'UUID' AND role = 'ROLE';</code>
            </div>
            <div className="p-3 bg-slate-900 rounded-lg">
              <div className="text-xs text-[var(--dashboard-text-secondary)] mb-1">Check User Roles:</div>
              <code className="text-sm text-cyan-400">SELECT * FROM profile_roles WHERE profile_id = (SELECT id FROM profiles WHERE email = 'EMAIL');</code>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
