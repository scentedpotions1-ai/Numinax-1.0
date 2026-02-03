'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { 
  UserPlus,
  AlertCircle,
  CheckCircle,
  Mail,
  Lock,
  User,
  Shield
} from 'lucide-react'

const AVAILABLE_ROLES = [
  { value: 'user', label: 'User', description: 'Basic user access' },
  { value: 'practitioner', label: 'Practitioner', description: 'Can manage clients and generate reports' },
  { value: 'admin', label: 'Admin', description: 'Administrative access' },
  { value: 'super_admin', label: 'Super Admin', description: 'Full system access' },
  { value: 'parent', label: 'Parent', description: 'Can manage dependent subjects' },
  { value: 'founder', label: 'Founder', description: 'Early supporter benefits' },
]

export default function AddUserPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [selectedRole, setSelectedRole] = useState('user')
  const [isCreating, setIsCreating] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string, credentials?: any } | null>(null)

  const generatePassword = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%'
    let pwd = ''
    for (let i = 0; i < 12; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setPassword(pwd)
  }

  const createUser = async () => {
    setIsCreating(true)
    setMessage(null)
    
    try {
      if (!email || !password || !selectedRole) {
        throw new Error('Please fill all required fields')
      }

      const response = await fetch('/api/admin/create-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          full_name: fullName || email.split('@')[0],
          role: selectedRole
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create user')
      }

      setMessage({ 
        type: 'success', 
        text: `User created successfully!`,
        credentials: {
          email,
          password,
          role: selectedRole
        }
      })

      // Clear form
      setEmail('')
      setPassword('')
      setFullName('')
      setSelectedRole('user')
      
    } catch (err: any) {
      console.error('Error creating user:', err)
      setMessage({ type: 'error', text: err.message || 'Failed to create user' })
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[var(--dashboard-card-border)] pb-6">
        <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)]">Add New User</h1>
        <p className="text-[var(--dashboard-text-secondary)] mt-2">Create a new user account with assigned role</p>
      </div>

      {/* Success Message with Credentials */}
      {message?.type === 'success' && message.credentials && (
        <Card className="bg-green-500/10 border-green-500/30">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-6 w-6 text-green-400 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-green-400 mb-3">User Created Successfully!</h3>
                <div className="bg-slate-900 rounded-lg p-4 space-y-2">
                  <div className="text-sm">
                    <span className="text-[var(--dashboard-text-secondary)]">Email:</span>
                    <span className="text-[var(--dashboard-text-primary)] font-mono ml-2">{message.credentials.email}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-[var(--dashboard-text-secondary)]">Password:</span>
                    <span className="text-[var(--dashboard-text-primary)] font-mono ml-2">{message.credentials.password}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-[var(--dashboard-text-secondary)]">Role:</span>
                    <span className="text-cyan-400 font-semibold ml-2">{message.credentials.role}</span>
                  </div>
                </div>
                <p className="text-xs text-[var(--dashboard-text-secondary)] mt-3">⚠️ Save these credentials - the password won't be shown again</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error Message */}
      {message?.type === 'error' && (
        <div className="p-4 rounded-lg flex items-center gap-2 bg-red-500/20 text-red-400 border border-red-500/30">
          <AlertCircle className="h-5 w-5" />
          {message.text}
        </div>
      )}
      
      {/* Create User Form */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)] flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-cyan-400" />
            User Information
          </CardTitle>
          <CardDescription className="text-[var(--dashboard-text-secondary)]">
            Fill in the details to create a new user account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Email */}
          <div className="space-y-2">
            <Label className="text-[var(--dashboard-text-secondary)] flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email Address *
            </Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              className="bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)]"
              disabled={isCreating}
            />
          </div>

          {/* Full Name */}
          <div className="space-y-2">
            <Label className="text-[var(--dashboard-text-secondary)] flex items-center gap-2">
              <User className="h-4 w-4" />
              Full Name
            </Label>
            <Input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Optional - defaults to email username"
              className="bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)]"
              disabled={isCreating}
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label className="text-[var(--dashboard-text-secondary)] flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Password *
            </Label>
            <div className="flex gap-2">
              <Input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter or generate password"
                className="bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)] font-mono"
                disabled={isCreating}
              />
              <Button 
                onClick={generatePassword} 
                variant="outline" 
                className="border-[var(--dashboard-input-border)] text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-input-bg)]"
                disabled={isCreating}
              >
                Generate
              </Button>
            </div>
          </div>

          {/* Role Selection */}
          <div className="space-y-3">
            <Label className="text-[var(--dashboard-text-secondary)] flex items-center gap-2">
              <Shield className="h-4 w-4" />
              User Role *
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {AVAILABLE_ROLES.map((role) => (
                <div
                  key={role.value}
                  onClick={() => !isCreating && setSelectedRole(role.value)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedRole === role.value
                      ? 'border-cyan-400 bg-cyan-400/10'
                      : 'border-[var(--dashboard-input-border)] bg-[var(--dashboard-input-bg)] hover:border-[var(--dashboard-input-border)]'
                  } ${isCreating ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <input
                      type="radio"
                      checked={selectedRole === role.value}
                      onChange={() => setSelectedRole(role.value)}
                      className="text-cyan-400"
                      disabled={isCreating}
                    />
                    <span className="font-semibold text-[var(--dashboard-text-primary)]">{role.label}</span>
                  </div>
                  <p className="text-xs text-[var(--dashboard-text-secondary)] ml-6">{role.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <Button 
            onClick={createUser}
            disabled={isCreating || !email || !password || !selectedRole}
            className="w-full bg-cyan-600 hover:bg-cyan-700"
          >
            {isCreating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Creating User...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 mr-2" />
                Create User
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
