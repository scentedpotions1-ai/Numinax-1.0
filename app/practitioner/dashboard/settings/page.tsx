'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  User, 
  Bell, 
  Shield, 
  CreditCard,
  Building,
  Mail,
  Phone,
  MapPin,
  Save,
  AlertCircle,
  FileText
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePractitionerStats } from '@/hooks/usePractitioner'
import { useProfile } from '@/hooks/useProfile'
import { useUser } from '@/hooks/useUser'
import { updateProfile } from '@/lib/supabase/queries'
import { useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'

type SettingsTab = 'profile' | 'practice' | 'notifications' | 'billing'

export default function SettingsPage() {
  const { user } = useUser()
  const { data: stats } = usePractitionerStats()
  const { data: profile, isLoading: profileLoading } = useProfile(user?.id)
  const queryClient = useQueryClient()
  const supabase = useMemo(() => createClient(), [])
  
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile')
  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const [profileForm, setProfileForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    bio: ''
  })

  const [practiceForm, setPracticeForm] = useState({
    clinic_name: '',
    clinic_address: '',
    specializations: '',
    website: ''
  })

  const [notificationSettings, setNotificationSettings] = useState({
    email_new_client: true,
    email_consent_update: true,
    email_report_delivered: true,
    email_weekly_summary: false
  })

  // Sync form state with profile data when it loads
  useEffect(() => {
    if (profile) {
      setProfileForm(prev => ({
        ...prev,
        full_name: profile.full_name || '',
        email: profile.email || user?.email || ''
      }))
    }
    const storedProfile = user?.user_metadata?.practitioner_profile
    if (storedProfile) {
      setProfileForm(prev => ({
        ...prev,
        phone: storedProfile.phone || '',
        bio: storedProfile.bio || ''
      }))
    }
    const storedPractice = user?.user_metadata?.practitioner_practice
    if (storedPractice) {
      setPracticeForm({
        clinic_name: storedPractice.clinic_name || '',
        clinic_address: storedPractice.clinic_address || '',
        specializations: storedPractice.specializations || '',
        website: storedPractice.website || ''
      })
    }
    if (user?.user_metadata?.notification_settings) {
      setNotificationSettings(user.user_metadata.notification_settings)
    }
  }, [profile, user])

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
    { id: 'practice', label: 'Practice', icon: <Building className="h-4 w-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
    { id: 'billing', label: 'Billing', icon: <CreditCard className="h-4 w-4" /> }
  ]

  const handleSaveProfile = async () => {
    setIsSaving(true)
    try {
      if (!user) {
        throw new Error('Not authenticated')
      }
      await updateProfile({
        full_name: profileForm.full_name,
        email: profileForm.email
      })
      const { error } = await supabase.auth.updateUser({
        data: {
          ...user.user_metadata,
          practitioner_profile: {
            phone: profileForm.phone,
            bio: profileForm.bio
          }
        }
      })
      if (error) {
        throw error
      }
      // Invalidate and refetch profile data
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] })
      setSuccessMessage('Profile updated successfully')
    } catch (error) {
      console.error('Failed to save profile:', error)
      setSuccessMessage('Failed to save profile. Please try again.')
    } finally {
      setIsSaving(false)
      setTimeout(() => setSuccessMessage(null), 3000)
    }
  }

  const handleSavePractice = async () => {
    setIsSaving(true)
    try {
      if (!user) {
        throw new Error('Not authenticated')
      }
      const { error } = await supabase.auth.updateUser({
        data: {
          ...user.user_metadata,
          practitioner_practice: {
            clinic_name: practiceForm.clinic_name,
            clinic_address: practiceForm.clinic_address,
            specializations: practiceForm.specializations,
            website: practiceForm.website
          }
        }
      })
      if (error) {
        throw error
      }
      setSuccessMessage('Practice settings updated successfully')
    } catch (error) {
      console.error('Failed to save practice settings:', error)
      setSuccessMessage('Failed to save practice settings')
    } finally {
      setIsSaving(false)
      setTimeout(() => setSuccessMessage(null), 3000)
    }
  }

  const handleSaveNotifications = async () => {
    setIsSaving(true)
    try {
      if (!user) {
        throw new Error('Not authenticated')
      }

      const { error } = await supabase.auth.updateUser({
        data: {
          ...user.user_metadata,
          notification_settings: notificationSettings,
        }
      })

      if (error) {
        throw error
      }

      setSuccessMessage('Notification preferences updated successfully')
    } catch (error) {
      console.error('Failed to save notifications:', error)
      setSuccessMessage('Failed to update notification preferences')
    } finally {
      setIsSaving(false)
      setTimeout(() => setSuccessMessage(null), 3000)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/practitioner/dashboard">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[var(--dashboard-text-primary)]">Settings</h1>
          <p className="text-[var(--dashboard-text-secondary)]">Manage your profile and preferences</p>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <Shield className="h-5 w-5" />
          {successMessage}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="lg:w-64 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === tab.id
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-bg)]'
              }`}
            >
              {tab.icon}
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'profile' && (
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your personal details and contact information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name</Label>
                    <Input
                      id="full_name"
                      value={profileForm.full_name}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, full_name: e.target.value }))}
                      placeholder="Dr. Jane Smith"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="jane@example.com"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Professional Bio</Label>
                  <textarea
                    id="bio"
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Brief description of your background and expertise..."
                    className="w-full p-3 border rounded-lg resize-none h-24 bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)] placeholder:text-[var(--dashboard-text-muted)]"
                  />
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleSaveProfile} disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'practice' && (
            <Card>
              <CardHeader>
                <CardTitle>Practice Information</CardTitle>
                <CardDescription>Details about your practice or clinic</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="clinic_name">Clinic/Practice Name</Label>
                  <Input
                    id="clinic_name"
                    value={practiceForm.clinic_name}
                    onChange={(e) => setPracticeForm(prev => ({ ...prev, clinic_name: e.target.value }))}
                    placeholder="Wellness Center"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clinic_address">Address</Label>
                  <Input
                    id="clinic_address"
                    value={practiceForm.clinic_address}
                    onChange={(e) => setPracticeForm(prev => ({ ...prev, clinic_address: e.target.value }))}
                    placeholder="123 Health St, City, State"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specializations">Specializations</Label>
                  <Input
                    id="specializations"
                    value={practiceForm.specializations}
                    onChange={(e) => setPracticeForm(prev => ({ ...prev, specializations: e.target.value }))}
                    placeholder="Traditional Chinese Medicine, Constitutional Health"
                  />
                  <p className="text-xs text-[var(--dashboard-text-muted)]">Separate multiple specializations with commas</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    value={practiceForm.website}
                    onChange={(e) => setPracticeForm(prev => ({ ...prev, website: e.target.value }))}
                    placeholder="https://yourpractice.com"
                  />
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleSavePractice} disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <CardHeader>
                <CardTitle>Email Notifications</CardTitle>
                <CardDescription>Choose what updates you want to receive</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  {[
                    { key: 'email_new_client', label: 'New client added', description: 'When a new client is added to your practice' },
                    { key: 'email_consent_update', label: 'Consent status changes', description: 'When a client grants or revokes consent' },
                    { key: 'email_report_delivered', label: 'Report delivery status', description: 'When a report email is delivered or bounces' },
                    { key: 'email_weekly_summary', label: 'Weekly summary', description: 'A weekly overview of your practice activity' }
                  ].map((setting) => (
                    <div key={setting.key} className="flex items-start justify-between py-3 border-b last:border-0">
                      <div>
                        <p className="font-medium text-[var(--dashboard-text-primary)]">{setting.label}</p>
                        <p className="text-sm text-[var(--dashboard-text-secondary)]">{setting.description}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings[setting.key as keyof typeof notificationSettings]}
                          onChange={(e) => setNotificationSettings(prev => ({
                            ...prev,
                            [setting.key]: e.target.checked
                          }))}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                      </label>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleSaveNotifications} disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Preferences
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'billing' && (
            <div className="space-y-6">
              {/* Current Plan */}
              <Card>
                <CardHeader>
                  <CardTitle>Current Plan</CardTitle>
                  <CardDescription>Your subscription and client limits</CardDescription>
                </CardHeader>
                <CardContent>
                  {stats ? (
                    <>
                      <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg">
                        <div>
                          <h3 className="font-bold text-lg text-indigo-900">
                            {stats.cap <= 10 ? 'Starter' : stats.cap <= 50 ? 'Professional' : 'Enterprise'} Plan
                          </h3>
                          <p className="text-indigo-700">
                            {stats.active_clients} / {stats.cap} active clients
                          </p>
                        </div>
                        <Badge className="bg-indigo-100 text-indigo-700 text-sm">Active</Badge>
                      </div>

                      {stats.active_clients >= stats.cap * 0.8 && (
                        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                          <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
                          <div>
                            <h4 className="font-medium text-amber-800">Approaching Client Limit</h4>
                            <p className="text-sm text-amber-700 mt-1">
                              You&apos;re using {Math.round((stats.active_clients / stats.cap) * 100)}% of your client capacity. 
                              Consider upgrading to add more clients.
                            </p>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="p-4 text-center text-[var(--dashboard-text-secondary)]">
                      Loading subscription details...
                    </div>
                  )}

                  <div className="mt-6 flex gap-3">
                    <Button variant="outline" asChild>
                      <Link href="/pricing">View Plans</Link>
                    </Button>
                    <Button asChild>
                      <Link href="/subscription">Upgrade Plan</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                  <CardDescription>Manage your payment information</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="p-6 text-center border rounded-lg border-dashed">
                    <CreditCard className="h-10 w-10 mx-auto text-[var(--dashboard-text-muted)] mb-3" />
                    <p className="text-[var(--dashboard-text-secondary)] mb-4">
                      Payment methods are managed through our secure payment portal
                    </p>
                    <Button variant="outline" asChild>
                      <Link href="/subscription">Manage Payment Methods</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Billing History */}
              <Card>
                <CardHeader>
                  <CardTitle>Billing History</CardTitle>
                  <CardDescription>Your recent invoices and payments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="p-6 text-center">
                    <FileText className="h-10 w-10 mx-auto text-[var(--dashboard-text-muted)] mb-3" />
                    <p className="text-[var(--dashboard-text-secondary)] mb-4">
                      View your billing history and download invoices
                    </p>
                    <Button variant="outline" asChild>
                      <Link href="/subscription">View Billing Portal</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
