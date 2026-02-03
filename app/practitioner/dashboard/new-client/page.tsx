'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, UserPlus, AlertCircle, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useCreateSubject, usePractitionerStats } from '@/hooks/usePractitioner'
import type { ConsentStatus } from '@/lib/types/practitioner'

export default function NewClientPage() {
  const router = useRouter()
  const { data: stats } = usePractitionerStats()
  const createSubject = useCreateSubject()
  
  const [formData, setFormData] = useState({
    full_name: '',
    birth_date: '',
    birth_time: '',
    birth_place: '',
    consent: 'pending' as ConsentStatus,
    expires_at: ''
  })
  const [error, setError] = useState<string | null>(null)

  const isAtCap = stats && stats.active_clients >= stats.cap

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!formData.full_name || !formData.birth_date) {
      setError('Name and date of birth are required')
      return
    }

    try {
      const result = await createSubject.mutateAsync({
        full_name: formData.full_name,
        birth_date: formData.birth_date,
        birth_time: formData.birth_time || undefined,
        birth_place: formData.birth_place || undefined,
        consent: formData.consent,
        expires_at: formData.expires_at || undefined
      })

      if (result.subject_id) {
        router.push(`/practitioner/dashboard/client/${result.subject_id}`)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create client')
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/practitioner/dashboard">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[var(--dashboard-text-primary)]">New Client</h1>
          <p className="text-[var(--dashboard-text-secondary)]">Create a new client profile and run their chart</p>
        </div>
      </div>

      {/* Cap Warning */}
      {isAtCap && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
          <div>
            <h3 className="font-medium text-red-800">Client Cap Reached</h3>
            <p className="text-sm text-red-700 mt-1">
              You have reached your maximum of {stats?.cap} active clients. 
              Upgrade your plan or archive existing clients to add more.
            </p>
          </div>
        </div>
      )}

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Client Information</CardTitle>
          <CardDescription>
            Enter the client&apos;s birth data to generate their constitutional chart
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name *</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                placeholder="Enter client's full name"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="birth_date">Date of Birth *</Label>
                <Input
                  id="birth_date"
                  type="date"
                  value={formData.birth_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, birth_date: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="birth_time">Time of Birth</Label>
                <Input
                  id="birth_time"
                  type="time"
                  value={formData.birth_time}
                  onChange={(e) => setFormData(prev => ({ ...prev, birth_time: e.target.value }))}
                  placeholder="Optional but recommended"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="birth_place">Place of Birth</Label>
              <Input
                id="birth_place"
                value={formData.birth_place}
                onChange={(e) => setFormData(prev => ({ ...prev, birth_place: e.target.value }))}
                placeholder="City, Country"
              />
            </div>

            <div className="border-t pt-6">
              <h3 className="font-medium text-[var(--dashboard-text-primary)] mb-4">Consent & Access</h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="consent">Consent Status</Label>
                  <select
                    id="consent"
                    value={formData.consent}
                    onChange={(e) => setFormData(prev => ({ ...prev, consent: e.target.value as ConsentStatus }))}
                    className="w-full px-3 py-2 border rounded-md text-sm bg-[var(--dashboard-input-bg)] border-[var(--dashboard-input-border)] text-[var(--dashboard-text-primary)]"
                  >
                    <option value="not_required">Not Required</option>
                    <option value="pending">Pending</option>
                    <option value="granted">Granted</option>
                  </select>
                  <p className="text-xs text-[var(--dashboard-text-muted)]">
                    Choose &quot;Pending&quot; if you still need to obtain written consent
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expires_at">Access Expiry (Optional)</Label>
                  <Input
                    id="expires_at"
                    type="date"
                    value={formData.expires_at}
                    onChange={(e) => setFormData(prev => ({ ...prev, expires_at: e.target.value }))}
                  />
                  <p className="text-xs text-[var(--dashboard-text-muted)]">
                    Leave empty for indefinite access, or set an expiry date for temporary access
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Link href="/practitioner/dashboard">
                <Button type="button" variant="outline">Cancel</Button>
              </Link>
              <Button 
                type="submit" 
                disabled={createSubject.isPending || isAtCap}
                className="gap-2"
              >
                {createSubject.isPending ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    Create Client
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Success state for created client */}
      {createSubject.isSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
          <div>
            <h3 className="font-medium text-green-800">Client Created Successfully</h3>
            <p className="text-sm text-green-700 mt-1">
              Redirecting to client profile...
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
