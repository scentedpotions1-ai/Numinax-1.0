'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Stethoscope, 
  Search,
  Users,
  Edit,
  Save,
  X,
  Trash2,
  AlertCircle
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

interface PractitionerData {
  profile_id: string
  role: string
  granted_at: string
  profile: {
    email: string
    full_name: string | null
  } | null
  client_count: number
  cap: number
}

export default function AdminPractitionersPage() {
  const [practitioners, setPractitioners] = useState<PractitionerData[]>([])
  const [filteredPractitioners, setFilteredPractitioners] = useState<PractitionerData[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [editingCap, setEditingCap] = useState<string | null>(null)
  const [newCapValue, setNewCapValue] = useState<number>(15)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    loadPractitioners()
  }, [])

  useEffect(() => {
    filterPractitioners()
  }, [searchTerm, practitioners])

  const loadPractitioners = async () => {
    setIsLoading(true)
    
    try {
      // Get all practitioners from profile_roles
      const { data: practitionerRoles, error } = await supabase
        .from('profile_roles')
        .select('profile_id, role, granted_at')
        .eq('role', 'practitioner')
        .order('granted_at', { ascending: false })

      console.log('Practitioners query result:', { practitionerRoles, error })

      if (error) {
        console.error('Error loading practitioners:', error)
        setMessage({ type: 'error', text: `Error loading: ${error.message}` })
        setIsLoading(false)
        return
      }

      if (!practitionerRoles || practitionerRoles.length === 0) {
        console.log('No practitioners found in profile_roles')
        setPractitioners([])
        setFilteredPractitioners([])
        setIsLoading(false)
        return
      }

      // Fetch profile details, client counts, and caps for each practitioner
      const practitionersWithData = await Promise.all(
        (practitionerRoles || []).map(async (prac) => {
          // Get profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('email, full_name')
            .eq('id', prac.profile_id)
            .single()
          
          // Get client count (subject_access where this user is manager)
          const { count: clientCount } = await supabase
            .from('subject_access')
            .select('*', { count: 'exact', head: true })
            .eq('manager_profile_id', prac.profile_id)
            .eq('relationship_type', 'practitioner')
            .eq('is_active', true)
          
          // Get cap from practitioner_limits
          const { data: limits } = await supabase
            .from('practitioner_limits')
            .select('active_client_cap')
            .eq('profile_id', prac.profile_id)
            .single()
          
          return {
            ...prac,
            profile,
            client_count: clientCount || 0,
            cap: limits?.active_client_cap || 15
          }
        })
      )
      
      setPractitioners(practitionersWithData)
      setFilteredPractitioners(practitionersWithData)
    } catch (err) {
      console.error('Error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const filterPractitioners = () => {
    if (!searchTerm) {
      setFilteredPractitioners(practitioners)
      return
    }

    const filtered = practitioners.filter(prac => 
      prac.profile?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prac.profile?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredPractitioners(filtered)
  }

  const updateClientCap = async (profileId: string) => {
    setMessage(null)
    
    try {
      const { error } = await supabase
        .from('practitioner_limits')
        .upsert({
          profile_id: profileId,
          active_client_cap: newCapValue,
          updated_at: new Date().toISOString()
        }, { onConflict: 'profile_id' })

      if (error) throw error

      setMessage({ type: 'success', text: 'Client cap updated successfully' })
      setEditingCap(null)
      loadPractitioners()
    } catch (err: any) {
      console.error('Error updating cap:', err)
      setMessage({ type: 'error', text: 'Failed to update client cap' })
    }
  }

  const removePractitionerRole = async (profileId: string, email: string) => {
    if (!confirm(`Are you sure you want to remove practitioner role from ${email}?`)) {
      return
    }
    
    setMessage(null)
    
    try {
      const { error } = await supabase
        .from('profile_roles')
        .delete()
        .eq('profile_id', profileId)
        .eq('role', 'practitioner')

      if (error) throw error

      setMessage({ type: 'success', text: 'Practitioner role removed' })
      loadPractitioners()
    } catch (err: any) {
      console.error('Error removing role:', err)
      setMessage({ type: 'error', text: 'Failed to remove practitioner role' })
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-[var(--dashboard-text-secondary)]">Loading practitioners...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[var(--dashboard-card-border)] pb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)]">Practitioner Management</h1>
          <p className="text-[var(--dashboard-text-secondary)] mt-2">Manage practitioner roles and client caps ({filteredPractitioners.length} total)</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={loadPractitioners} variant="outline" className="border-[var(--dashboard-input-border)] text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-input-bg)]">
            <Search className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Link href="/admin/add-practitioner">
            <Button className="bg-purple-600 hover:bg-purple-700">
              <Stethoscope className="h-4 w-4 mr-2" />
              Add Practitioner
            </Button>
          </Link>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-2 ${
          message.type === 'success' 
            ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
            : 'bg-red-500/20 text-red-400 border border-red-500/30'
        }`}>
          <AlertCircle className="h-5 w-5" />
          {message.text}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)]">{practitioners.length}</div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">Total Practitioners</p>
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
                  {practitioners.reduce((sum, p) => sum + p.client_count, 0)}
                </div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">Total Clients</p>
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
                  {practitioners.filter(p => p.client_count >= p.cap).length}
                </div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">At Cap Limit</p>
              </div>
              <AlertCircle className="h-8 w-8 text-amber-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[var(--dashboard-text-secondary)]" />
            <Input
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)] placeholder:text-[var(--dashboard-text-secondary)]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Practitioners List */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)]">Practitioners ({filteredPractitioners.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredPractitioners.map((prac) => (
              <div 
                key={prac.profile_id}
                className="p-4 bg-[var(--dashboard-bg-secondary)] rounded-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                      <Stethoscope className="h-6 w-6 text-purple-400" />
                    </div>
                    <div>
                      <div className="font-medium text-[var(--dashboard-text-primary)]">
                        {prac.profile?.full_name || 'No name'}
                      </div>
                      <div className="text-sm text-[var(--dashboard-text-secondary)]">{prac.profile?.email}</div>
                      <div className="text-xs text-[var(--dashboard-text-muted)] mt-1">
                        Added: {new Date(prac.granted_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    {/* Client Count */}
                    <div className="text-center">
                      <div className={`text-lg font-bold ${
                        prac.client_count >= prac.cap ? 'text-red-400' : 'text-[var(--dashboard-text-primary)]'
                      }`}>
                        {prac.client_count} / {prac.cap}
                      </div>
                      <div className="text-xs text-[var(--dashboard-text-secondary)]">Clients</div>
                    </div>
                    
                    {/* Cap Editor */}
                    {editingCap === prac.profile_id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={newCapValue}
                          onChange={(e) => setNewCapValue(parseInt(e.target.value) || 15)}
                          className="w-20 bg-[var(--dashboard-bg-secondary)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)]"
                          min={1}
                          max={500}
                        />
                        <Button 
                          size="sm" 
                          onClick={() => updateClientCap(prac.profile_id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Save className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => setEditingCap(null)}
                          className="text-[var(--dashboard-text-secondary)] hover:text-[var(--dashboard-text-primary)]"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => {
                          setEditingCap(prac.profile_id)
                          setNewCapValue(prac.cap)
                        }}
                        className="text-[var(--dashboard-text-secondary)] hover:text-[var(--dashboard-text-primary)]"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit Cap
                      </Button>
                    )}
                    
                    {/* Remove Button */}
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => removePractitionerRole(prac.profile_id, prac.profile?.email || '')}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            
            {filteredPractitioners.length === 0 && (
              <div className="text-center py-8 text-[var(--dashboard-text-muted)]">
                {searchTerm ? 'No practitioners found matching your search' : 'No practitioners yet'}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}







