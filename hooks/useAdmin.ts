import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { 
  AdminStats, 
  AdminUser, 
  AdminPractitioner, 
  AdminSubject, 
  AdminChart,
  AdminReport,
  AdminAuditEntry,
  AdminChartsFilter,
  AdminSubjectsFilter,
  AdminPractitionersFilter,
  AdminAuditFilter
} from '@/lib/types/admin'

// Admin Stats
export function useAdminStats() {
  return useQuery<AdminStats>({
    queryKey: ['admin', 'stats'],
    queryFn: async () => {
      const response = await fetch('/api/admin/stats')
      if (!response.ok) {
        throw new Error('Failed to fetch admin stats')
      }
      return response.json()
    },
    refetchInterval: 30000 // Refresh every 30 seconds
  })
}

// Admin Practitioners
export function useAdminPractitioners(filter?: AdminPractitionersFilter) {
  const params = new URLSearchParams()
  if (filter?.search) params.append('search', filter.search)
  if (filter?.clinic_id) params.append('clinic_id', filter.clinic_id)
  if (filter?.status) params.append('status', filter.status)
  if (filter?.at_cap !== undefined) params.append('at_cap', String(filter.at_cap))

  return useQuery<AdminPractitioner[]>({
    queryKey: ['admin', 'practitioners', filter],
    queryFn: async () => {
      const response = await fetch(`/api/admin/practitioners?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch practitioners')
      }
      return response.json()
    }
  })
}

export function useUpdatePractitionerCap() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ practitionerId, newCap }: { practitionerId: string; newCap: number }) => {
      const response = await fetch(`/api/admin/practitioners/${practitionerId}/cap`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ new_cap: newCap })
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update cap')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'practitioners'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] })
    }
  })
}

// Admin Subjects
export function useAdminSubjects(filter?: AdminSubjectsFilter) {
  const params = new URLSearchParams()
  if (filter?.search) params.append('search', filter.search)
  if (filter?.practitioner_id) params.append('practitioner_id', filter.practitioner_id)
  if (filter?.clinic_id) params.append('clinic_id', filter.clinic_id)
  if (filter?.consent_status) params.append('consent_status', filter.consent_status)
  if (filter?.has_charts !== undefined) params.append('has_charts', String(filter.has_charts))
  if (filter?.date_from) params.append('date_from', filter.date_from)
  if (filter?.date_to) params.append('date_to', filter.date_to)

  return useQuery<AdminSubject[]>({
    queryKey: ['admin', 'subjects', filter],
    queryFn: async () => {
      const response = await fetch(`/api/admin/subjects?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch subjects')
      }
      return response.json()
    }
  })
}

// Admin Charts Explorer
export function useAdminCharts(filter?: AdminChartsFilter) {
  const params = new URLSearchParams()
  if (filter?.search) params.append('search', filter.search)
  if (filter?.practitioner_id) params.append('practitioner_id', filter.practitioner_id)
  if (filter?.clinic_id) params.append('clinic_id', filter.clinic_id)
  if (filter?.ecm) params.append('ecm', filter.ecm)
  if (filter?.subtype) params.append('subtype', filter.subtype)
  if (filter?.status) params.append('status', filter.status)
  if (filter?.date_from) params.append('date_from', filter.date_from)
  if (filter?.date_to) params.append('date_to', filter.date_to)
  if (filter?.has_annotations !== undefined) params.append('has_annotations', String(filter.has_annotations))
  if (filter?.report_sent !== undefined) params.append('report_sent', String(filter.report_sent))

  return useQuery<AdminChart[]>({
    queryKey: ['admin', 'charts', filter],
    queryFn: async () => {
      const response = await fetch(`/api/admin/charts?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch charts')
      }
      return response.json()
    }
  })
}

export function useAdminChart(chartId: string) {
  return useQuery<AdminChart>({
    queryKey: ['admin', 'chart', chartId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/charts/${chartId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch chart')
      }
      return response.json()
    },
    enabled: !!chartId
  })
}

// Admin Reports
export function useAdminReports(filter?: { date_from?: string; date_to?: string; status?: string }) {
  const params = new URLSearchParams()
  if (filter?.date_from) params.append('date_from', filter.date_from)
  if (filter?.date_to) params.append('date_to', filter.date_to)
  if (filter?.status) params.append('status', filter.status)

  return useQuery<AdminReport[]>({
    queryKey: ['admin', 'reports', filter],
    queryFn: async () => {
      const response = await fetch(`/api/admin/reports?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch reports')
      }
      return response.json()
    }
  })
}

// Admin Audit Log
export function useAdminAuditLog(filter?: AdminAuditFilter) {
  const params = new URLSearchParams()
  if (filter?.actor_id) params.append('actor_id', filter.actor_id)
  if (filter?.action) params.append('action', filter.action)
  if (filter?.target_type) params.append('target_type', filter.target_type)
  if (filter?.date_from) params.append('date_from', filter.date_from)
  if (filter?.date_to) params.append('date_to', filter.date_to)

  return useQuery<AdminAuditEntry[]>({
    queryKey: ['admin', 'audit', filter],
    queryFn: async () => {
      const response = await fetch(`/api/admin/audit?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch audit log')
      }
      return response.json()
    }
  })
}

// Admin User Actions
export function useLockUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ userId, lock }: { userId: string; lock: boolean }) => {
      const response = await fetch(`/api/admin/users/${userId}/lock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lock })
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update user lock status')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] })
    }
  })
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ userId, roleId, action }: { userId: string; roleId: string; action: 'add' | 'remove' }) => {
      const response = await fetch(`/api/admin/users/${userId}/roles`, {
        method: action === 'add' ? 'POST' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role_id: roleId })
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update user role')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'practitioners'] })
    }
  })
}
