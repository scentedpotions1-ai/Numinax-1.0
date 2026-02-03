'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Mail, FileText, Calendar, AlertCircle, CheckCircle, XCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface ReportData {
  id: string
  subject_id: string
  chart_id: string
  generated_by: string
  created_at: string
  template_version: string
  subject?: { full_name: string }
  generator?: { email: string }
  send_logs?: Array<{ status: string; recipients: string[]; created_at: string }>
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState<ReportData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => { loadReports() }, [])

  const loadReports = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('reports')
        .select('id, subject_id, chart_id, generated_by, created_at, template_version')
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) throw error

      const reportsWithData = await Promise.all(
        (data || []).map(async (report) => {
          const [{ data: subject }, { data: generator }, { data: send_logs }] = await Promise.all([
            supabase.from('subjects').select('full_name').eq('id', report.subject_id).single(),
            supabase.from('profiles').select('email').eq('id', report.generated_by).single(),
            supabase.from('report_send_log').select('status, recipients, created_at').eq('report_id', report.id)
          ])
          return { ...report, subject: subject ?? undefined, generator: generator ?? undefined, send_logs: send_logs ?? undefined }
        })
      )
      setReports(reportsWithData)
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
        <h1 className="text-3xl font-bold text-[var(--dashboard-text-primary)]">Reports & Email Log</h1>
        <p className="text-[var(--dashboard-text-secondary)] mt-2">View generated reports and email delivery status</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)]">{reports.length}</div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">Total Reports</p>
              </div>
              <FileText className="h-8 w-8 text-cyan-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)]">
                  {reports.filter(r => r.send_logs && r.send_logs.length > 0).length}
                </div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">Reports Sent</p>
              </div>
              <Mail className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-[var(--dashboard-text-primary)]">
                  {reports.reduce((sum, r) => sum + (r.send_logs?.filter(l => l.status === 'failed').length || 0), 0)}
                </div>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">Failed Sends</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-[var(--dashboard-card)] border-[var(--dashboard-card-border)]">
        <CardHeader>
          <CardTitle className="text-[var(--dashboard-text-primary)]">Recent Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report.id} className="p-4 bg-[var(--dashboard-bg-secondary)] rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-cyan-500/20 flex items-center justify-center">
                      <FileText className="h-6 w-6 text-cyan-400" />
                    </div>
                    <div>
                      <div className="font-medium text-[var(--dashboard-text-primary)]">{report.subject?.full_name || 'Unknown'}</div>
                      <div className="text-sm text-[var(--dashboard-text-secondary)]">By: {report.generator?.email}</div>
                      <div className="text-xs text-[var(--dashboard-text-muted)] flex items-center gap-1 mt-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(report.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <Badge className="bg-[var(--dashboard-bg-secondary)] text-[var(--dashboard-text-secondary)]">{report.template_version}</Badge>
                </div>
                {report.send_logs && report.send_logs.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[var(--dashboard-input-border)]">
                    <p className="text-xs text-[var(--dashboard-text-muted)] mb-2">Email Log:</p>
                    {report.send_logs.map((log, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        {log.status === 'sent' ? (
                          <CheckCircle className="h-4 w-4 text-green-400" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-400" />
                        )}
                        <span className="text-[var(--dashboard-text-secondary)]">{log.recipients?.join(', ')}</span>
                        <span className="text-[var(--dashboard-text-muted)] text-xs">
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {reports.length === 0 && (
              <p className="text-center py-8 text-[var(--dashboard-text-muted)]">No reports yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
