'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Stethoscope, 
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Mail
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface PractitionerData {
  id: string
  person_id: string
  license_number: string | null
  specialization: string | null
  years_of_experience: number | null
  bio: string | null
  verification_status: string
  verification_date: string | null
  verified_by: string | null
  is_accepting_clients: boolean
  max_clients: number | null
  hourly_rate: number | null
  created_at: string
  updated_at: string
  person_profile: {
    full_name: string
    phone_number: string | null
    user_id: string
  } | null
  client_count?: number
}

export default function AdminPractitionersPage() {
  const [practitioners, setPractitioners] = useState<PractitionerData[]>([])
  const [filteredPractitioners, setFilteredPractitioners] = useState<PractitionerData[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPractitioner, setSelectedPractitioner] = useState<PractitionerData | null>(null)
  const supabase = createClient()

  useEffect(() => {
    loadPractitioners()
  }, [])

  useEffect(() => {
    filterPractitioners()
  }, [searchTerm, filterStatus, practitioners])

  const loadPractitioners = async () => {
    setIsLoading(true)
    
    // Get practitioner_data
    const { data: pracData, error } = await supabase
      .from('practitioner_data')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('❌ Error loading practitioners:', error)
      setIsLoading(false)
      return
    }

    if (pracData && pracData.length > 0) {
      // Manually fetch person_profile and client counts for each practitioner
      const practitionersWithCounts = await Promise.all(
        pracData.map(async (prac) => {
          // Get person profile
          const { data: personProfile } = await supabase
            .from('person_profile')
            .select('full_name, phone_number, user_id')
            .eq('person_id', prac.person_id)
            .single()
          
          // Get client count
          const { count } = await supabase
            .from('practitioner_clients')
            .select('*', { count: 'exact', head: true })
            .eq('practitioner_id', prac.person_id)
            .eq('status', 'active')
          
          return {
            ...prac,
            person_profile: personProfile,
            client_count: count || 0
          }
        })
      )
      
      setPractitioners(practitionersWithCounts as unknown as PractitionerData[])
    }
    
    setIsLoading(false)
  }

  const filterPractitioners = () => {
    let filtered = practitioners

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(prac => 
        prac.person_profile?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prac.license_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prac.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(prac => prac.verification_status === filterStatus)
    }

    setFilteredPractitioners(filtered)
  }

  const updateVerificationStatus = async (practitionerId: string, status: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    
    const { error } = await supabase
      .from('practitioner_data')
      .update({ 
        verification_status: status,
        verification_date: status === 'verified' ? new Date().toISOString() : null,
        verified_by: status === 'verified' ? user?.id : null
      })
      .eq('id', practitionerId)

    if (!error) {
      loadPractitioners()
      setSelectedPractitioner(null)
    }
  }

  const toggleAcceptingClients = async (practitionerId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('practitioner_data')
      .update({ is_accepting_clients: !currentStatus })
      .eq('id', practitionerId)

    if (!error) {
      loadPractitioners()
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Verified</Badge>
      case 'pending':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-gray-200 pb-6">
        <h1 className="text-3xl font-bold text-gray-900">Practitioner Management</h1>
        <p className="text-gray-600 mt-2">Verify and manage practitioners</p>
      </div>

      {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-gray-900">{practitioners.length}</div>
                  <p className="text-xs text-gray-600">Total Practitioners</p>
                </div>
                <Stethoscope className="h-8 w-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-gray-900">
                    {practitioners.filter(p => p.verification_status === 'verified').length}
                  </div>
                  <p className="text-xs text-gray-600">Verified</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-gray-900">
                    {practitioners.filter(p => p.verification_status === 'pending').length}
                  </div>
                  <p className="text-xs text-gray-600">Pending Review</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-gray-900">
                    {practitioners.filter(p => p.is_accepting_clients).length}
                  </div>
                  <p className="text-xs text-gray-600">Accepting Clients</p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-600" />
                <Input
                  placeholder="Search by name, license, or specialization..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white border-gray-200 text-gray-900 placeholder:text-gray-400"
                />
              </div>
              
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Practitioners Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Practitioners List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-900">All Practitioners ({filteredPractitioners.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : (
                  <div className="space-y-3">
                    {filteredPractitioners.map((prac) => (
                      <div
                        key={prac.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedPractitioner(prac)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedPractitioner(prac);
                          }
                        }}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedPractitioner?.id === prac.id 
                            ? 'bg-blue-50 border-blue-500' 
                            : 'hover:bg-accent/50'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4 flex-1">
                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                              <Stethoscope className="h-6 w-6" />
                            </div>
                            
                            <div className="flex-1">
                              <div className="font-semibold text-lg text-gray-900">
                                {prac.person_profile?.full_name || 'Unknown'}
                              </div>
                              {prac.specialization && (
                                <div className="text-sm text-gray-600 mb-2">
                                  {prac.specialization}
                                </div>
                              )}
                              <div className="flex items-center gap-2 flex-wrap">
                                {getStatusBadge(prac.verification_status)}
                                {prac.is_accepting_clients && (
                                  <Badge variant="outline" className="bg-blue-500/10 text-blue-500">
                                    Accepting Clients
                                  </Badge>
                                )}
                                {prac.years_of_experience && (
                                  <Badge variant="outline">
                                    {prac.years_of_experience} years exp
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-2xl font-bold text-gray-900">{prac.client_count}</div>
                            <div className="text-xs text-gray-600">Clients</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Practitioner Details */}
          <div className="lg:col-span-1">
            {selectedPractitioner ? (
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="text-gray-900">Practitioner Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="text-sm font-medium text-gray-600">Name</div>
                    <div className="font-semibold text-gray-900">
                      {selectedPractitioner.person_profile?.full_name || 'N/A'}
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-gray-600">License Number</div>
                    <div className="font-mono text-sm text-gray-700">
                      {selectedPractitioner.license_number || 'Not provided'}
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-gray-600">Specialization</div>
                    <div>{selectedPractitioner.specialization || 'Not specified'}</div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-gray-600">Experience</div>
                    <div>{selectedPractitioner.years_of_experience || 0} years</div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-gray-600">Hourly Rate</div>
                    <div>${selectedPractitioner.hourly_rate || 'Not set'}</div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-gray-600">Max Clients</div>
                    <div>{selectedPractitioner.max_clients || 'Unlimited'}</div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-gray-600">Current Clients</div>
                    <div className="font-bold text-gray-900">{selectedPractitioner.client_count}</div>
                  </div>
                  
                  {selectedPractitioner.bio && (
                    <div>
                      <div className="text-sm font-medium text-gray-600">Bio</div>
                      <div className="text-sm text-gray-700">{selectedPractitioner.bio}</div>
                    </div>
                  )}
                  
                  <div>
                    <div className="text-sm font-medium text-gray-600">Status</div>
                    <div className="mt-1">{getStatusBadge(selectedPractitioner.verification_status)}</div>
                  </div>
                  
                  <div className="pt-4 space-y-2 border-t">
                    {selectedPractitioner.verification_status === 'pending' && (
                      <>
                        <Button
                          className="w-full"
                          onClick={() => updateVerificationStatus(selectedPractitioner.id, 'verified')}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Verify Practitioner
                        </Button>
                        <Button
                          variant="destructive"
                          className="w-full"
                          onClick={() => updateVerificationStatus(selectedPractitioner.id, 'rejected')}
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject Application
                        </Button>
                      </>
                    )}
                    
                    {selectedPractitioner.verification_status === 'verified' && (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => toggleAcceptingClients(
                          selectedPractitioner.id, 
                          selectedPractitioner.is_accepting_clients
                        )}
                      >
                        {selectedPractitioner.is_accepting_clients 
                          ? 'Stop Accepting Clients' 
                          : 'Start Accepting Clients'
                        }
                      </Button>
                    )}
                    
                    <Button variant="outline" className="w-full">
                      <Mail className="h-4 w-4 mr-2" />
                      Contact Practitioner
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-gray-600">
                  Select a practitioner to view details
                </CardContent>
              </Card>
            )}
          </div>
        </div>
    </div>
  )
}







