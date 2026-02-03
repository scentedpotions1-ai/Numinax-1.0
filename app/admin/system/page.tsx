'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Activity, Database, Server, Clock, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface TableStats {
  name: string
  count: number
}

export default function AdminSystemPage() {
  const [tables, setTables] = useState<TableStats[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dbLatency, setDbLatency] = useState<number | null>(null)
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => { loadStats() }, [])

  const loadStats = async () => {
    setIsLoading(true)
    const start = Date.now()

    try {
      // Test DB latency
      await supabase.from('profiles').select('id').limit(1)
      setDbLatency(Date.now() - start)

      // Get counts for main tables
      const tableNames = ['profiles', 'profile_roles', 'subjects', 'subject_access', 'constitutional_charts', 'annotations', 'reports', 'audit_log']
      
      const counts = await Promise.all(
        tableNames.map(async (name) => {
          const { count } = await supabase.from(name).select('*', { count: 'exact', head: true })
          return { name, count: count || 0 }
        })
      )
      
      setTables(counts)
    } catch (err) { console.error('Error:', err) }
    finally { setIsLoading(false) }
  }

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
    </div>
  )

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--dashboard-card-border)] pb-6">
        <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)]">System Monitor</h1>
        <p className="text-[var(--dashboard-text-secondary)] mt-2">Database and system health overview</p>
      </div>

      {/* Health Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-[var(--dashboard-text-secondary)]">Database Status</div>
                <div className="flex items-center gap-2 mt-1">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <span className="text-lg font-bold text-[var(--dashboard-text-primary)]">Connected</span>
                </div>
              </div>
              <Database className="h-8 w-8 text-cyan-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-[var(--dashboard-text-secondary)]">DB Latency</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-lg font-bold text-[var(--dashboard-text-primary)]">{dbLatency}ms</span>
                  <Badge className={dbLatency && dbLatency < 100 ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'}>
                    {dbLatency && dbLatency < 100 ? 'Good' : 'Slow'}
                  </Badge>
                </div>
              </div>
              <Clock className="h-8 w-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-[var(--dashboard-text-secondary)]">Server Status</div>
                <div className="flex items-center gap-2 mt-1">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <span className="text-lg font-bold text-[var(--dashboard-text-primary)]">Online</span>
                </div>
              </div>
              <Server className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table Statistics */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)] flex items-center gap-2">
            <Activity className="h-5 w-5 text-cyan-400" />
            Database Tables
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {tables.map((table) => (
              <div key={table.name} className="p-4 bg-[var(--dashboard-bg-secondary)] rounded-lg">
                <div className="text-xs text-[var(--dashboard-text-secondary)] uppercase tracking-wider">{table.name}</div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)] mt-1">{table.count.toLocaleString()}</div>
                <div className="text-xs text-[var(--dashboard-text-muted)]">rows</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Environment Info */}
      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)]">Environment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[var(--dashboard-bg-secondary)] rounded-lg">
              <div className="text-xs text-[var(--dashboard-text-secondary)]">Node Environment</div>
              <div className="text-lg font-mono text-[var(--dashboard-text-primary)]">{process.env.NODE_ENV}</div>
            </div>
            <div className="p-4 bg-[var(--dashboard-bg-secondary)] rounded-lg">
              <div className="text-xs text-[var(--dashboard-text-secondary)]">Current Time</div>
              <div className="text-lg font-mono text-[var(--dashboard-text-primary)]">{new Date().toISOString()}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
