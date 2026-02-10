'use client'

import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  FileText, 
  Edit, 
  Trash2, 
  Send, 
  Plus,
  Calendar,
  Clock,
  MapPin,
  Shield,
  Users,
  MessageSquare,
  ChevronDown
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useQueryClient } from '@tanstack/react-query'
import { 
  usePractitionerSubject,
  useCreateChart,
  useCreateAnnotation,
  useCreateReport,
  useSendReport
} from '@/hooks/usePractitioner'
import type { 
  ConstitutionalChart, 
  Annotation, 
  Report,
  ChartStatus,
  AnnotationVisibility 
} from '@/lib/types/practitioner'

type TabType = 'overview' | 'charts' | 'reports' | 'notes'

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const subjectId = resolvedParams.id
  const { data: client, isLoading, error } = usePractitionerSubject(subjectId)
  const createChart = useCreateChart(subjectId)
  const createAnnotation = useCreateAnnotation(subjectId)
  const createReport = useCreateReport(subjectId)
  const sendReport = useSendReport(subjectId)
  const queryClient = useQueryClient()
  const router = useRouter()

  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [showNewAnnotation, setShowNewAnnotation] = useState(false)
  const [showNewReport, setShowNewReport] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isSavingEdit, setIsSavingEdit] = useState(false)
  const [isArchiving, setIsArchiving] = useState(false)
  const [sendingReportId, setSendingReportId] = useState<string | null>(null)
  const [expandedChartId, setExpandedChartId] = useState<string | null>(null)
  const [annotationForm, setAnnotationForm] = useState({
    content: '',
    visibility: 'practitioner_only' as AnnotationVisibility
  })
  const [reportForm, setReportForm] = useState({
    chart_id: '',
    template_version: 'v1',
    includes_annotations: false
  })
  const [editForm, setEditForm] = useState({
    full_name: '',
    birth_date: '',
    birth_time: '',
    birth_place: ''
  })

  const tabs: { id: TabType; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'charts', label: 'Charts', count: client?.charts?.length || 0 },
    { id: 'reports', label: 'Reports', count: client?.reports?.length || 0 },
    { id: 'notes', label: 'Notes', count: client?.annotations?.length || 0 }
  ]

  const getConsentBadge = (consent: string) => {
    switch (consent) {
      case 'granted':
        return <Badge className="bg-green-100 text-green-700">Granted</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-700">Pending</Badge>
      case 'revoked':
        return <Badge className="bg-red-100 text-red-700">Revoked</Badge>
      default:
        return <Badge variant="outline">Not Required</Badge>
    }
  }

  const getChartStatusBadge = (status: ChartStatus) => {
    switch (status) {
      case 'complete':
        return <Badge className="bg-green-100 text-green-700">Complete</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-700">Pending</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-700">Draft</Badge>
    }
  }

  const handleCreateAnnotation = async () => {
    if (!annotationForm.content || !client) return

    try {
      await createAnnotation.mutateAsync({
        body: annotationForm.content,
        visibility: annotationForm.visibility
      })
      setShowNewAnnotation(false)
      setAnnotationForm({ content: '', visibility: 'practitioner_only' as AnnotationVisibility })
    } catch (err) {
      console.error('Failed to create annotation:', err)
    }
  }

  const handleCreateChart = async () => {
    if (!client) return

    try {
      // Get latest chart data or use existing birth data
      const chartData = {
        genotype_id: 'yang-wood-explorer', // This would come from calculation
        chart_data: {
          ecm: 'YangWood',
          subtype: 'Explorer',
          day_master: 'Wood',
          bazi: {
            year: { stem: 'Yang Wood', branch: 'Tiger' },
            month: { stem: 'Yang Fire', branch: 'Horse' },
            day: { stem: 'Yin Water', branch: 'Rabbit' },
            hour: { stem: 'Yang Metal', branch: 'Monkey' }
          }
        }
      }

      await createChart.mutateAsync(chartData)
    } catch (err) {
      console.error('Failed to create chart:', err)
    }
  }

  useEffect(() => {
    if (!client) return
    setEditForm({
      full_name: client.full_name || '',
      birth_date: client.birth_date || '',
      birth_time: client.birth_time || '',
      birth_place: client.birth_place || ''
    })

    const latestChart = client.charts?.[0]
    if (latestChart?.id) {
      setReportForm(prev => ({ ...prev, chart_id: latestChart.id }))
    }
  }, [client])

  const handleSaveEdit = async () => {
    setIsSavingEdit(true)
    try {
      const res = await fetch(`/api/practitioner/subjects/${subjectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: editForm.full_name,
          birth_date: editForm.birth_date,
          birth_time: editForm.birth_time || null,
          birth_place: editForm.birth_place || null
        })
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to update client')
      }

      await queryClient.invalidateQueries({ queryKey: ['practitioner-subject', subjectId] })
      setIsEditing(false)
    } catch (err) {
      console.error('Failed to update client:', err)
    } finally {
      setIsSavingEdit(false)
    }
  }

  const handleArchive = async () => {
    if (!globalThis.confirm('Archive this client? You can restore them later.')) return

    setIsArchiving(true)
    try {
      const res = await fetch(`/api/practitioner/subjects/${subjectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: false })
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to archive client')
      }

      router.push('/practitioner/dashboard')
    } catch (err) {
      console.error('Failed to archive client:', err)
    } finally {
      setIsArchiving(false)
    }
  }

  const handleCreateReport = async () => {
    if (!reportForm.chart_id) return
    try {
      await createReport.mutateAsync({
        chart_id: reportForm.chart_id,
        template_version: reportForm.template_version,
        includes_annotations: reportForm.includes_annotations
      })
      setShowNewReport(false)
      await queryClient.invalidateQueries({ queryKey: ['practitioner-subject', subjectId] })
    } catch (err) {
      console.error('Failed to create report:', err)
    }
  }

  const handleSendReport = async (report: Report) => {
    const recipientInput = globalThis.prompt('Enter recipient email(s), separated by commas:')
    if (!recipientInput) return

    const recipients = recipientInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)

    if (recipients.length === 0) return

    setSendingReportId(report.id)
    try {
      await sendReport.mutateAsync({
        reportId: report.id,
        recipients,
        status: 'sent'
      })
    } catch (err) {
      console.error('Failed to send report:', err)
    } finally {
      setSendingReportId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !client) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load client details</p>
        <Link href="/practitioner/dashboard">
          <Button variant="outline" className="mt-4">Back to Dashboard</Button>
        </Link>
      </div>
    )
  }

  const latestChart = client.charts?.[0]
  const accessGrant = client.access?.[0]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link href="/practitioner/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[var(--dashboard-text-primary)]">{client.full_name}</h1>
            <div className="flex items-center gap-2 mt-1">
              {accessGrant && getConsentBadge(accessGrant.consent)}
              {latestChart && (
                <Badge variant="outline" className="gap-1">
                  {latestChart.ecm} • {latestChart.subtype}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button variant="outline" size="sm" onClick={() => setIsEditing(false)} disabled={isSavingEdit}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSaveEdit} disabled={isSavingEdit}>
                {isSavingEdit ? 'Saving...' : 'Save'}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 hover:text-red-700"
                onClick={handleArchive}
                disabled={isArchiving}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {isArchiving ? 'Archiving...' : 'Archive'}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b">
        <nav className="flex gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 px-1 font-medium text-sm transition-colors relative ${
                activeTab === tab.id
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-[var(--dashboard-text-secondary)] hover:text-[var(--dashboard-text-primary)]'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 text-xs rounded-full bg-[var(--dashboard-bg-secondary)]">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {isEditing && (
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-lg">Edit Client Details</CardTitle>
                <CardDescription>Update core identity and birth data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit_full_name">Full Name</Label>
                    <Input
                      id="edit_full_name"
                      value={editForm.full_name}
                      onChange={(e) => setEditForm(prev => ({ ...prev, full_name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit_birth_date">Date of Birth</Label>
                    <Input
                      id="edit_birth_date"
                      type="date"
                      value={editForm.birth_date}
                      onChange={(e) => setEditForm(prev => ({ ...prev, birth_date: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit_birth_time">Time of Birth</Label>
                    <Input
                      id="edit_birth_time"
                      type="time"
                      value={editForm.birth_time}
                      onChange={(e) => setEditForm(prev => ({ ...prev, birth_time: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit_birth_place">Place of Birth</Label>
                    <Input
                      id="edit_birth_place"
                      value={editForm.birth_place}
                      onChange={(e) => setEditForm(prev => ({ ...prev, birth_place: e.target.value }))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          {/* Birth Data Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Birth Data</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-[var(--dashboard-text-muted)]" />
                <div>
                  <p className="text-sm text-[var(--dashboard-text-secondary)]">Date of Birth</p>
                  <p className="font-medium">
                    {new Date(client.birth_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {client.birth_time && (
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-[var(--dashboard-text-muted)]" />
                  <div>
                    <p className="text-sm text-[var(--dashboard-text-secondary)]">Time of Birth</p>
                    <p className="font-medium">{client.birth_time}</p>
                  </div>
                </div>
              )}
              {client.birth_place && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-[var(--dashboard-text-muted)]" />
                  <div>
                    <p className="text-sm text-[var(--dashboard-text-secondary)]">Place of Birth</p>
                    <p className="font-medium">{client.birth_place}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Access Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Access & Consent</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-[var(--dashboard-text-muted)]" />
                <div>
                  <p className="text-sm text-[var(--dashboard-text-secondary)]">Consent Status</p>
                  <div className="mt-1">{accessGrant && getConsentBadge(accessGrant.consent)}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-[var(--dashboard-text-muted)]" />
                <div>
                  <p className="text-sm text-[var(--dashboard-text-secondary)]">Access Scope</p>
                  <p className="font-medium capitalize">{accessGrant?.scope?.replace('_', ' ') || 'Full'}</p>
                </div>
              </div>
              {accessGrant?.expires_at && (
                <div className="text-sm">
                  <p className="text-[var(--dashboard-text-secondary)]">Expires</p>
                  <p className="font-medium text-orange-600">
                    {new Date(accessGrant.expires_at).toLocaleDateString()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={handleCreateChart}
                disabled={createChart.isPending}
              >
                <FileText className="h-4 w-4 mr-2" />
                {createChart.isPending ? 'Generating...' : 'Generate New Chart'}
              </Button>
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => setShowNewReport(true)}
              >
                <Send className="h-4 w-4 mr-2" />
                Create Report
              </Button>
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => setShowNewAnnotation(true)}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Add Note
              </Button>
            </CardContent>
          </Card>

          {/* Latest Chart */}
          {latestChart && (
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-lg">Latest Constitutional Chart</CardTitle>
                <CardDescription>
                  Generated on {new Date(latestChart.created_at).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-[var(--dashboard-bg)] rounded-lg p-4">
                    <p className="text-sm text-[var(--dashboard-text-secondary)]">ECM Type</p>
                    <p className="text-xl font-bold text-indigo-600">{latestChart.ecm}</p>
                  </div>
                  <div className="bg-[var(--dashboard-bg)] rounded-lg p-4">
                    <p className="text-sm text-[var(--dashboard-text-secondary)]">Subtype</p>
                    <p className="text-xl font-bold">{latestChart.subtype}</p>
                  </div>
                  <div className="bg-[var(--dashboard-bg)] rounded-lg p-4">
                    <p className="text-sm text-[var(--dashboard-text-secondary)]">Day Master</p>
                    <p className="text-xl font-bold">{latestChart.day_master}</p>
                  </div>
                  <div className="bg-[var(--dashboard-bg)] rounded-lg p-4">
                    <p className="text-sm text-[var(--dashboard-text-secondary)]">Status</p>
                    <div className="mt-1">{getChartStatusBadge(latestChart.status)}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'charts' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium">Chart History</h2>
            <Button 
              size="sm" 
              onClick={handleCreateChart}
              disabled={createChart.isPending}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Chart
            </Button>
          </div>

          {client.charts && client.charts.length > 0 ? (
            <div className="space-y-3">
              {client.charts.map((chart: ConstitutionalChart) => (
                <Card key={chart.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-lg bg-indigo-100 flex items-center justify-center">
                          <FileText className="h-6 w-6 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium">{chart.ecm} - {chart.subtype}</p>
                          <p className="text-sm text-[var(--dashboard-text-secondary)]">
                            Day Master: {chart.day_master} • {new Date(chart.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getChartStatusBadge(chart.status)}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedChartId(prev => prev === chart.id ? null : chart.id)}
                        >
                          {expandedChartId === chart.id ? 'Hide' : 'View'}
                        </Button>
                      </div>
                    </div>
                    {expandedChartId === chart.id && (
                      <div className="mt-4 rounded-lg bg-[var(--dashboard-bg-secondary)] p-3 text-xs text-[var(--dashboard-text-secondary)]">
                        <pre className="whitespace-pre-wrap break-words">
                          {JSON.stringify(chart.bazi_json || chart.chart_data || {}, null, 2)}
                        </pre>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-[var(--dashboard-text-muted)] mx-auto mb-4" />
                <p className="text-[var(--dashboard-text-secondary)]">No charts yet</p>
                <Button className="mt-4" onClick={handleCreateChart}>
                  Generate First Chart
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium">Reports</h2>
            <Button size="sm" onClick={() => setShowNewReport(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Report
            </Button>
          </div>

          {client.reports && client.reports.length > 0 ? (
            <div className="space-y-3">
              {client.reports.map((report: Report) => (
                <Card key={report.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{report.title || 'Untitled Report'}</p>
                        <p className="text-sm text-[var(--dashboard-text-secondary)]">
                          {(report.format || 'pdf').toUpperCase()} • {new Date(report.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSendReport(report)}
                          disabled={sendingReportId === report.id}
                        >
                          <Send className="h-4 w-4 mr-2" />
                          {sendingReportId === report.id ? 'Sending...' : 'Send'}
                        </Button>
                        {report.pdf_path ? (
                          <Button variant="ghost" size="sm" asChild>
                            <a href={report.pdf_path} target="_blank" rel="noreferrer">View</a>
                          </Button>
                        ) : (
                          <Button variant="ghost" size="sm" disabled title="No PDF available">View</Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-[var(--dashboard-text-muted)] mx-auto mb-4" />
                <p className="text-[var(--dashboard-text-secondary)]">No reports yet</p>
                <Button className="mt-4" onClick={() => setShowNewReport(true)}>
                  Create First Report
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium">Notes & Annotations</h2>
            <Button size="sm" onClick={() => setShowNewAnnotation(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Note
            </Button>
          </div>

          {/* New Annotation Form */}
          {showNewAnnotation && (
            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="space-y-2">
                  <Label>Note Content</Label>
                  <textarea
                    value={annotationForm.content}
                    onChange={(e) => setAnnotationForm(prev => ({ ...prev, content: e.target.value }))}
                    className="w-full p-3 border rounded-lg resize-none h-24 bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)] placeholder:text-[var(--dashboard-text-muted)]"
                    placeholder="Add your note here..."
                  />
                </div>
                <div className="flex justify-between items-center">
                  <select
                    value={annotationForm.visibility}
                    onChange={(e) => setAnnotationForm(prev => ({ 
                      ...prev, 
                      visibility: e.target.value as AnnotationVisibility 
                    }))}
                    className="px-3 py-2 border rounded-md text-sm bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)]"
                  >
                    <option value="practitioner_only">Private (Only You)</option>
                    <option value="clinic_visible">Clinic Visible</option>
                    <option value="client_visible">Client Visible</option>
                  </select>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setShowNewAnnotation(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      size="sm" 
                      onClick={handleCreateAnnotation}
                      disabled={createAnnotation.isPending || !annotationForm.content}
                    >
                      {createAnnotation.isPending ? 'Saving...' : 'Save Note'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {client.annotations && client.annotations.length > 0 ? (
            <div className="space-y-3">
              {client.annotations.map((note: Annotation) => (
                <Card key={note.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <p className="text-[var(--dashboard-text-primary)]">{note.body || note.content}</p>
                        <div className="flex items-center gap-2 text-sm text-[var(--dashboard-text-secondary)]">
                          <span>{new Date(note.created_at).toLocaleDateString()}</span>
                          <span>•</span>
                          <Badge variant="outline" className="text-xs">
                            {note.visibility?.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" disabled title="Editing annotations is not yet available">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            !showNewAnnotation && (
              <Card>
                <CardContent className="py-12 text-center">
                  <MessageSquare className="h-12 w-12 text-[var(--dashboard-text-muted)] mx-auto mb-4" />
                  <p className="text-[var(--dashboard-text-secondary)]">No notes yet</p>
                  <Button className="mt-4" onClick={() => setShowNewAnnotation(true)}>
                    Add First Note
                  </Button>
                </CardContent>
              </Card>
            )
          )}
        </div>
      )}
    </div>
  )
}
