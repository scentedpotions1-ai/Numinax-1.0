'use client'

import { useEffect, useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, Plus, FileText, Settings, Building2, UserPlus, Shield } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { getUserClinic, getClinicMembers } from '@/lib/supabase/queries'

export default function ClinicDashboardPage() {
  const params = useParams()
  const clinicId = params.id as string
  const [clinic, setClinic] = useState<any>(null)
  const [members, setMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()

  useEffect(() => {
    const loadData = async () => {
      const clinicData = await getUserClinic(supabase)
      
      if (!clinicData) {
        router.push('/login')
        return
      }

      if (clinicData.id !== clinicId) {
        router.push(`/praxis/clinic/${clinicData.id}`)
        return
      }

      const membersData = await getClinicMembers(clinicId, supabase)

      setClinic(clinicData)
      setMembers(membersData || [])
      setLoading(false)
    }

    loadData()
  }, [supabase, router, clinicId])

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Loading clinic...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-7xl mx-auto'>
        {/* Header */}
        <div className='mb-8'>
          <div className='flex items-center gap-3 mb-2'>
            <Building2 className='h-8 w-8 text-purple-600' />
            <h1 className='text-4xl font-bold bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
              {clinic?.name || 'Clinic Dashboard'}
            </h1>
          </div>
          <p className='text-gray-600'>
            Collaborative practice management
          </p>
        </div>

        {/* Stats */}
        <div className='grid md:grid-cols-4 gap-6 mb-8'>
          <Card className='border-purple-200'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs'>Team Members</CardDescription>
              <CardTitle className='text-3xl text-purple-600'>
                {members.length}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className='border-cyan-200'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs'>Total Clients</CardDescription>
              <CardTitle className='text-3xl text-cyan-600'>
                0
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className='border-yellow-200'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs'>Reports This Month</CardDescription>
              <CardTitle className='text-3xl text-yellow-600'>
                0
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className='border-green-200'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs'>Active This Week</CardDescription>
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
                Add a client to the clinic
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
                Clinic Settings
              </CardTitle>
              <CardDescription>
                Manage clinic configuration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='outline' className='w-full'>
                <Settings className='h-4 w-4 mr-2' />
                Settings
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Team Members */}
        <Card className='mb-8'>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>
                  Practitioners and staff in this clinic
                </CardDescription>
              </div>
              <Button variant='outline'>
                <Plus className='h-4 w-4 mr-2' />
                Invite Member
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {members.length === 0 ? (
              <div className='text-center py-8'>
                <Users className='h-12 w-12 mx-auto mb-3 text-gray-400' />
                <p className='text-gray-600'>No team members yet</p>
              </div>
            ) : (
              <div className='space-y-3'>
                {members.map((member) => (
                  <div
                    key={member.profile_id}
                    className='flex items-center justify-between p-3 border rounded-lg'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center'>
                        <Users className='h-5 w-5 text-purple-600' />
                      </div>
                      <div>
                        <h3 className='font-medium'>{member.profile?.full_name || 'Team Member'}</h3>
                        <p className='text-sm text-gray-500 capitalize'>{member.role}</p>
                      </div>
                    </div>
                    {member.role === 'owner' && (
                      <Shield className='h-5 w-5 text-yellow-600' />
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Clinic Clients */}
        <Card>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle>Clinic Clients</CardTitle>
                <CardDescription>
                  Shared client database
                </CardDescription>
              </div>
              <Button>
                <Plus className='h-4 w-4 mr-2' />
                Add Client
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className='text-center py-12'>
              <Users className='h-16 w-16 mx-auto mb-4 text-gray-400' />
              <p className='text-lg text-gray-600 mb-2'>
                No clinic clients yet
              </p>
              <p className='text-sm text-gray-500 mb-6'>
                Add clients that can be shared across your clinic team
              </p>
              <Button>
                <UserPlus className='h-4 w-4 mr-2' />
                Add First Client
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
