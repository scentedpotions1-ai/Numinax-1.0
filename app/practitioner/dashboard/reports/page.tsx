'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  FileText, 
  Send, 
  Download, 
  Search, 
  Filter,
  Check,
  Clock,
  AlertCircle,
  Mail
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { usePractitionerSubjects } from '@/hooks/usePractitioner'
import type { Report, ReportSendLog } from '@/lib/types/practitioner'

export default function ReportsPage() {
  const { data: subjects } = usePractitionerSubjects()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterFormat, setFilterFormat] = useState<'all' | 'pdf' | 'json'>('all')
  const [sendingReportId, setSendingReportId] = useState<string | null>(null)
  const [sendMessage, setSendMessage] = useState<string | null>(null)

  // Flatten all reports from all subjects
  const allReports = subjects?.flatMap(subject => 
    (subject.reports || []).map(report => ({
      ...report,
      subject_name: subject.full_name,
      subject_id: subject.id
    }))
  ) || []

  // Filter reports
  const filteredReports = allReports.filter(report => {
    const title = report.title || 'Untitled Report'
    const matchesSearch = 
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.subject_name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFormat = filterFormat === 'all' || report.format === filterFormat
    return matchesSearch && matchesFormat
  })

  // Sort by created date descending
  const sortedReports = [...filteredReports].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'delivered':
        return <Check className="h-4 w-4 text-green-500" />
      case 'bounced':
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-[var(--dashboard-text-muted)]" />
    }
  }

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'delivered':
        return <Badge className="bg-green-100 text-green-700">Delivered</Badge>
      case 'bounced':
        return <Badge className="bg-red-100 text-red-700">Bounced</Badge>
      case 'failed':
        return <Badge className="bg-red-100 text-red-700">Failed</Badge>
      case 'sent':
        return <Badge className="bg-blue-100 text-blue-700">Sent</Badge>
      default:
        return <Badge variant="outline">Not Sent</Badge>
    }
  }

  // Calculate stats
  const totalReports = allReports.length
  const pdfReports = allReports.filter(r => r.format === 'pdf').length
  const sentReports = allReports.filter(r => r.send_logs && r.send_logs.length > 0).length

  const getDownloadHref = (report: Report) => {
    if (!report.pdf_path) return null
    return report.pdf_path
  }

  const handleSendReport = async (report: Report & { subject_id: string; subject_name: string }) => {
    const recipientInput = globalThis.prompt('Enter recipient email(s), separated by commas:')
    if (!recipientInput) return

    const recipients = recipientInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)

    if (recipients.length === 0) return

    setSendingReportId(report.id)
    setSendMessage(null)

    try {
      const res = await fetch(`/api/practitioner/subjects/${report.subject_id}/reports/${report.id}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipients, status: 'sent' })
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to log report send')
      }

      setSendMessage(`Send logged for ${report.subject_name}`)
    } catch (err: any) {
      console.error('Failed to send report:', err)
      setSendMessage(err.message || 'Failed to log report send')
    } finally {
      setSendingReportId(null)
    }
  }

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
            <h1 className="text-2xl font-bold text-[var(--dashboard-text-primary)]">Reports Center</h1>
            <p className="text-[var(--dashboard-text-secondary)]">Manage and track all client reports</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                <FileText className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalReports}</p>
                <p className="text-sm text-[var(--dashboard-text-secondary)]">Total Reports</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Download className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pdfReports}</p>
                <p className="text-sm text-[var(--dashboard-text-secondary)]">PDF Reports</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Mail className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{sentReports}</p>
                <p className="text-sm text-[var(--dashboard-text-secondary)]">Reports Sent</p>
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
            placeholder="Search reports or clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={filterFormat === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterFormat('all')}
          >
            All
          </Button>
          <Button
            variant={filterFormat === 'pdf' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterFormat('pdf')}
          >
            PDF
          </Button>
          <Button
            variant={filterFormat === 'json' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterFormat('json')}
          >
            JSON
          </Button>
        </div>
      </div>

      {/* Reports List */}
      {sendMessage && (
        <div className="rounded-lg border border-[var(--dashboard-card-border)] bg-[var(--dashboard-card)] px-4 py-3 text-sm text-[var(--dashboard-text-secondary)]">
          {sendMessage}
        </div>
      )}
      {sortedReports.length > 0 ? (
        <div className="space-y-3">
          {sortedReports.map((report) => {
            const latestSend = report.send_logs?.[0]
            const downloadHref = getDownloadHref(report)
            return (
              <Card key={report.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-lg bg-[var(--dashboard-bg-secondary)] flex items-center justify-center flex-shrink-0">
                        <FileText className="h-6 w-6 text-[var(--dashboard-text-secondary)]" />
                      </div>
                      <div>
                        <h3 className="font-medium text-[var(--dashboard-text-primary)]">{report.title}</h3>
                        <p className="text-sm text-[var(--dashboard-text-secondary)] mt-0.5">
                          <Link 
                            href={`/practitioner/dashboard/client/${report.subject_id}`}
                            className="text-indigo-600 hover:underline"
                          >
                            {report.subject_name}
                          </Link>
                          {' • '}
                          {new Date(report.created_at).toLocaleDateString()}
                        </p>
                        {latestSend && (
                          <div className="flex items-center gap-2 mt-2">
                            {getStatusIcon(latestSend.status)}
                            <span className="text-sm text-[var(--dashboard-text-secondary)]">
                              Sent to {latestSend.recipients?.join(', ') || 'recipients'}
                            </span>
                            {getStatusBadge(latestSend.status)}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="uppercase text-xs">
                        {report.format}
                      </Badge>
                      {downloadHref ? (
                        <Button variant="outline" size="sm" asChild>
                          <a href={downloadHref} target="_blank" rel="noreferrer">
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </a>
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" disabled title="No PDF available">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      )}
                      <Button
                        size="sm"
                        onClick={() => handleSendReport(report)}
                        disabled={sendingReportId === report.id}
                      >
                        <Send className="h-4 w-4 mr-2" />
                        {sendingReportId === report.id ? 'Sending...' : 'Send'}
                      </Button>
                    </div>
                  </div>

                  {/* Send History */}
                  {report.send_logs && report.send_logs.length > 1 && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-xs font-medium text-[var(--dashboard-text-muted)] mb-2">Send History</p>
                      <div className="space-y-2">
                        {report.send_logs.slice(0, 3).map((log: ReportSendLog) => (
                          <div key={log.id} className="flex items-center gap-2 text-sm">
                            {getStatusIcon(log.status)}
                            <span className="text-[var(--dashboard-text-secondary)]">{log.recipient_email}</span>
                            <span className="text-[var(--dashboard-text-muted)]">•</span>
                            <span className="text-[var(--dashboard-text-muted)]">
                              {new Date(log.sent_at).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <FileText className="h-16 w-16 text-[var(--dashboard-text-muted)] mx-auto mb-4" />
            <h3 className="text-lg font-medium text-[var(--dashboard-text-primary)] mb-2">No Reports Found</h3>
            <p className="text-[var(--dashboard-text-secondary)] mb-6">
              {searchQuery || filterFormat !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Create your first report from a client profile'}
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
