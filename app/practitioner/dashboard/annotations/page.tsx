'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  MessageSquare, 
  Search, 
  Filter,
  Eye,
  EyeOff,
  Users,
  Lock
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { usePractitionerSubjects } from '@/hooks/usePractitioner'
import type { Annotation, AnnotationVisibility } from '@/lib/types/practitioner'

export default function AnnotationsPage() {
  const { data: subjects } = usePractitionerSubjects()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterVisibility, setFilterVisibility] = useState<'all' | AnnotationVisibility>('all')

  // Flatten all annotations from all subjects
  const allAnnotations = subjects?.flatMap(subject => 
    (subject.annotations || []).map(annotation => ({
      ...annotation,
      subject_name: subject.full_name,
      subject_id: subject.id
    }))
  ) || []

  // Filter annotations
  const filteredAnnotations = allAnnotations.filter(annotation => {
    const content = annotation.body || ''
    const matchesSearch = 
      content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      annotation.subject_name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesVisibility = filterVisibility === 'all' || annotation.visibility === filterVisibility
    return matchesSearch && matchesVisibility
  })

  // Sort by created date descending
  const sortedAnnotations = [...filteredAnnotations].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  // Group by date
  const groupedByDate = sortedAnnotations.reduce((groups, annotation) => {
    const date = new Date(annotation.created_at).toLocaleDateString()
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(annotation)
    return groups
  }, {} as Record<string, typeof sortedAnnotations>)

  const getVisibilityIcon = (visibility?: AnnotationVisibility) => {
    switch (visibility) {
      case 'client_visible':
        return <Eye className="h-4 w-4 text-green-500" />
      case 'clinic_visible':
        return <Users className="h-4 w-4 text-blue-500" />
      default:
        return <Lock className="h-4 w-4 text-[var(--dashboard-text-muted)]" />
    }
  }

  const getVisibilityBadge = (visibility?: AnnotationVisibility) => {
    switch (visibility) {
      case 'client_visible':
        return <Badge className="bg-green-100 text-green-700">Client Visible</Badge>
      case 'clinic_visible':
        return <Badge className="bg-blue-100 text-blue-700">Clinic Visible</Badge>
      default:
        return <Badge variant="outline">Private</Badge>
    }
  }

  // Calculate stats
  const totalNotes = allAnnotations.length
  const privateNotes = allAnnotations.filter(a => a.visibility === 'practitioner_only').length
  const clinicNotes = allAnnotations.filter(a => a.visibility === 'clinic_visible').length
  const clientNotes = allAnnotations.filter(a => a.visibility === 'client_visible').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/practitioner/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[var(--dashboard-text-primary)]">Notes & Annotations</h1>
            <p className="text-[var(--dashboard-text-secondary)]">View all notes across your clients</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-[var(--dashboard-bg)] flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-[var(--dashboard-text-secondary)]" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalNotes}</p>
                <p className="text-xs text-[var(--dashboard-text-muted)]">Total Notes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-[var(--dashboard-bg)] flex items-center justify-center">
                <Lock className="h-5 w-5 text-[var(--dashboard-text-muted)]" />
              </div>
              <div>
                <p className="text-2xl font-bold">{privateNotes}</p>
                <p className="text-xs text-[var(--dashboard-text-muted)]">Private</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{clinicNotes}</p>
                <p className="text-xs text-[var(--dashboard-text-muted)]">Clinic Visible</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Eye className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{clientNotes}</p>
                <p className="text-xs text-[var(--dashboard-text-muted)]">Client Visible</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--dashboard-text-muted)]" />
          <Input
            placeholder="Search notes or clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={filterVisibility === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterVisibility('all')}
          >
            All
          </Button>
          <Button
            variant={filterVisibility === 'practitioner_only' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterVisibility('practitioner_only')}
          >
            <Lock className="h-3 w-3 mr-1" />
            Private
          </Button>
          <Button
            variant={filterVisibility === 'clinic_visible' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterVisibility('clinic_visible')}
          >
            <Users className="h-3 w-3 mr-1" />
            Clinic
          </Button>
          <Button
            variant={filterVisibility === 'client_visible' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterVisibility('client_visible')}
          >
            <Eye className="h-3 w-3 mr-1" />
            Client
          </Button>
        </div>
      </div>

      {/* Annotations List grouped by date */}
      {Object.keys(groupedByDate).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(groupedByDate).map(([date, annotations]) => (
            <div key={date}>
              <h3 className="text-sm font-medium text-[var(--dashboard-text-muted)] mb-3">{date}</h3>
              <div className="space-y-3">
                {annotations.map((annotation) => (
                  <Card key={annotation.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 mt-1">
                          {getVisibilityIcon(annotation.visibility)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Link 
                              href={`/practitioner/dashboard/client/${annotation.subject_id}`}
                              className="font-medium text-indigo-600 hover:underline"
                            >
                              {annotation.subject_name}
                            </Link>
                            {getVisibilityBadge(annotation.visibility)}
                          </div>
                          <p className="text-[var(--dashboard-text-primary)] whitespace-pre-wrap">{annotation.body}</p>
                          <p className="text-xs text-[var(--dashboard-text-muted)] mt-2">
                            {new Date(annotation.created_at).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <MessageSquare className="h-16 w-16 text-[var(--dashboard-text-muted)] mx-auto mb-4" />
            <h3 className="text-lg font-medium text-[var(--dashboard-text-primary)] mb-2">No Notes Found</h3>
            <p className="text-[var(--dashboard-text-secondary)] mb-6">
              {searchQuery || filterVisibility !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Add notes to your clients to see them here'}
            </p>
            <Link href="/practitioner/dashboard">
              <Button>Go to Clients</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
