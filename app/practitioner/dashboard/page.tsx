'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { 
  Search, 
  Filter, 
  UserPlus, 
  Calendar, 
  FileText, 
  MoreVertical,
  Clock,
  CheckCircle,
  AlertCircle,
  GitCompare,
  ChevronDown,
  Users
} from 'lucide-react'
import { 
  DashboardCard, 
  DashboardCardContent, 
  DashboardCardDescription, 
  DashboardCardHeader, 
  DashboardCardTitle 
} from '@/components/admin/DashboardCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { StatsCard } from '@/components/admin/StatsCard'
import { usePractitionerStats } from '@/hooks/usePractitioner'
import { useMyClients } from '@/hooks/useMyClients'
import { useUser } from '@/hooks/useUser'
import type { SubjectWithDetails } from '@/lib/types/practitioner'
import { cn } from '@/lib/utils'
import { useTheme } from '@/providers/ThemeProvider'

type FilterType = 'all' | 'pending' | 'granted' | 'expiring'

export default function PractitionerDashboard() {
  const { user } = useUser()
  const { data: stats, isLoading: statsLoading } = usePractitionerStats()
  const { data: clients, isLoading: clientsLoading } = useMyClients(user?.id)
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<FilterType>('all')
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [ecmFilter, setEcmFilter] = useState<string>('')
  const [subtypeFilter, setSubtypeFilter] = useState<string>('')

  // Filter and search clients
  const filteredClients = useMemo(() => {
    if (!clients) return []
    
    let filtered = clients as SubjectWithDetails[]
    
    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(c => 
        c.full_name?.toLowerCase().includes(term) ||
        c.latest_ecm_type?.toLowerCase().includes(term) ||
        c.latest_subtype?.toLowerCase().includes(term)
      )
    }
    
    // Consent filter
    if (filterType === 'pending') {
      filtered = filtered.filter(c => 
        c.subject_access?.some(sa => sa.consent === 'pending' && sa.is_active)
      )
    } else if (filterType === 'granted') {
      filtered = filtered.filter(c => 
        c.subject_access?.some(sa => sa.consent === 'granted' && sa.is_active)
      )
    } else if (filterType === 'expiring') {
      const thirtyDaysFromNow = new Date()
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
      filtered = filtered.filter(c => 
        c.subject_access?.some(sa => 
          sa.expires_at && new Date(sa.expires_at) <= thirtyDaysFromNow && sa.is_active
        )
      )
    }
    
    // ECM type filter
    if (ecmFilter) {
      filtered = filtered.filter(c => c.latest_ecm_type === ecmFilter)
    }
    
    // Subtype filter
    if (subtypeFilter) {
      filtered = filtered.filter(c => c.latest_subtype === subtypeFilter)
    }
    
    return filtered
  }, [clients, searchTerm, filterType, ecmFilter, subtypeFilter])

  // Get unique ECM types and subtypes for filter dropdowns
  const ecmTypes = useMemo(() => {
    if (!clients) return []
    const types = new Set((clients as SubjectWithDetails[]).map(c => c.latest_ecm_type).filter(Boolean))
    return Array.from(types)
  }, [clients])

  const subtypes = useMemo(() => {
    if (!clients) return []
    const types = new Set((clients as SubjectWithDetails[]).map(c => c.latest_subtype).filter(Boolean))
    return Array.from(types)
  }, [clients])

  // Handle compare selection
  const toggleCompareSelection = (clientId: string) => {
    if (selectedForCompare.includes(clientId)) {
      setSelectedForCompare(prev => prev.filter(id => id !== clientId))
    } else if (selectedForCompare.length < 8) {
      setSelectedForCompare(prev => [...prev, clientId])
    }
  }

  const getConsentBadge = (client: SubjectWithDetails) => {
    const access = client.subject_access?.find(sa => sa.is_active)
    if (!access) return null
    
    switch (access.consent) {
      case 'granted':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Granted</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">Pending</Badge>
      case 'revoked':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Revoked</Badge>
      default:
        return <Badge className="bg-[var(--dashboard-bg-secondary)] text-[var(--dashboard-text-secondary)] hover:bg-[var(--dashboard-bg-secondary)]">Not Required</Badge>
    }
  }

  if (clientsLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--dashboard-accent-purple)] mx-auto mb-4"></div>
          <p className="text-[var(--dashboard-text-secondary)]">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--dashboard-text-primary)]">Clients</h1>
        <p className="text-[var(--dashboard-text-secondary)]">Manage your clients and track their constitutional health journey</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Active Clients"
          value={stats?.active_clients || 0}
          description={`of ${stats?.cap || 15} cap`}
          icon={CheckCircle}
          className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]"
        />
        <StatsCard
          title="Pending Consent"
          value={stats?.pending_consent || 0}
          icon={AlertCircle}
          className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]"
        />
        <StatsCard
          title="Charts This Week"
          value={stats?.charts_this_week || 0}
          icon={FileText}
          className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]"
        />
        <StatsCard
          title="Reports This Week"
          value={stats?.reports_this_week || 0}
          icon={Calendar}
          className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]"
        />
      </div>

      {/* Clients List */}
      <DashboardCard>
        <DashboardCardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <DashboardCardTitle>Client List</DashboardCardTitle>
              <DashboardCardDescription>
                {filteredClients.length} client{filteredClients.length !== 1 ? 's' : ''} found
              </DashboardCardDescription>
            </div>
            <div className="flex gap-2">
              {selectedForCompare.length > 0 && (
                <Link href={`/practitioner/dashboard/compare?ids=${selectedForCompare.join(',')}`}>
                  <Button variant="outline" className="gap-2">
                    <GitCompare className="h-4 w-4" />
                    Compare ({selectedForCompare.length})
                  </Button>
                </Link>
              )}
              <Link href="/practitioner/dashboard/new-client">
                <Button className="gap-2">
                  <UserPlus className="h-4 w-4" />
                  New Client
                </Button>
              </Link>
            </div>
          </div>
        </DashboardCardHeader>
        <DashboardCardContent>
          {/* Search and Filters */}
          <div className="space-y-4 mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-[var(--dashboard-text-muted)]" />
                <Input
                  placeholder="Search by name, ECM type, subtype..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={cn(
                    "pl-10 transition-colors duration-200",
                    isDark 
                      ? "bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)]" 
                      : "bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)]"
                  )}
                />
              </div>
              <Button 
                variant="outline" 
                className="gap-2"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4" />
                Filters
                <ChevronDown className={cn("h-4 w-4 transition-transform", showFilters && "rotate-180")} />
              </Button>
            </div>

            {/* Filter Chips */}
            <div className="flex flex-wrap gap-2">
              {(['all', 'pending', 'granted', 'expiring'] as FilterType[]).map((type) => (
                <Button
                  key={type}
                  variant={filterType === type ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterType(type)}
                  className="capitalize"
                >
                  {type === 'all' ? 'All Clients' : type}
                </Button>
              ))}
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg transition-colors duration-200 bg-[var(--dashboard-bg-secondary)]">
                <div>
                  <label className="text-sm font-medium mb-1 block transition-colors duration-200 text-[var(--dashboard-text-secondary)]">ECM Type</label>
                  <select
                    value={ecmFilter}
                    onChange={(e) => setEcmFilter(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm transition-colors duration-200 bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)]"
                  >
                    <option value="">All Types</option>
                    {ecmTypes.map(type => (
                      <option key={type} value={type!}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block transition-colors duration-200 text-[var(--dashboard-text-secondary)]">Subtype</label>
                  <select
                    value={subtypeFilter}
                    onChange={(e) => setSubtypeFilter(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm transition-colors duration-200 bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)]"
                  >
                    <option value="">All Subtypes</option>
                    {subtypes.map(type => (
                      <option key={type} value={type!}>{type}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 flex items-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEcmFilter('')
                      setSubtypeFilter('')
                      setFilterType('all')
                      setSearchTerm('')
                    }}
                  >
                    Clear All Filters
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Compare Selection Info */}
          {selectedForCompare.length > 0 && (
            <div className={cn(
              "mb-4 p-3 rounded-lg flex items-center justify-between transition-colors duration-200",
              isDark ? "bg-blue-500/20" : "bg-blue-50"
            )}>
              <span className={cn(
                "text-sm transition-colors duration-200",
                isDark ? "text-blue-300" : "text-blue-700"
              )}>
                {selectedForCompare.length} of 8 clients selected for comparison
              </span>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setSelectedForCompare([])}
              >
                Clear Selection
              </Button>
            </div>
          )}

          {/* Clients Table */}
          {filteredClients.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-16 w-16 mx-auto mb-4 text-[var(--dashboard-text-muted)]" />
              <p className="text-[var(--dashboard-text-muted)] mb-4">No clients found</p>
              <Link href="/practitioner/dashboard/new-client">
                <Button>Add Your First Client</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="transition-colors duration-200 bg-[var(--dashboard-table-header)]">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[var(--dashboard-text-muted)]">
                      <input
                        type="checkbox"
                        checked={selectedForCompare.length === Math.min(filteredClients.length, 8) && filteredClients.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedForCompare(filteredClients.slice(0, 8).map(c => c.id))
                          } else {
                            setSelectedForCompare([])
                          }
                        }}
                        className="rounded border-[var(--dashboard-input-border)]"
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[var(--dashboard-text-muted)]">Name</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[var(--dashboard-text-muted)]">DOB</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[var(--dashboard-text-muted)]">ECM Type</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[var(--dashboard-text-muted)]">Subtype</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[var(--dashboard-text-muted)]">Last Chart</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[var(--dashboard-text-muted)]">Consent</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-[var(--dashboard-text-muted)]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y transition-colors duration-200 divide-[var(--dashboard-divider)]">
                  {filteredClients.map((client) => (
                    <tr 
                      key={client.id} 
                      className={cn(
                        "transition-colors hover:bg-[var(--dashboard-table-row-hover)]",
                        selectedForCompare.includes(client.id) && "bg-blue-500/20"
                      )}
                    >
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          checked={selectedForCompare.includes(client.id)}
                          onChange={() => toggleCompareSelection(client.id)}
                          disabled={!selectedForCompare.includes(client.id) && selectedForCompare.length >= 8}
                          className="rounded border-[var(--dashboard-input-border)]"
                        />
                      </td>
                      <td className="px-4 py-4">
                        <Link 
                          href={`/practitioner/dashboard/client/${client.id}`}
                          className={cn(
                            "font-medium hover:text-[var(--dashboard-accent-purple)] transition-colors",
                            "text-[var(--dashboard-text-primary)]"
                          )}
                        >
                          {client.full_name}
                        </Link>
                      </td>
                      <td className="px-4 py-4 text-sm text-[var(--dashboard-text-secondary)]">
                        {client.birth_date ? new Date(client.birth_date).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-4">
                        {client.latest_ecm_type ? (
                          <Badge variant="secondary">{client.latest_ecm_type}</Badge>
                        ) : (
                          <span className="text-[var(--dashboard-text-muted)]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-[var(--dashboard-text-secondary)]">
                        {client.latest_subtype || '—'}
                      </td>
                      <td className="px-4 py-4 text-sm text-[var(--dashboard-text-secondary)]">
                        {client.latest_chart_at ? (
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(client.latest_chart_at).toLocaleDateString()}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {getConsentBadge(client)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/practitioner/dashboard/client/${client.id}`}>
                            <Button variant="ghost" size="sm">View</Button>
                          </Link>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </DashboardCardContent>
      </DashboardCard>
    </div>
  )
}

