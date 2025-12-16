'use client'

import { useUser } from '@/hooks/useUser'
import { useUserRoles } from '@/hooks/useUserRoles'
import { useMyClinic } from '@/hooks/useMyClinic'

export default function DashboardRouter() {
  const { user, loading: userLoading } = useUser()
  const { data: roles, isLoading: rolesLoading } = useUserRoles(user?.id)
  const { data: clinic, isLoading: clinicLoading } = useMyClinic(user?.id)

  if (userLoading || rolesLoading || clinicLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#22d3ee] mx-auto mb-4"></div>
          <p className="text-foreground/60">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-foreground/60">Please log in to access your dashboard.</p>
        </div>
      </div>
    )
  }

  // Route to appropriate dashboard based on role
  if (roles?.isFounder) {
    return <div>Founder Dashboard (coming soon)</div>
  }

  if (clinic) {
    return <div>Praxis Clinic Dashboard – {clinic.clinic?.name}</div>
  }

  if (roles?.isPractitioner) {
    return <div>Solo Practitioner Dashboard</div>
  }

  return <div>Personal Constitution Dashboard</div>
}
