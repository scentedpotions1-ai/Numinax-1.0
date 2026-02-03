'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { 
  Search,
  UserPlus,
  Check,
  AlertCircle,
  Stethoscope,
  Mail,
  User
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface ProfileResult {
  id: string
  email: string
  full_name: string | null
  created_at: string
  roles: string[]
}

export default function AddPractitionerPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<ProfileResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedProfile, setSelectedProfile] = useState<ProfileResult | null>(null)
  const [clientCap, setClientCap] = useState(15)
  const [isAdding, setIsAdding] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const supabase = useMemo(() => createClient(), [])

  const searchProfiles = async () => {
    if (!searchTerm.trim()) return
    
    setIsSearching(true)
    setMessage(null)
    
    try {
      // Search profiles by email or name
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, created_at')
        .or(`email.ilike.%${searchTerm}%,full_name.ilike.%${searchTerm}%`)
        .limit(10)
      
      if (error) throw error
      
      // Get roles for each profile
      const profilesWithRoles = await Promise.all(
        (profiles || []).map(async (profile) => {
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
      
      setSearchResults(profilesWithRoles)
    } catch (err) {
      console.error('Search error:', err)
      setMessage({ type: 'error', text: 'Failed to search profiles' })
    } finally {
      setIsSearching(false)
    }
  }

  const addPractitionerRole = async () => {
    if (!selectedProfile) return
    
    setIsAdding(true)
    setMessage(null)
    
    try {
      // Check if already a practitioner
      if (selectedProfile.roles.includes('practitioner')) {
        setMessage({ type: 'error', text: 'This user is already a practitioner' })
        setIsAdding(false)
        return
      }
      
      // Add practitioner role
      const { error: roleError, data: insertedRole } = await supabase
        .from('profile_roles')
        .insert({
          profile_id: selectedProfile.id,
          role: 'practitioner'
        })
        .select()
      
      if (roleError) {
        console.error('Role insert error:', roleError)
        throw new Error(`RLS blocked insert: ${roleError.message}. Make sure you have admin privileges and run the RLS migration.`)
      }
      
      // Verify the role was actually inserted
      const { data: verifyRole } = await supabase
        .from('profile_roles')
        .select('role')
        .eq('profile_id', selectedProfile.id)
        .eq('role', 'practitioner')
        .single()
      
      if (!verifyRole) {
        throw new Error('Role insert appeared to succeed but role not found. Check RLS policies on profile_roles table.')
      }
      
      // Set client cap
      const { error: capError } = await supabase
        .from('practitioner_limits')
        .upsert({
          profile_id: selectedProfile.id,
          active_client_cap: clientCap,
          updated_at: new Date().toISOString()
        }, { onConflict: 'profile_id' })
      
      if (capError) {
        console.warn('Could not set client cap (may need RLS migration):', capError.message)
      }
      
      setMessage({ type: 'success', text: `Successfully added ${selectedProfile.full_name || selectedProfile.email} as a practitioner!` })
      
      // Update the search results to reflect the change
      setSearchResults(prev => prev.map(p => 
        p.id === selectedProfile.id 
          ? { ...p, roles: [...p.roles, 'practitioner'] }
          : p
      ))
      setSelectedProfile(null)
      
    } catch (err: any) {
      console.error('Error adding practitioner:', err)
      setMessage({ type: 'error', text: err.message || 'Failed to add practitioner role' })
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[var(--dashboard-card-border)] pb-6">
        <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)]">Add Practitioner</h1>
        <p className="text-[var(--dashboard-text-secondary)] mt-2">Search for a user and grant them practitioner access</p>
      </div>
      
      {/* Search Section */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)] flex items-center gap-2">
            <Search className="h-5 w-5 text-cyan-400" />
            Search Users
          </CardTitle>
          <CardDescription className="text-[var(--dashboard-text-secondary)]">
            Search by email address or name to find the user
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Input
              placeholder="Enter email or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchProfiles()}
              className="bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)] placeholder:text-[var(--dashboard-text-secondary)]"
            />
            <Button 
              onClick={searchProfiles} 
              disabled={isSearching || !searchTerm.trim()}
              className="bg-cyan-600 hover:bg-cyan-700"
            >
              {isSearching ? 'Searching...' : 'Search'}
            </Button>
          </div>
          
          {/* Message */}
          {message && (
            <div className={`mt-4 p-4 rounded-lg flex items-center gap-2 ${
              message.type === 'success' 
                ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                : 'bg-red-500/20 text-red-400 border border-red-500/30'
            }`}>
              {message.type === 'success' ? <Check className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
              {message.text}
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Search Results */}
      {searchResults.length > 0 && (
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardHeader>
            <CardTitle className="text-[var(--dashboard-text-primary)]">Search Results</CardTitle>
            <CardDescription className="text-[var(--dashboard-text-secondary)]">
              Click on a user to select them
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {searchResults.map((profile) => (
                <div 
                  key={profile.id}
                  onClick={() => setSelectedProfile(profile)}
                  className={`p-4 rounded-lg cursor-pointer transition-colors ${
                    selectedProfile?.id === profile.id
                      ? 'bg-cyan-600/20 border border-cyan-500/50'
                      : 'bg-[var(--dashboard-bg-secondary)] hover:bg-[var(--dashboard-input-bg)] border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-[var(--dashboard-bg-secondary)] flex items-center justify-center">
                        <User className="h-6 w-6 text-[var(--dashboard-text-secondary)]" />
                      </div>
                      <div>
                        <div className="font-medium text-[var(--dashboard-text-primary)]">
                          {profile.full_name || 'No name set'}
                        </div>
                        <div className="text-sm text-[var(--dashboard-text-secondary)] flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {profile.email}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {profile.roles.map((role) => (
                        <Badge 
                          key={role}
                          className={
                            role === 'practitioner' 
                              ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                              : role === 'super_admin'
                              ? 'bg-red-500/20 text-red-300 border-red-500/30'
                              : 'bg-[var(--dashboard-bg-secondary)] text-[var(--dashboard-text-secondary)]'
                          }
                        >
                          {role}
                        </Badge>
                      ))}
                      {profile.roles.length === 0 && (
                        <Badge className="bg-[var(--dashboard-bg-secondary)] text-[var(--dashboard-text-secondary)]">No roles</Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Add Practitioner Form */}
      {selectedProfile && !selectedProfile.roles.includes('practitioner') && (
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardHeader>
            <CardTitle className="text-[var(--dashboard-text-primary)] flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-purple-400" />
              Grant Practitioner Role
            </CardTitle>
            <CardDescription className="text-[var(--dashboard-text-secondary)]">
              Adding practitioner role to: <span className="text-[var(--dashboard-text-primary)] font-medium">{selectedProfile.full_name || selectedProfile.email}</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[var(--dashboard-text-secondary)]">Client Cap</Label>
                <Input
                  type="number"
                  min={1}
                  max={500}
                  value={clientCap}
                  onChange={(e) => setClientCap(parseInt(e.target.value) || 15)}
                  className="bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)] w-32"
                />
                <p className="text-xs text-[var(--dashboard-text-secondary)]">
                  Maximum number of active clients this practitioner can have
                </p>
              </div>
              
              <Button 
                onClick={addPractitionerRole}
                disabled={isAdding}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {isAdding ? (
                  <>Adding Practitioner...</>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add as Practitioner
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Already a practitioner message */}
      {selectedProfile && selectedProfile.roles.includes('practitioner') && (
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 text-purple-400">
              <Check className="h-5 w-5" />
              <span>This user is already a practitioner</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
