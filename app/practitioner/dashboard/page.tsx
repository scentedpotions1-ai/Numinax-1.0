'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Users, 
  Calendar, 
  FileText, 
  TrendingUp,
  UserPlus,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import Link from 'next/link'

interface PractitionerStats {
  totalClients: number
  activeClients: number
  pendingClients: number
  totalNotes: number
  sessionsThisMonth: number
}

interface Client {
  id: string
  full_name: string
  email: string
  ecm_type: string
  relationship_status: string
  last_calculation: string
  consent_given: boolean
}

export default function PractitionerDashboard() {
  const [stats, setStats] = useState<PractitionerStats>({
    totalClients: 0,
    activeClients: 0,
    pendingClients: 0,
    totalNotes: 0,
    sessionsThisMonth: 0
  })
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [isPractitioner, setIsPractitioner] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    checkPractitionerRole()
  }, [])

  const checkPractitionerRole = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Check if user has practitioner role
      const { data: roles } = await supabase
        .from('user_roles')
        .select(`
          role_id,
          roles (name)
        `)
        .eq('user_id', user.id)
        .eq('is_active', true)

      const hasPractitionerRole = roles?.some((r: any) => r.roles.name === 'practitioner')
      
      if (hasPractitionerRole) {
        setIsPractitioner(true)
        await loadDashboardData(user.id)
      } else {
        setLoading(false)
      }
    } catch (error) {
      console.error('Error checking role:', error)
      setLoading(false)
    }
  }

  const loadDashboardData = async (userId: string) => {
    try {
      // Load client statistics
      const { data: clientsData, error: clientsError } = await supabase
        .from('practitioner_clients')
        .select(`
          id,
          client_id,
          relationship_type,
          consent_given,
          profiles!practitioner_clients_client_id_fkey (
            id,
            full_name,
            email,
            ecm_result
          ),
          calculations (
            created_at
          )
        `)
        .eq('practitioner_id', userId)
        .order('created_at', { ascending: false })

      if (clientsError) throw clientsError

      // Load notes count
      const { count: notesCount } = await supabase
        .from('practitioner_notes')
        .select('*', { count: 'exact', head: true })
        .eq('practitioner_id', userId)

      // Process client data
      const processedClients: Client[] = clientsData?.map((item: any) => ({
        id: item.client_id,
        full_name: item.profiles?.full_name || 'Unknown',
        email: item.profiles?.email || '',
        ecm_type: item.profiles?.ecm_result?.type || 'Not calculated',
        relationship_status: item.relationship_type,
        last_calculation: item.calculations?.[0]?.created_at || 'Never',
        consent_given: item.consent_given
      })) || []

      setClients(processedClients)
      
      setStats({
        totalClients: processedClients.length,
        activeClients: processedClients.filter(c => c.relationship_status === 'active').length,
        pendingClients: processedClients.filter(c => c.relationship_status === 'pending').length,
        totalNotes: notesCount || 0,
        sessionsThisMonth: 0 // TODO: Calculate from session logs
      })

    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-[#22d3ee] mx-auto mb-4'></div>
          <p className='text-muted-foreground'>Loading practitioner dashboard...</p>
        </div>
      </div>
    )
  }

  if (!isPractitioner) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <Card className='max-w-md'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <AlertCircle className='h-6 w-6 text-destructive' />
              Access Denied
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-muted-foreground mb-4'>
              You need practitioner privileges to access this dashboard.
            </p>
            <Button asChild>
              <Link href='/dashboard'>Return to User Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className='min-h-screen py-8 px-4 md:px-6'>
      <div className='max-w-7xl mx-auto'>
        {/* Header */}
        <div className='mb-8'>
          <h1 className='text-3xl md:text-4xl font-["Playfair_Display"] font-bold text-foreground mb-2'>
            Practitioner Dashboard
          </h1>
          <p className='text-lg text-muted-foreground'>
            Manage your clients and track their constitutional health journey
          </p>
        </div>

        {/* Stats Cards */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between pb-2'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Total Clients
              </CardTitle>
              <Users className='h-5 w-5 text-[#22d3ee]' />
            </CardHeader>
            <CardContent>
              <div className='text-3xl font-bold text-foreground'>{stats.totalClients}</div>
              <p className='text-xs text-muted-foreground mt-1'>
                {stats.activeClients} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between pb-2'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Pending Clients
              </CardTitle>
              <Clock className='h-5 w-5 text-amber-500' />
            </CardHeader>
            <CardContent>
              <div className='text-3xl font-bold text-foreground'>{stats.pendingClients}</div>
              <p className='text-xs text-muted-foreground mt-1'>
                Awaiting consent
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between pb-2'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Total Notes
              </CardTitle>
              <FileText className='h-5 w-5 text-[#9F7AEA]' />
            </CardHeader>
            <CardContent>
              <div className='text-3xl font-bold text-foreground'>{stats.totalNotes}</div>
              <p className='text-xs text-muted-foreground mt-1'>
                Clinical records
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between pb-2'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                This Month
              </CardTitle>
              <Calendar className='h-5 w-5 text-green-500' />
            </CardHeader>
            <CardContent>
              <div className='text-3xl font-bold text-foreground'>{stats.sessionsThisMonth}</div>
              <p className='text-xs text-muted-foreground mt-1'>
                Sessions completed
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className='mb-8 flex flex-wrap gap-4'>
          <Button asChild>
            <Link href='/practitioner/clients/add'>
              <UserPlus className='mr-2 h-4 w-4' />
              Add New Client
            </Link>
          </Button>
          <Button variant='outline' asChild>
            <Link href='/practitioner/profile'>
              Edit Practice Profile
            </Link>
          </Button>
          <Button variant='outline' asChild>
            <Link href='/practitioner/schedule'>
              <Calendar className='mr-2 h-4 w-4' />
              Manage Schedule
            </Link>
          </Button>
        </div>

        {/* Recent Clients */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Clients</CardTitle>
            <CardDescription>
              Overview of your client base and their ECM constitutions
            </CardDescription>
          </CardHeader>
          <CardContent>
            {clients.length === 0 ? (
              <div className='text-center py-12'>
                <Users className='h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-30' />
                <p className='text-muted-foreground mb-4'>No clients yet</p>
                <Button asChild>
                  <Link href='/practitioner/clients/add'>
                    <UserPlus className='mr-2 h-4 w-4' />
                    Add Your First Client
                  </Link>
                </Button>
              </div>
            ) : (
              <div className='space-y-4'>
                {clients.map((client) => (
                  <div
                    key={client.id}
                    className='flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors'
                  >
                    <div className='flex-1'>
                      <div className='flex items-center gap-3 mb-1'>
                        <h3 className='font-semibold text-foreground'>{client.full_name}</h3>
                        <Badge variant={client.relationship_status === 'active' ? 'default' : 'secondary'}>
                          {client.relationship_status}
                        </Badge>
                        {client.consent_given && (
                          <CheckCircle className='h-4 w-4 text-green-500' />
                        )}
                      </div>
                      <p className='text-sm text-muted-foreground'>{client.email}</p>
                      <div className='flex items-center gap-4 mt-2'>
                        <span className='text-xs text-muted-foreground'>
                          ECM Type: <span className='font-semibold text-[#FCD34D]'>{client.ecm_type}</span>
                        </span>
                        <span className='text-xs text-muted-foreground'>
                          Last calc: {new Date(client.last_calculation).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Button variant='outline' size='sm' asChild>
                        <Link href={`/practitioner/clients/${client.id}`}>
                          View Details
                        </Link>
                      </Button>
                      <Button variant='outline' size='sm' asChild>
                        <Link href={`/practitioner/clients/${client.id}/notes`}>
                          <FileText className='h-4 w-4' />
                        </Link>
                      </Button>
                    </div>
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
