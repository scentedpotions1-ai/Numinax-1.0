'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Shield, 
  Users, 
  Plus,
  Trash2,
  Edit,
  UserPlus,
  UserMinus
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Role {
  id: string
  name: string
  description: string | null
  created_at: string
}

interface UserRole {
  user_id: string
  role_id: string
  granted_at: string
  granted_by: string | null
  person_profile: {
    full_name: string
  } | null
}

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<Role[]>([])
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [roleUsers, setRoleUsers] = useState<UserRole[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddRole, setShowAddRole] = useState(false)
  const [newRoleName, setNewRoleName] = useState('')
  const [newRoleDesc, setNewRoleDesc] = useState('')
  const supabase = createClient()

  useEffect(() => {
    loadRoles()
  }, [])

  useEffect(() => {
    if (selectedRole) {
      loadRoleUsers(selectedRole.id)
    }
  }, [selectedRole])

  const loadRoles = async () => {
    setIsLoading(true)
    
    const { data } = await supabase
      .from('roles')
      .select('*')
      .order('created_at', { ascending: true })

    if (data) {
      setRoles(data)
      if (data.length > 0 && !selectedRole) {
        setSelectedRole(data[0])
      }
    }
    
    setIsLoading(false)
  }

  const loadRoleUsers = async (roleId: string) => {
    // Get user_roles for this role
    const { data: userRoleData, error } = await supabase
      .from('user_roles')
      .select('*')
      .eq('role_id', roleId)

    if (error) {
      console.error('❌ Error loading role users:', error)
      return
    }

    if (userRoleData && userRoleData.length > 0) {
      // Manually fetch person_profile for each user
      const usersWithPerson = await Promise.all(
        userRoleData.map(async (userRole) => {
          const { data: personProfile } = await supabase
            .from('person_profile')
            .select('full_name')
            .eq('user_id', userRole.user_id)
            .single()
          
          return {
            ...userRole,
            person_profile: personProfile
          }
        })
      )
      
      setRoleUsers(usersWithPerson as unknown as UserRole[])
    } else {
      setRoleUsers([])
    }
  }

  const addRole = async () => {
    if (!newRoleName) return

    const { error } = await supabase
      .from('roles')
      .insert({
        name: newRoleName.toLowerCase().replaceAll(/\s+/g, '_'),
        description: newRoleDesc || null
      })

    if (!error) {
      setNewRoleName('')
      setNewRoleDesc('')
      setShowAddRole(false)
      loadRoles()
    }
  }

  const deleteRole = async (roleId: string) => {
    if (!confirm('Are you sure you want to delete this role? This will remove all user assignments.')) {
      return
    }

    const { error } = await supabase
      .from('roles')
      .delete()
      .eq('id', roleId)

    if (!error) {
      setSelectedRole(null)
      loadRoles()
    }
  }

  const removeUserFromRole = async (userId: string, roleId: string) => {
    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId)
      .eq('role_id', roleId)

    if (!error) {
      loadRoleUsers(roleId)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Role Management</h1>
          <p className="text-gray-600 mt-2">Manage user roles and permissions</p>
        </div>
        <Button onClick={() => setShowAddRole(!showAddRole)} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="h-4 w-4 mr-2" />
          Add Role
        </Button>
      </div>

      {/* Add Role Form */}
      {showAddRole && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-gray-900">Create New Role</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label htmlFor="role-name" className="text-sm font-medium mb-2 block text-gray-900">Role Name</label>
                  <Input
                    id="role-name"
                    placeholder="e.g., moderator, consultant"
                    value={newRoleName}
                    onChange={(e) => setNewRoleName(e.target.value)}
                    className="bg-white border-gray-200 text-gray-900 placeholder:text-gray-400"
                  />
                </div>
                <div>
                  <label htmlFor="role-description" className="text-sm font-medium mb-2 block text-gray-900">Description</label>
                  <Input
                    id="role-description"
                    placeholder="Describe the role's purpose"
                    value={newRoleDesc}
                    onChange={(e) => setNewRoleDesc(e.target.value)}
                    className="bg-white border-gray-200 text-gray-900 placeholder:text-gray-400"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={addRole}>Create Role</Button>
                  <Button variant="outline" onClick={() => setShowAddRole(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Roles Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Roles List */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-900">System Roles</CardTitle>
                <CardDescription className="text-gray-600">{roles.length} total roles</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8 text-gray-600">Loading...</div>
                ) : (
                  <div className="space-y-2">
                    {roles.map((role) => (
                      <div
                        key={role.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedRole(role)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedRole(role);
                          }
                        }}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedRole?.id === role.id 
                            ? 'bg-blue-50 border-blue-500' 
                            : 'hover:bg-accent/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Shield className="h-5 w-5 text-blue-600" />
                            <div>
                              <div className="font-medium capitalize text-gray-900">
                                {role.name.replaceAll('_', ' ')}
                              </div>
                              <div className="text-xs text-gray-600">
                                {role.description || 'No description'}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Selected Role Details */}
          <div className="lg:col-span-2">
            {selectedRole ? (
              <>
                <Card className="mb-6">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-gray-900 capitalize flex items-center gap-2">
                          <Shield className="h-6 w-6 text-blue-600" />
                          {selectedRole.name.replaceAll('_', ' ')}
                        </CardTitle>
                        <CardDescription className="text-gray-600">{selectedRole.description || 'No description'}</CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={['user', 'admin', 'super_admin', 'practitioner'].includes(selectedRole.name)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteRole(selectedRole.id)}
                          disabled={['user', 'admin', 'super_admin', 'practitioner'].includes(selectedRole.name)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-gray-100 rounded-lg">
                        <div className="text-3xl font-bold text-gray-900">{roleUsers.length}</div>
                        <div className="text-sm text-gray-600">Total Users</div>
                      </div>
                      <div className="text-center p-4 bg-gray-100 rounded-lg">
                        <div className="text-3xl font-bold text-gray-900">
                          {new Date(selectedRole.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        </div>
                        <div className="text-sm text-gray-600">Created</div>
                      </div>
                      <div className="text-center p-4 bg-gray-100 rounded-lg">
                        <div className="text-3xl font-bold text-gray-900">
                          {['user', 'admin', 'super_admin', 'practitioner'].includes(selectedRole.name) ? (
                            <Badge variant="default">System</Badge>
                          ) : (
                            <Badge variant="outline">Custom</Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">Type</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-gray-900">Users with this Role</CardTitle>
                      <Button size="sm" variant="outline">
                        <UserPlus className="h-4 w-4 mr-2" />
                        Add User
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {roleUsers.length === 0 ? (
                      <div className="text-center py-8 text-gray-600">
                        No users with this role
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {roleUsers.map((userRole) => (
                          <div
                            key={userRole.user_id}
                            className="flex items-center justify-between p-4 border rounded-lg"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                                <Users className="h-5 w-5 text-gray-600" />
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">
                                  {userRole.person_profile?.full_name || 'Unknown User'}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Granted {new Date(userRole.granted_at).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeUserFromRole(userRole.user_id, userRole.role_id)}
                            >
                              <UserMinus className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-gray-600">
                  Select a role to view details
                </CardContent>
              </Card>
            )}
          </div>
        </div>
    </div>
  )
}







