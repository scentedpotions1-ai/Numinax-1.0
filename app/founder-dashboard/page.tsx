'use client'

import { useEffect, useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, Building2, FileText, Database, TrendingUp, Activity, Shield, Settings } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getCurrentProfile } from '@/lib/supabase/queries'

export default function FounderDashboardPage() {
  const [profile, setProfile] = useState<any>(null)
  const [stats, setStats] = useState({
    totalProfiles: 0,
    totalClinics: 0,
    totalClients: 0,
    totalReports: 0,
    activeToday: 0,
    activeThisWeek: 0
  })
  const [loading, setLoading] = useState(true)
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()

  useEffect(() => {
    const loadData = async () => {
      const profileData = await getCurrentProfile(supabase)
      
      if (!profileData) {
        router.push('/login')
        return
      }

      setProfile(profileData)

      // Load stats (these would be real queries in production)
      const { count: profilesCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

      const { count: clinicsCount } = await supabase
        .from('clinics')
        .select('*', { count: 'exact', head: true })

      const { count: clientsCount } = await supabase
        .from('subjects')
        .select('*', { count: 'exact', head: true })

      const { count: reportsCount } = await supabase
        .from('constitutional_charts')
        .select('*', { count: 'exact', head: true })

      setStats({
        totalProfiles: profilesCount || 0,
        totalClinics: clinicsCount || 0,
        totalClients: clientsCount || 0,
        totalReports: reportsCount || 0,
        activeToday: 0,
        activeThisWeek: 0
      })

      setLoading(false)
    }

    loadData()
  }, [supabase, router])

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto'></div>
           <p className='mt-4 text-[var(--dashboard-text-secondary)]'>Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
     <div className='min-h-screen bg-[var(--dashboard-bg)] text-[var(--dashboard-text-primary)] py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-7xl mx-auto'>
        {/* Header */}
        <div className='mb-8'>
          <div className='flex items-center gap-3 mb-2'>
            <Shield className='h-8 w-8 text-purple-600' />
            <h1 className='text-4xl font-bold bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
              Founder Dashboard
            </h1>
          </div>
           <p className='text-[var(--dashboard-text-secondary)]'>
            Welcome, {profile?.full_name} - System Overview
          </p>
        </div>

        {/* Primary Stats */}
        <div className='grid md:grid-cols-4 gap-6 mb-8'>
           <Card className='bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs flex items-center gap-1'>
                <Users className='h-3 w-3' />
                Total Users
              </CardDescription>
              <CardTitle className='text-3xl text-purple-600'>
                {stats.totalProfiles.toLocaleString()}
              </CardTitle>
            </CardHeader>
          </Card>

           <Card className='bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs flex items-center gap-1'>
                <Building2 className='h-3 w-3' />
                Active Clinics
              </CardDescription>
              <CardTitle className='text-3xl text-cyan-600'>
                {stats.totalClinics.toLocaleString()}
              </CardTitle>
            </CardHeader>
          </Card>

           <Card className='bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs flex items-center gap-1'>
                <Users className='h-3 w-3' />
                Total Clients
              </CardDescription>
              <CardTitle className='text-3xl text-yellow-600'>
                {stats.totalClients.toLocaleString()}
              </CardTitle>
            </CardHeader>
          </Card>

           <Card className='bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs flex items-center gap-1'>
                <FileText className='h-3 w-3' />
                Reports Generated
              </CardDescription>
              <CardTitle className='text-3xl text-green-600'>
                {stats.totalReports.toLocaleString()}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Activity Stats */}
        <div className='grid md:grid-cols-2 gap-6 mb-8'>
           <Card className='bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs flex items-center gap-1'>
                <Activity className='h-3 w-3' />
                Active Today
              </CardDescription>
              <CardTitle className='text-3xl text-blue-600'>
                {stats.activeToday}
              </CardTitle>
            </CardHeader>
          </Card>

           <Card className='bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]'>
            <CardHeader className='pb-3'>
              <CardDescription className='text-xs flex items-center gap-1'>
                <TrendingUp className='h-3 w-3' />
                Active This Week
              </CardDescription>
              <CardTitle className='text-3xl text-indigo-600'>
                {stats.activeThisWeek}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Admin Actions */}
        <div className='grid md:grid-cols-3 gap-6 mb-8'>
           <Card className='bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)] hover:shadow-lg transition-shadow'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Users className='h-5 w-5 text-purple-600' />
                User Management
              </CardTitle>
              <CardDescription>
                Manage all system users and roles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className='w-full'>
                View Users
              </Button>
            </CardContent>
          </Card>

           <Card className='bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)] hover:shadow-lg transition-shadow'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Building2 className='h-5 w-5 text-cyan-600' />
                Clinic Management
              </CardTitle>
              <CardDescription>
                Oversee all clinics and memberships
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='outline' className='w-full'>
                View Clinics
              </Button>
            </CardContent>
          </Card>

           <Card className='bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)] hover:shadow-lg transition-shadow'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Database className='h-5 w-5 text-yellow-600' />
                Constitution Rules
              </CardTitle>
              <CardDescription>
                Manage master constitution data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='outline' className='w-full'>
                View Rules
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* System Health */}
         <Card className='bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]'>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle className='flex items-center gap-2'>
                  <Activity className='h-5 w-5' />
                  System Health
                </CardTitle>
                <CardDescription>
                  Platform status and performance
                </CardDescription>
              </div>
              <Button variant='outline' asChild>
                <Link href='/admin'>
                  <Settings className='h-4 w-4 mr-2' />
                  Admin Panel
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className='grid md:grid-cols-3 gap-4'>
               <div className='p-4 border border-[var(--dashboard-card-border)] rounded-lg bg-[var(--dashboard-bg-secondary)]'>
                <div className='flex items-center justify-between mb-2'>
                   <span className='text-sm text-[var(--dashboard-text-secondary)]'>Database</span>
                  <span className='h-2 w-2 rounded-full bg-green-500'></span>
                </div>
                <p className='text-xs text-green-600'>Healthy</p>
              </div>

               <div className='p-4 border border-[var(--dashboard-card-border)] rounded-lg bg-[var(--dashboard-bg-secondary)]'>
                <div className='flex items-center justify-between mb-2'>
                   <span className='text-sm text-[var(--dashboard-text-secondary)]'>API Response</span>
                  <span className='h-2 w-2 rounded-full bg-green-500'></span>
                </div>
                <p className='text-xs text-green-600'>Operational</p>
              </div>

               <div className='p-4 border border-[var(--dashboard-card-border)] rounded-lg bg-[var(--dashboard-bg-secondary)]'>
                <div className='flex items-center justify-between mb-2'>
                   <span className='text-sm text-[var(--dashboard-text-secondary)]'>User Activity</span>
                  <span className='h-2 w-2 rounded-full bg-green-500'></span>
                </div>
                <p className='text-xs text-green-600'>Available</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
