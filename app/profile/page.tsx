'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Download, User, Upload, Save, Camera } from 'lucide-react'
import { ECMResults } from '@/components/ECMResults'
import { generateProfilePDF } from '@/lib/pdfGenerator'
import type { Chart as BaziChart } from '@/lib/core/bazi'
import Image from 'next/image'

interface UserProfile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  birth_date: string | null
  birth_time: string | null
  birth_location: string | null
  phone_number: string | null
  bio: string | null
  subscription_tier: string
  calculations_used: number
  calculations_limit: number
}

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [baziData, setBaziData] = useState<BaziChart | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const loadUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        
        if (profileData) {
          setProfile(profileData)
        }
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

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return

    setSaving(true)
    setMessage(null)

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: profile.full_name,
        birth_date: profile.birth_date,
        birth_time: profile.birth_time,
        birth_location: profile.birth_location,
        phone_number: profile.phone_number,
        bio: profile.bio,
      })
      .eq('id', profile.id)

    setSaving(false)

    if (error) {
      setMessage({ type: 'error', text: 'Failed to update profile' })
    } else {
      setMessage({ type: 'success', text: 'Profile updated successfully!' })
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !profile) return

    const file = e.target.files[0]
    const fileExt = file.name.split('.').pop()
    const fileName = `${profile.id}.${fileExt}`
    const filePath = `${profile.id}/${fileName}`

    setUploading(true)
    setMessage(null)

    // Upload file to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true })

    if (uploadError) {
      setMessage({ type: 'error', text: 'Failed to upload avatar' })
      setUploading(false)
      return
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    // Update profile with new avatar URL
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', profile.id)

    setUploading(false)

    if (updateError) {
      setMessage({ type: 'error', text: 'Failed to update profile' })
    } else {
      setProfile({ ...profile, avatar_url: publicUrl })
      setMessage({ type: 'success', text: 'Avatar updated successfully!' })
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const handleDownloadPDF = () => {
    // TODO: Implement PDF generation with proper data structure
    alert('PDF generation will be available soon!')
    // if (baziData && profile) {
    //   generateProfilePDF({
    //     userName: profile.full_name || profile.email,
    //     birthDate: profile.birth_date || '',
    //     birthTime: profile.birth_time || '',
    //     birthPlace: profile.birth_location || '',
    //     bazi: baziData,
    //     ecm: ecmData,
    //     healthProfile: healthProfileData
    //   })
    // }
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
                <p className='text-xs text-gray-500'>{profile?.email}</p>
                <p className='text-xs text-purple-600 font-medium mt-2 capitalize'>
                  {profile?.subscription_tier} Plan
                </p>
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
                <div className='grid md:grid-cols-2 gap-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='full_name'>Full Name</Label>
                    <Input
                      id='full_name'
                      value={profile?.full_name || ''}
                      onChange={(e) => setProfile(profile ? { ...profile, full_name: e.target.value } : null)}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='email'>Email</Label>
                    <Input
                      id='email'
                      type='email'
                      value={profile?.email || ''}
                      disabled
                      className='bg-gray-50'
                    />
                  </div>
                </div>

                <div className='grid md:grid-cols-2 gap-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='phone_number'>Phone Number</Label>
                    <Input
                      id='phone_number'
                      type='tel'
                      placeholder='+1 (555) 000-0000'
                      value={profile?.phone_number || ''}
                      onChange={(e) => setProfile(profile ? { ...profile, phone_number: e.target.value } : null)}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='birth_location'>Birth Location</Label>
                    <Input
                      id='birth_location'
                      placeholder='City, Country'
                      value={profile?.birth_location || ''}
                      onChange={(e) => setProfile(profile ? { ...profile, birth_location: e.target.value } : null)}
                    />
                  </div>
                </div>

                <div className='grid md:grid-cols-2 gap-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='birth_date'>Birth Date</Label>
                    <Input
                      id='birth_date'
                      type='date'
                      value={profile?.birth_date || ''}
                      onChange={(e) => setProfile(profile ? { ...profile, birth_date: e.target.value } : null)}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='birth_time'>Birth Time</Label>
                    <Input
                      id='birth_time'
                      type='time'
                      value={profile?.birth_time || ''}
                      onChange={(e) => setProfile(profile ? { ...profile, birth_time: e.target.value } : null)}
                    />
                  </div>
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='bio'>Bio</Label>
                  <textarea
                    id='bio'
                    rows={3}
                    className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600'
                    placeholder='Tell us about yourself...'
                    value={profile?.bio || ''}
                    onChange={(e) => setProfile(profile ? { ...profile, bio: e.target.value } : null)}
                  />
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
            {!baziData ? (
              <div className='py-12 text-center'>
                <p className='text-lg text-gray-600 mb-4'>
                  You haven't calculated your BaZi chart yet.
                </p>
                <Button asChild>
                  <a href='/calculator'>Calculate Now</a>
                </Button>
              </div>
            ) : (
              <ECMResults baziResult={{ chart: baziData, personalInfo: { name: profile?.full_name || '', birthDate: '', birthTime: '', placeOfBirth: '' }, analysis: { dayMaster: '', season: '', strength: '' } }} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
