'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  UserPlus, 
  MoreVertical,
  Lock,
  Unlock,
  Shield
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface UserData {
  id: string
  user_id: string
  username: string | null
  email_verified: boolean
  subscription_tier: string
  calculations_used: number
  calculations_limit: number
  is_active: boolean
  is_locked: boolean
  locked_reason: string | null
  last_login: string | null
  created_at: string
  person_profile: {
    full_name: string
  } | null
  user_roles: Array<{
    roles: {
      name: string
    }
  }>
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserData[]>([])
  const [filteredUsers, setFilteredUsers] = useState<UserData[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterTier, setFilterTier] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    loadUsers()
  }, [])

  useEffect(() => {
    filterUsers()
  }, [searchTerm, filterTier, filterStatus, users])

  const loadUsers = async () => {
    setIsLoading(true)
    
    console.log('🔍 Loading users...')
    
    // Get user_profile data
    const { data: userProfiles, error: userError } = await supabase
      .from('user_profile')
      .select('*')
      .order('created_at', { ascending: false })

    console.log('📊 User profiles:', { count: userProfiles?.length, error: userError })
    
    if (userError) {
      console.error('❌ Error loading user profiles:', userError)
      setIsLoading(false)
      return
    }

    if (!userProfiles || userProfiles.length === 0) {
      console.warn('⚠️ No user profiles found')
      setIsLoading(false)
      return
    }

    // Manually fetch related data for each user
    const usersWithData = await Promise.all(
      userProfiles.map(async (userProfile) => {
        // Get person profile
        const { data: personProfile } = await supabase
          .from('person_profile')
          .select('full_name')
          .eq('user_id', userProfile.user_id)
          .single()
        
        // Get user roles
        const { data: userRoles } = await supabase
          .from('user_roles')
          .select(`
            role_id,
            roles (
              name
            )
          `)
          .eq('user_id', userProfile.user_id)
        
        return {
          ...userProfile,
          person_profile: personProfile,
          user_roles: userRoles || []
        }
      })
    )

    console.log('✅ Users loaded successfully:', usersWithData)
    setUsers(usersWithData as unknown as UserData[])
    
    setIsLoading(false)
  }

  const filterUsers = () => {
    let filtered = users

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.person_profile?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.user_id.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Tier filter
    if (filterTier !== 'all') {
      filtered = filtered.filter(user => user.subscription_tier === filterTier)
    }

    // Status filter
    if (filterStatus === 'active') {
      filtered = filtered.filter(user => user.is_active && !user.is_locked)
    } else if (filterStatus === 'locked') {
      filtered = filtered.filter(user => user.is_locked)
    } else if (filterStatus === 'inactive') {
      filtered = filtered.filter(user => !user.is_active)
    }

    setFilteredUsers(filtered)
  }

  const toggleUserLock = async (userId: string, currentlyLocked: boolean) => {
    const { error } = await supabase
      .from('user_profile')
      .update({ 
        is_locked: !currentlyLocked,
        locked_reason: currentlyLocked ? null : 'Locked by admin',
        locked_until: null
      })
      .eq('id', userId)

    if (!error) {
      loadUsers()
    }
  }

  const updateSubscription = async (userId: string, tier: string) => {
    const limits = {
      free: 3,
      pro: 100,
      expert: 500,
      lifetime: 999999
    }

    const { error } = await supabase
      .from('user_profile')
      .update({ 
        subscription_tier: tier,
        calculations_limit: limits[tier as keyof typeof limits]
      })
      .eq('id', userId)

    if (!error) {
      loadUsers()
    }
  }

  const assignRole = async (userId: string, roleName: string) => {
    try {
      const response = await fetch('/api/admin/assign-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, roleName })
      })

      if (response.ok) {
        loadUsers()
      }
    } catch (error) {
      console.error('Error assigning role:', error)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-2">View and manage all platform users</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
          <UserPlus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-600" />
                <Input
                  placeholder="Search by name, username, or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white border-gray-200 text-gray-900 placeholder:text-gray-400"
                />
              </div>
              
              <select
                value={filterTier}
                onChange={(e) => setFilterTier(e.target.value)}
                className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
              >
                <option value="all">All Tiers</option>
                <option value="free">Free</option>
                <option value="pro">Pro</option>
                <option value="expert">Expert</option>
                <option value="lifetime">Lifetime</option>
              </select>
              
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="locked">Locked</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-gray-900">{users.length}</div>
              <p className="text-xs text-gray-600">Total Users</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-gray-900">
                {users.filter(u => u.is_active && !u.is_locked).length}
              </div>
              <p className="text-xs text-gray-600">Active Users</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-gray-900">
                {users.filter(u => u.is_locked).length}
              </div>
              <p className="text-xs text-gray-600">Locked Accounts</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-gray-900">
                {users.filter(u => u.subscription_tier !== 'free').length}
              </div>
              <p className="text-xs text-gray-600">Paid Users</p>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-gray-900">All Users ({filteredUsers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : (
              <div className="space-y-2">
                {filteredUsers.map((user) => (
                  <div 
                    key={user.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                        <span className="font-semibold text-gray-900">
                          {user.person_profile?.full_name?.charAt(0) || '?'}
                        </span>
                      </div>
                      
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {user.person_profile?.full_name || 'Unknown'}
                        </div>
                        <div className="text-sm text-gray-600">
                          @{user.username || 'no-username'} • Joined {new Date(user.created_at).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {user.user_roles?.map((ur) => (
                            <Badge key={ur.roles.name} variant="outline" className="text-xs text-gray-700">
                              {ur.roles.name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div className="hidden md:flex items-center gap-4">
                        <div className="text-center">
                          <div className="text-sm font-medium text-gray-900">{user.calculations_used}</div>
                          <div className="text-xs text-gray-600">Used</div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm font-medium text-gray-900">{user.calculations_limit}</div>
                          <div className="text-xs text-gray-600">Limit</div>
                        </div>
                      </div>
                      
                      {(() => {
                        let badgeVariant: 'default' | 'secondary' | 'outline' = 'outline';
                        if (user.subscription_tier === 'lifetime' || user.subscription_tier === 'expert') {
                          badgeVariant = 'default';
                        } else if (user.subscription_tier === 'pro') {
                          badgeVariant = 'secondary';
                        }
                        return (
                          <Badge variant={badgeVariant}>
                            {user.subscription_tier.toUpperCase()}
                          </Badge>
                        );
                      })()}
                      
                      {user.is_locked && (
                        <Badge variant="destructive">
                          <Lock className="h-3 w-3 mr-1" />
                          Locked
                        </Badge>
                      )}
                      
                      {!user.is_active && (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedUser(selectedUser === user.id ? null : user.id)}
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {selectedUser === user.id && (
                      <div className="absolute right-12 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                        <div className="p-2 space-y-1">
                          <Button
                            variant="ghost"
                            className="w-full justify-start text-sm text-gray-900 hover:text-gray-900"
                            onClick={() => toggleUserLock(user.id, user.is_locked)}
                          >
                            {user.is_locked ? (
                              <>
                                <Unlock className="h-4 w-4 mr-2" />
                                Unlock Account
                              </>
                            ) : (
                              <>
                                <Lock className="h-4 w-4 mr-2" />
                                Lock Account
                              </>
                            )}
                          </Button>
                          
                          <div className="px-2 py-1 text-xs font-semibold text-gray-600">
                            Change Subscription
                          </div>
                          {['free', 'pro', 'expert', 'lifetime'].map((tier) => (
                            <Button
                              key={tier}
                              variant="ghost"
                              className="w-full justify-start text-sm text-gray-900 hover:text-gray-900"
                              onClick={() => updateSubscription(user.id, tier)}
                            >
                              {tier.toUpperCase()}
                            </Button>
                          ))}
                          
                          <div className="border-t pt-1 mt-1">
                            <Button
                              variant="ghost"
                              className="w-full justify-start text-sm text-gray-900 hover:text-gray-900"
                              onClick={() => assignRole(user.user_id, 'practitioner')}
                            >
                              <Shield className="h-4 w-4 mr-2" />
                              Make Practitioner
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
    </div>
  )
}







