'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, X, Plus, Users, BarChart3, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { usePractitionerSubjects } from '@/hooks/usePractitioner'
import type { SubjectWithDetails } from '@/lib/types/practitioner'

const ECM_COLORS: Record<string, string> = {
  'YangWood': 'bg-green-500',
  'YinWood': 'bg-green-400',
  'YangFire': 'bg-red-500',
  'YinFire': 'bg-red-400',
  'YangEarth': 'bg-amber-500',
  'YinEarth': 'bg-amber-400',
  'YangMetal': 'bg-slate-500',
  'YinMetal': 'bg-slate-400',
  'YangWater': 'bg-blue-500',
  'YinWater': 'bg-blue-400'
}

function ComparePageContent() {
  const searchParams = useSearchParams()
  const { data: allSubjects } = usePractitionerSubjects()
  
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [showSelector, setShowSelector] = useState(false)

  // Initialize from URL params
  useEffect(() => {
    const ids = searchParams.get('ids')
    if (ids) {
      setSelectedIds(ids.split(',').filter(Boolean).slice(0, 8))
    }
  }, [searchParams])

  const selectedSubjects = allSubjects?.filter(s => selectedIds.includes(s.id)) || []
  const availableSubjects = allSubjects?.filter(s => !selectedIds.includes(s.id) && (s.charts?.length ?? 0) > 0) || []

  const addSubject = (id: string) => {
    if (selectedIds.length < 8) {
      setSelectedIds(prev => [...prev, id])
    }
    setShowSelector(false)
  }

  const removeSubject = (id: string) => {
    setSelectedIds(prev => prev.filter(i => i !== id))
  }

  // Aggregate ECM data for visualization
  const ecmCounts = selectedSubjects.reduce((acc, subject) => {
    const ecm = subject.charts?.[0]?.ecm
    if (ecm) {
      acc[ecm] = (acc[ecm] || 0) + 1
    }
    return acc
  }, {} as Record<string, number>)

  const subtypeCounts = selectedSubjects.reduce((acc, subject) => {
    const subtype = subject.charts?.[0]?.subtype
    if (subtype) {
      acc[subtype] = (acc[subtype] || 0) + 1
    }
    return acc
  }, {} as Record<string, number>)

  const dayMasterCounts = selectedSubjects.reduce((acc, subject) => {
    const dayMaster = subject.charts?.[0]?.day_master
    if (dayMaster) {
      acc[dayMaster] = (acc[dayMaster] || 0) + 1
    }
    return acc
  }, {} as Record<string, number>)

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
            <h1 className="text-2xl font-bold text-[var(--dashboard-text-primary)]">Compare Charts</h1>
            <p className="text-[var(--dashboard-text-secondary)]">Compare up to 8 client charts side by side</p>
          </div>
        </div>
        <div className="text-sm text-[var(--dashboard-text-secondary)]">
          {selectedIds.length} / 8 selected
        </div>
      </div>

      {/* Selected Clients Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {selectedSubjects.map((subject) => {
          const chart = subject.charts?.[0]
          return (
            <Card key={subject.id} className="relative">
              <button
                onClick={() => removeSubject(subject.id)}
                className="absolute top-2 right-2 p-1 rounded-full hover:bg-[var(--dashboard-card)] text-[var(--dashboard-text-muted)] hover:text-[var(--dashboard-text-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
              <CardContent className="p-4 pt-8">
                <div className="text-center">
                  <div className={`h-12 w-12 rounded-full mx-auto mb-3 ${ECM_COLORS[chart?.ecm || ''] || 'bg-gray-300'}`} />
                  <h3 className="font-medium text-sm truncate">{subject.full_name}</h3>
                  {chart && (
                    <>
                      <p className="text-lg font-bold text-indigo-600">{chart.ecm}</p>
                      <p className="text-sm text-[var(--dashboard-text-secondary)]">{chart.subtype}</p>
                      <Badge variant="outline" className="mt-2 text-xs">
                        {chart.day_master}
                      </Badge>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}

        {/* Add More Button */}
        {selectedIds.length < 8 && (
          <Card 
            className="border-dashed cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
            onClick={() => setShowSelector(true)}
          >
            <CardContent className="p-4 h-full flex flex-col items-center justify-center min-h-[180px]">
              <Plus className="h-8 w-8 text-[var(--dashboard-text-muted)] mb-2" />
              <p className="text-sm text-[var(--dashboard-text-secondary)]">Add Client</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Subject Selector Modal */}
      {showSelector && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md max-h-[80vh] overflow-hidden">
            <CardHeader className="border-b">
              <div className="flex items-center justify-between">
                <CardTitle>Select Client</CardTitle>
                <button onClick={() => setShowSelector(false)}>
                  <X className="h-5 w-5 text-[var(--dashboard-text-muted)]" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-y-auto max-h-[60vh]">
              {availableSubjects.length > 0 ? (
                <div className="divide-y">
                  {availableSubjects.map((subject) => {
                    const chart = subject.charts?.[0]
                    return (
                      <button
                        key={subject.id}
                        onClick={() => addSubject(subject.id)}
                        className="w-full p-4 text-left hover:bg-[var(--dashboard-bg)] flex items-center gap-3"
                      >
                        <div className={`h-10 w-10 rounded-full flex-shrink-0 ${ECM_COLORS[chart?.ecm || ''] || 'bg-gray-300'}`} />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{subject.full_name}</p>
                          {chart && (
                            <p className="text-sm text-[var(--dashboard-text-secondary)]">
                              {chart.ecm} • {chart.subtype}
                            </p>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-[var(--dashboard-text-secondary)]">
                  No more clients with charts available
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Analysis Section */}
      {selectedSubjects.length >= 2 && (
        <div className="space-y-6">
          <h2 className="text-lg font-medium text-[var(--dashboard-text-primary)] flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Group Analysis
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* ECM Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">ECM Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(ecmCounts).map(([ecm, count]) => (
                    <div key={ecm} className="flex items-center gap-3">
                      <div className={`h-4 w-4 rounded-full ${ECM_COLORS[ecm] || 'bg-gray-300'}`} />
                      <span className="flex-1 text-sm">{ecm}</span>
                      <span className="font-medium">{count}</span>
                      <div className="w-20 bg-[var(--dashboard-bg-secondary)] rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${ECM_COLORS[ecm] || 'bg-[var(--dashboard-text-muted)]'}`}
                          style={{ width: `${(count / selectedSubjects.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Subtype Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Subtype Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(subtypeCounts).map(([subtype, count]) => (
                    <div key={subtype} className="flex items-center gap-3">
                      <span className="flex-1 text-sm">{subtype}</span>
                      <span className="font-medium">{count}</span>
                      <div className="w-20 bg-[var(--dashboard-bg-secondary)] rounded-full h-2">
                        <div 
                          className="h-2 rounded-full bg-indigo-500"
                          style={{ width: `${(count / selectedSubjects.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Day Master Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Day Master Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(dayMasterCounts).map(([dayMaster, count]) => (
                    <div key={dayMaster} className="flex items-center gap-3">
                      <span className="flex-1 text-sm">{dayMaster}</span>
                      <span className="font-medium">{count}</span>
                      <div className="w-20 bg-[var(--dashboard-bg-secondary)] rounded-full h-2">
                        <div 
                          className="h-2 rounded-full bg-purple-500"
                          style={{ width: `${(count / selectedSubjects.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Comparison Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Detailed Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium">Client</th>
                      <th className="text-left py-3 px-4 font-medium">ECM</th>
                      <th className="text-left py-3 px-4 font-medium">Subtype</th>
                      <th className="text-left py-3 px-4 font-medium">Day Master</th>
                      <th className="text-left py-3 px-4 font-medium">Birth Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedSubjects.map((subject) => {
                      const chart = subject.charts?.[0]
                      return (
                        <tr key={subject.id} className="border-b hover:bg-[var(--dashboard-table-row-hover)]">
                          <td className="py-3 px-4">
                            <Link 
                              href={`/practitioner/dashboard/client/${subject.id}`}
                              className="text-indigo-600 hover:underline"
                            >
                              {subject.full_name}
                            </Link>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className={`h-3 w-3 rounded-full ${ECM_COLORS[chart?.ecm || ''] || 'bg-gray-300'}`} />
                              {chart?.ecm || '-'}
                            </div>
                          </td>
                          <td className="py-3 px-4">{chart?.subtype || '-'}</td>
                          <td className="py-3 px-4">{chart?.day_master || '-'}</td>
                          <td className="py-3 px-4">
                            {new Date(subject.birth_date).toLocaleDateString()}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Empty State */}
      {selectedSubjects.length === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <Users className="h-16 w-16 text-[var(--dashboard-text-muted)] mx-auto mb-4" />
            <h3 className="text-lg font-medium text-[var(--dashboard-text-primary)] mb-2">No Clients Selected</h3>
            <p className="text-[var(--dashboard-text-secondary)] mb-6">
              Select clients from your dashboard or add them here to compare their charts
            </p>
            <Button onClick={() => setShowSelector(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add First Client
            </Button>
          </CardContent>
        </Card>
      )}

      {selectedSubjects.length === 1 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-[var(--dashboard-text-secondary)] mb-4">
              Add at least one more client to see comparison analysis
            </p>
            <Button variant="outline" onClick={() => setShowSelector(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Another Client
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function ComparePageLoading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
    </div>
  )
}

export default function ComparePage() {
  return (
    <Suspense fallback={<ComparePageLoading />}>
      <ComparePageContent />
    </Suspense>
  )
}
