'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ClipboardList, Calendar, User, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'

interface AuditEntry {
  id: string
  action: string
  actor_id: string
  target_type: string
  target_id: string
  metadata: any
  created_at: string
  actor?: { email: string; full_name: string | null }
}

export default function AdminAuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [filteredEntries, setFilteredEntries] = useState<AuditEntry[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => { loadAuditLog() }, [])
  useEffect(() => { filterEntries() }, [searchTerm, entries])

  const loadAuditLog = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('audit_log')
        .select('id, action, actor_id, target_type, target_id, metadata, created_at')
        .order('created_at', { ascending: false })
        .limit(100)

      if (error) throw error

      const entriesWithActors = await Promise.all(
        (data || []).map(async (entry) => {
          const { data: actor } = await supabase
            .from('profiles')
            .select('email, full_name')
            .eq('id', entry.actor_id)
            .single()
          return { ...entry, actor: actor ?? undefined }
        })
      )
      setEntries(entriesWithActors)
    } catch (err) { console.error('Error:', err) }
    finally { setIsLoading(false) }
  }

  const filterEntries = () => {
    if (!searchTerm) { setFilteredEntries(entries); return }
    setFilteredEntries(entries.filter(e => 
      e.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.target_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.actor?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    ))
  }

  const getActionColor = (action: string) => {
    if (action.includes('created')) return 'bg-green-500/20 text-green-300'
    if (action.includes('deleted') || action.includes('revoked')) return 'bg-red-500/20 text-red-300'
    if (action.includes('updated') || action.includes('changed')) return 'bg-amber-500/20 text-amber-300'
    return 'bg-[var(--dashboard-bg-secondary)] text-[var(--dashboard-text-secondary)]'
  }

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
    </div>
  )

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--dashboard-card-border)] pb-6">
        <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)]">Audit Log</h1>
        <p className="text-[var(--dashboard-text-secondary)] mt-2">Track all system activities and changes</p>
      </div>

      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[var(--dashboard-text-secondary)]" />
            <Input
              placeholder="Filter by action, target type, or actor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)] placeholder:text-[var(--dashboard-text-secondary)]"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)] flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-cyan-400" />
            Recent Activity ({filteredEntries.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredEntries.map((entry) => (
              <div key={entry.id} className="p-4 bg-[var(--dashboard-bg-secondary)] rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <Badge className={getActionColor(entry.action)}>{entry.action}</Badge>
                    <Badge variant="outline" className="border-[var(--dashboard-input-border)] text-[var(--dashboard-text-secondary)]">
                      {entry.target_type}
                    </Badge>
                  </div>
                  <div className="text-xs text-[var(--dashboard-text-muted)] flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(entry.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-[var(--dashboard-text-secondary)]">
                  <User className="h-3 w-3" />
                  {entry.actor?.full_name || entry.actor?.email || 'Unknown'}
                </div>
                {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                  <div className="mt-2 p-2 bg-[var(--dashboard-card)] rounded text-xs text-[var(--dashboard-text-secondary)] font-mono">
                    {JSON.stringify(entry.metadata, null, 2)}
                  </div>
                )}
              </div>
            ))}
            {filteredEntries.length === 0 && (
              <p className="text-center py-8 text-[var(--dashboard-text-muted)]">No audit entries found</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
