'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { 
  SubjectWithDetails, 
  PractitionerStats, 
  CreateSubjectForm,
  CreateAnnotationForm,
  CreateChartForm,
  CreateReportForm,
  GrantAccessForm
} from '@/lib/types/practitioner'

// Fetch practitioner stats
export function usePractitionerStats() {
  return useQuery<PractitionerStats>({
    queryKey: ['practitioner-stats'],
    queryFn: async () => {
      const res = await fetch('/api/practitioner/stats')
      if (!res.ok) throw new Error('Failed to fetch stats')
      return res.json()
    }
  })
}

// Fetch all subjects for practitioner
export function usePractitionerSubjects() {
  return useQuery<SubjectWithDetails[]>({
    queryKey: ['practitioner-subjects'],
    queryFn: async () => {
      const res = await fetch('/api/practitioner/subjects')
      if (!res.ok) throw new Error('Failed to fetch subjects')
      const data = await res.json()
      return data.subjects || []
    }
  })
}

// Fetch single subject with details
export function usePractitionerSubject(subjectId: string | undefined) {
  return useQuery<SubjectWithDetails>({
    queryKey: ['practitioner-subject', subjectId],
    queryFn: async () => {
      if (!subjectId) throw new Error('No subject ID')
      const res = await fetch(`/api/practitioner/subjects/${subjectId}`)
      if (!res.ok) throw new Error('Failed to fetch subject')
      const data = await res.json()
      return data.subject
    },
    enabled: !!subjectId
  })
}

// Create new subject
export function useCreateSubject() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateSubjectForm) => {
      const res = await fetch('/api/practitioner/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to create subject')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['practitioner-subjects'] })
      queryClient.invalidateQueries({ queryKey: ['practitioner-stats'] })
    }
  })
}

// Create chart for subject
export function useCreateChart(subjectId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateChartForm) => {
      const res = await fetch(`/api/practitioner/subjects/${subjectId}/charts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to create chart')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['practitioner-subject', subjectId] })
      queryClient.invalidateQueries({ queryKey: ['practitioner-stats'] })
    }
  })
}

// Create annotation for subject
export function useCreateAnnotation(subjectId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateAnnotationForm) => {
      const res = await fetch(`/api/practitioner/subjects/${subjectId}/annotations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to create annotation')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['practitioner-subject', subjectId] })
    }
  })
}

// Create report for subject
export function useCreateReport(subjectId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateReportForm) => {
      const res = await fetch(`/api/practitioner/subjects/${subjectId}/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to create report')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['practitioner-subject', subjectId] })
      queryClient.invalidateQueries({ queryKey: ['practitioner-stats'] })
    }
  })
}

// Grant access to subject
export function useGrantAccess(subjectId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: GrantAccessForm) => {
      const res = await fetch(`/api/practitioner/subjects/${subjectId}/access`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to grant access')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['practitioner-subject', subjectId] })
    }
  })
}

// Revoke access from subject
export function useRevokeAccess(subjectId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (accessId: string) => {
      const res = await fetch(`/api/practitioner/subjects/${subjectId}/access/${accessId}`, {
        method: 'DELETE'
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to revoke access')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['practitioner-subject', subjectId] })
    }
  })
}

// Send report via email
export function useSendReport(subjectId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: { reportId: string, recipients: string[], status: 'sent' | 'failed', error?: string }) => {
      const { reportId, ...sendData } = data
      const res = await fetch(`/api/practitioner/subjects/${subjectId}/reports/${reportId}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sendData)
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to log report send')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['practitioner-subject', subjectId] })
    }
  })
}
