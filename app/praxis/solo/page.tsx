'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, Plus, FileText, Settings, UserPlus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getCurrentProfile, getMyClients } from '@/lib/supabase/queries'

export default function SoloPractitionerPage() {
  const [profile, setProfile] = useState<any>(null)
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const loadData = async () => {
      const [profileData, clientsData] = await Promise.all([
        getCurrentProfile(supabase),
        getMyClients(supabase)
      ])

      if (!profileData) {
        router.push('/login')
        return
      }

      setProfile(profileData)
      setClients(clientsData || [])
      setLoading(false)
    }

    loadData()
  }, [supabase, router])

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Loading your practice...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-7xl mx-auto'>
        {/* Header */}
        <div className='mb-8'>
          <h1 className='text-4xl font-bold mb-2 bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
            Solo Practice Dashboard
          </h1>
          <p className='text-gray-600'>
            Welcome, Dr. {profile?.full_name || 'Practitioner'}
          </p>
        </div>

        {/* Stats */}
        <div className='grid md:grid-cols-4 gap-6 mb-8'>
          <Card className='border-purple-200'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs'>Total Clients</CardDescription>
              <CardTitle className='text-3xl text-purple-600'>
                {clients.length}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className='border-cyan-200'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs'>Active This Month</CardDescription>
              <CardTitle className='text-3xl text-cyan-600'>
                {clients.filter(c => c.is_active).length}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className='border-yellow-200'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs'>Reports Generated</CardDescription>
              <CardTitle className='text-3xl text-yellow-600'>
                0
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className='border-green-200'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs'>This Week</CardDescription>
              <CardTitle className='text-3xl text-green-600'>
                0
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className='grid md:grid-cols-3 gap-6 mb-8'>
          <Card className='hover:shadow-lg transition-shadow'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <UserPlus className='h-5 w-5 text-purple-600' />
                New Client
              </CardTitle>
              <CardDescription>
                Add a new client to your practice
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className='w-full'>
                <Plus className='h-4 w-4 mr-2' />
                Add Client
              </Button>
            </CardContent>
          </Card>

          <Card className='hover:shadow-lg transition-shadow'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <FileText className='h-5 w-5 text-cyan-600' />
                Create Report
              </CardTitle>
              <CardDescription>
                Generate a constitutional chart
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='outline' className='w-full' asChild>
                <Link href='/calculator'>
                  Start Calculation
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='hover:shadow-lg transition-shadow'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Settings className='h-5 w-5 text-yellow-600' />
                Settings
              </CardTitle>
              <CardDescription>
                Manage your practice settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='outline' className='w-full' asChild>
                <Link href='/profile'>
                  View Profile
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Client List */}
        <Card>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle>My Clients</CardTitle>
                <CardDescription>
                  Manage your client records
                </CardDescription>
              </div>
              <Button>
                <Plus className='h-4 w-4 mr-2' />
                Add Client
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {clients.length === 0 ? (
              <div className='text-center py-12'>
                <Users className='h-16 w-16 mx-auto mb-4 text-gray-400' />
                <p className='text-lg text-gray-600 mb-2'>
                  No clients yet
                </p>
                <p className='text-sm text-gray-500 mb-6'>
                  Start building your practice by adding your first client
                </p>
                <Button>
                  <UserPlus className='h-4 w-4 mr-2' />
                  Add Your First Client
                </Button>
              </div>
            ) : (
              <div className='space-y-4'>
                {clients.map((client) => (
                  <div
                    key={client.id}
                    className='flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors'
                  >
                    <div>
                      <h3 className='font-medium'>{client.full_name}</h3>
                      <p className='text-sm text-gray-500'>
                        Born: {new Date(client.birth_date).toLocaleDateString()}
                      </p>
                    </div>
                    <Button variant='outline' size='sm'>
                      View Details
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
