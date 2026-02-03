'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  Users,
  FileBarChart,
  Calendar,
  AlertCircle
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface SubjectData {
  id: string
  full_name: string
  birth_date: string
  created_by: string
  created_at: string
  latest_ecm_type: string | null
  latest_chart_at: string | null
  creator?: {
    email: string
    full_name: string | null
  }
  chart_count: number
}

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectData[]>([])
  const [filteredSubjects, setFilteredSubjects] = useState<SubjectData[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    loadSubjects()
  }, [])

  useEffect(() => {
    filterSubjects()
  }, [searchTerm, subjects])

  const loadSubjects = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      // Get all subjects
      const { data: subjectsData, error: subjectsError } = await supabase
        .from('subjects')
        .select('id, full_name, birth_date, created_by, created_at, latest_ecm_type, latest_chart_at')
        .order('created_at', { ascending: false })

      if (subjectsError) throw subjectsError

      // Fetch creator details and chart counts for each subject
      const subjectsWithData = await Promise.all(
        (subjectsData || []).map(async (subject) => {
          // Get creator profile
          const { data: creator } = await supabase
            .from('profiles')
            .select('email, full_name')
            .eq('id', subject.created_by)
            .single()
          
          // Get chart count
          const { count: chartCount } = await supabase
            .from('constitutional_charts')
            .select('*', { count: 'exact', head: true })
            .eq('subject_id', subject.id)
          
          return {
            ...subject,
            creator: creator ?? undefined,
            chart_count: chartCount || 0
          }
        })
      )

      setSubjects(subjectsWithData)
      setFilteredSubjects(subjectsWithData)
    } catch (err: any) {
      console.error('Error loading subjects:', err)
      setError(err.message || 'Failed to load subjects')
    } finally {
      setIsLoading(false)
    }
  }

  const filterSubjects = () => {
    if (!searchTerm) {
      setFilteredSubjects(subjects)
      return
    }

    const filtered = subjects.filter(s => 
      s.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.creator?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.latest_ecm_type?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredSubjects(filtered)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-[var(--dashboard-text-secondary)]">Loading subjects...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[var(--dashboard-card-border)] pb-6">
        <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)]">Subjects Explorer</h1>
        <p className="text-[var(--dashboard-text-secondary)] mt-2">View all subjects across the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)]">{subjects.length}</div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">Total Subjects</p>
              </div>
              <Users className="h-8 w-8 text-cyan-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)]">
                  {subjects.filter(s => s.chart_count > 0).length}
                </div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">With Charts</p>
              </div>
              <FileBarChart className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)]">
                  {subjects.reduce((sum, s) => sum + s.chart_count, 0)}
                </div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">Total Charts</p>
              </div>
              <FileBarChart className="h-8 w-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[var(--dashboard-text-secondary)]" />
            <Input
              placeholder="Search by name, email, or ECM type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)] placeholder:text-[var(--dashboard-text-secondary)]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Subjects List */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)]">Subjects ({filteredSubjects.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredSubjects.map((subject) => (
              <div 
                key={subject.id}
                className="p-4 bg-[var(--dashboard-bg-secondary)] rounded-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-cyan-500/20 flex items-center justify-center">
                      <Users className="h-6 w-6 text-cyan-400" />
                    </div>
                    <div>
                      <div className="font-medium text-[var(--dashboard-text-primary)]">{subject.full_name}</div>
                      <div className="text-sm text-[var(--dashboard-text-secondary)] flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        DOB: {new Date(subject.birth_date).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-[var(--dashboard-text-muted)] mt-1">
                        Created by: {subject.creator?.full_name || subject.creator?.email || 'Unknown'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {subject.latest_ecm_type && (
                      <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                        {subject.latest_ecm_type}
                      </Badge>
                    )}
                    <div className="text-center">
                      <div className="text-lg font-bold text-[var(--dashboard-text-primary)]">{subject.chart_count}</div>
                      <div className="text-xs text-[var(--dashboard-text-secondary)]">Charts</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {filteredSubjects.length === 0 && (
              <div className="text-center py-8 text-[var(--dashboard-text-muted)]">
                {searchTerm ? 'No subjects found matching your search' : 'No subjects yet'}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
