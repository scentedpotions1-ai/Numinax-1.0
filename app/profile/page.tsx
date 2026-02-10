'use client'

import { useState, useEffect, useMemo } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Download, User, Save, Camera, Mail, Phone, MapPin } from 'lucide-react'
import { ECMResults } from '@/components/ECMResults'
import Image from 'next/image'
import { getCurrentProfile, updateProfile, getPrimaryEmail, getPrimaryPhone, getPrimaryAddress } from '@/lib/supabase/queries'

interface UserProfile {
  id: string
  email: string | null
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

interface ContactInfo {
  email: string | null
  phone: string | null
  address: string | null
}

export default function ProfilePage() {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [nameParts, setNameParts] = useState({ first: '', middle: '', last: '' })
  const [contactInfo, setContactInfo] = useState<ContactInfo>({ email: null, phone: null, address: null })
  const [baziData, setBaziData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    const loadUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        setUser(user)
        
        // Load profile directly from database first
        const { data: dbProfile, error: dbError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        

        let profileData = dbProfile
        
        // If profile doesn't exist, create it
        if (!profileData) {
          const { data: newProfile, error } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              email: user.email,
              full_name: user.user_metadata?.full_name || null
            })
            .select()
            .single()
          
          if (!error && newProfile) {
            profileData = newProfile
          }
        }
        
        // Always set profile, even if it's a minimal object
        setProfile(profileData || {
          id: user.id,
          email: user.email || null,
          full_name: user.user_metadata?.full_name || null,
          avatar_url: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })


        // Load contact info
        const [emailData, phoneData, addressData] = await Promise.all([
          getPrimaryEmail(user.id, supabase),
          getPrimaryPhone(user.id, supabase),
          getPrimaryAddress(user.id, supabase)
        ])

        setContactInfo({
          email: emailData || user.email || null,
          phone: phoneData || null,
          address: addressData ? `${addressData.line1}, ${addressData.city}, ${addressData.state} ${addressData.postal_code}` : null
        })
      }

      // In a real app, fetch saved BaZi data from database
      // For now, we'll use localStorage as a temporary solution
      const savedData = localStorage.getItem('baziData')
      if (savedData) {
        setBaziData(JSON.parse(savedData))
      }

      setLoading(false)
    }

    loadUserData()
  }, [supabase])

  useEffect(() => {
    if (!profile?.full_name) return
    const parts = profile.full_name.trim().split(/\s+/)
    const first = parts[0] || ''
    const last = parts.length > 1 ? parts[parts.length - 1] : ''
    const middle = parts.length > 2 ? parts.slice(1, -1).join(' ') : ''
    setNameParts({ first, middle, last })
  }, [profile?.full_name])

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return

    setSaving(true)
    setMessage(null)

    const combinedName = [nameParts.first, nameParts.middle, nameParts.last].filter(Boolean).join(' ').trim()

    try {
      await updateProfile({
        full_name: combinedName || undefined
      }, supabase)
      
      // Invalidate the profile cache to refresh navbar
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] })
      
      setProfile({ ...profile, full_name: combinedName })
      setMessage({ type: 'success', text: 'Profile updated successfully!' })
      setTimeout(() => setMessage(null), 3000)
    } catch (error) {
      console.error('Error updating profile:', error)
      setMessage({ type: 'error', text: 'Failed to update profile' })
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0] || !profile) return

    const file = e.target.files[0]
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'File size must be less than 5MB' })
      return
    }
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please upload an image file' })
      return
    }

    const fileExt = file.name.split('.').pop()
    const fileName = `${profile.id}-${Date.now()}.${fileExt}`
    const filePath = fileName

    setUploading(true)
    setMessage(null)

    try {

      // Upload file to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        setMessage({ 
          type: 'error', 
          text: `Failed to upload avatar: ${uploadError.message}` 
        })
        setUploading(false)
        return
      }


      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)


      // Update avatar_url in profiles table directly

      const { data: updateData, error: updateError } = await supabase
        .from('profiles')
        .update({ 
          avatar_url: publicUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', profile.id)
        .select()
        .single()


      if (updateError) {
        console.error('Avatar update error:', updateError)
        console.error('Error code:', updateError.code)
        console.error('Error message:', updateError.message)
        console.error('Error details:', updateError.details)
        console.error('Error hint:', updateError.hint)
        
        setMessage({ 
          type: 'error', 
          text: `Failed to update avatar: ${updateError.message || 'Please check database permissions'}` 
        })
        setUploading(false)
        return
      }


      // Update local state
      setProfile({ ...profile, avatar_url: publicUrl })

      // Invalidate and refetch the profile cache to refresh navbar immediately
      await queryClient.invalidateQueries({ queryKey: ['profile', user?.id] })
      await queryClient.refetchQueries({ queryKey: ['profile', user?.id] })
      

      setMessage({ type: 'success', text: 'Avatar updated successfully!' })
      setTimeout(() => setMessage(null), 3000)
    } catch (error) {
      console.error('Avatar upload error:', error)
      setMessage({ type: 'error', text: 'An unexpected error occurred' })
    } finally {
      setUploading(false)
    }
  }

  const handleDownloadPDF = () => {
    alert('PDF generation will be available soon!')
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Loading your profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-6xl mx-auto'>
        <div className='mb-8'>
          <h1 className='text-4xl font-bold mb-2 gradient-text'>Profile Settings</h1>
          <p className='text-gray-600'>
            Manage your personal information and preferences
          </p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-800' 
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            {message.text}
          </div>
        )}

        <div className='grid md:grid-cols-3 gap-8 mb-8'>
          <Card className='md:col-span-1'>
            <CardHeader>
              <CardTitle>Profile Picture</CardTitle>
              <CardDescription>Upload your profile photo</CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col items-center gap-4'>
              <div className='relative'>
                {profile?.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt={profile.full_name || 'User'}
                    width={150}
                    height={150}
                    className='rounded-full object-cover border-4 border-purple-100'
                  />
                ) : (
                  <div className='w-[150px] h-[150px] rounded-full bg-purple-100 flex items-center justify-center border-4 border-purple-200'>
                    <User className='h-16 w-16 text-purple-600' />
                  </div>
                )}
                <label className='absolute bottom-0 right-0 bg-purple-600 text-white p-2 rounded-full cursor-pointer hover:bg-purple-700 transition-colors'>
                  <Camera className='h-4 w-4' />
                  <input
                    type='file'
                    accept='image/*'
                    className='hidden'
                    onChange={handleAvatarUpload}
                    disabled={uploading}
                  />
                </label>
              </div>
              <div className='text-center'>
                <p className='text-sm font-medium'>{profile?.full_name || 'User'}</p>
                <p className='text-xs text-gray-500'>{contactInfo.email || profile?.email}</p>
              </div>
            </CardContent>
          </Card>

          <Card className='md:col-span-2'>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileUpdate} className='space-y-4'>
                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='first_name'>First Name</Label>
                    <Input
                      id='first_name'
                      value={nameParts.first}
                      onChange={(e) => setNameParts(prev => ({ ...prev, first: e.target.value }))}
                      placeholder='First name'
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='middle_name'>Middle Name</Label>
                    <Input
                      id='middle_name'
                      value={nameParts.middle}
                      onChange={(e) => setNameParts(prev => ({ ...prev, middle: e.target.value }))}
                      placeholder='Middle name'
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='last_name'>Last Name</Label>
                    <Input
                      id='last_name'
                      value={nameParts.last}
                      onChange={(e) => setNameParts(prev => ({ ...prev, last: e.target.value }))}
                      placeholder='Last name'
                    />
                  </div>
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='email'>
                    <Mail className='inline h-4 w-4 mr-2' />
                    Primary Email
                  </Label>
                  <Input
                    id='email'
                    type='email'
                    value={contactInfo.email || ''}
                    disabled
                    className='bg-gray-50'
                  />
                  <p className='text-xs text-gray-500'>To update your email, please contact support</p>
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='phone'>
                    <Phone className='inline h-4 w-4 mr-2' />
                    Primary Phone
                  </Label>
                  <Input
                    id='phone'
                    type='tel'
                    value={contactInfo.phone || ''}
                    disabled
                    className='bg-gray-50'
                    placeholder='No phone number on file'
                  />
                  <p className='text-xs text-gray-500'>Contact management coming soon</p>
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='address'>
                    <MapPin className='inline h-4 w-4 mr-2' />
                    Primary Address
                  </Label>
                  <Input
                    id='address'
                    value={contactInfo.address || ''}
                    disabled
                    className='bg-gray-50'
                    placeholder='No address on file'
                  />
                  <p className='text-xs text-gray-500'>Contact management coming soon</p>
                </div>

                <Button type='submit' disabled={saving} className='w-full'>
                  <Save className='mr-2 h-4 w-4' />
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle>BaZi Health Analysis</CardTitle>
                <CardDescription>Your personalized constitution report</CardDescription>
              </div>
              {baziData && (
                <Button onClick={handleDownloadPDF} className='gap-2'>
                  <Download className='h-4 w-4' />
                  Download PDF
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {baziData ? (
              <ECMResults baziResult={baziData} />
            ) : (
              <div className='py-12 text-center'>
                <p className='text-lg text-gray-600 mb-4'>
                  You haven't calculated your BaZi chart yet.
                </p>
                <Button asChild>
                  <a href='/calculator'>Calculate Now</a>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
