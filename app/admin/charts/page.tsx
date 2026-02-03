'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Search, FileBarChart, Calendar, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface ChartData {
  id: string
  subject_id: string
  genotype_id: string
  created_at: string
  created_by: string
  ruleset_version: string | null
  subject?: { full_name: string }
  creator?: { email: string; full_name: string | null }
}

export default function AdminChartsPage() {
  const [charts, setCharts] = useState<ChartData[]>([])
  const [filteredCharts, setFilteredCharts] = useState<ChartData[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => { loadCharts() }, [])
  useEffect(() => { filterCharts() }, [searchTerm, charts])

  const loadCharts = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('constitutional_charts')
        .select('id, subject_id, genotype_id, created_at, created_by, ruleset_version')
        .order('created_at', { ascending: false })
        .limit(100)

      if (error) throw error

      const chartsWithData = await Promise.all(
        (data || []).map(async (chart) => {
          const [{ data: subject }, { data: creator }] = await Promise.all([
            supabase.from('subjects').select('full_name').eq('id', chart.subject_id).single(),
            supabase.from('profiles').select('email, full_name').eq('id', chart.created_by).single()
          ])
          return { ...chart, subject: subject ?? undefined, creator: creator ?? undefined }
        })
      )
      setCharts(chartsWithData)
    } catch (err) { console.error('Error:', err) }
    finally { setIsLoading(false) }
  }

  const filterCharts = () => {
    if (!searchTerm) { setFilteredCharts(charts); return }
    setFilteredCharts(charts.filter(c => 
      c.subject?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.genotype_id?.toLowerCase().includes(searchTerm.toLowerCase())
    ))
  }

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
    </div>
  )

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--dashboard-card-border)] pb-6">
        <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)]">Charts Explorer</h1>
        <p className="text-[var(--dashboard-text-secondary)] mt-2">View all constitutional charts</p>
      </div>

      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[var(--dashboard-text-secondary)]" />
            <Input
              placeholder="Search by subject name or genotype..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)] placeholder:text-[var(--dashboard-text-secondary)]"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)]">Charts ({filteredCharts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredCharts.map((chart) => (
              <div key={chart.id} className="p-4 bg-[var(--dashboard-bg-secondary)] rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <FileBarChart className="h-6 w-6 text-purple-400" />
                  </div>
                  <div>
                    <div className="font-medium text-[var(--dashboard-text-primary)]">{chart.subject?.full_name || 'Unknown'}</div>
                    <div className="text-sm text-[var(--dashboard-text-secondary)]">Genotype: {chart.genotype_id}</div>
                    <div className="text-xs text-[var(--dashboard-text-muted)] flex items-center gap-1 mt-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(chart.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
                <Badge className="bg-cyan-500/20 text-cyan-300">{chart.ruleset_version || 'v1'}</Badge>
              </div>
            ))}
            {filteredCharts.length === 0 && (
              <p className="text-center py-8 text-[var(--dashboard-text-muted)]">No charts found</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
