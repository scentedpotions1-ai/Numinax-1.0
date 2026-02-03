// Admin Dashboard Types
// Based on Super Admin Dashboard spec

export interface AdminStats {
  total_users: number
  active_users: number
  total_practitioners: number
  active_practitioners: number
  total_subjects: number
  total_charts: number
  charts_today: number
  charts_this_week: number
  total_reports: number
  reports_sent: number
  reports_failed: number
  pending_consents: number
  expiring_access_count: number
}

export interface AdminUser {
  id: string
  user_id: string
  email: string
  full_name: string
  subscription_tier: string
  is_locked: boolean
  is_founder: boolean
  calculations_used: number
  created_at: string
  last_login: string | null
  roles: string[]
}

export interface AdminPractitioner {
  id: string
  user_id: string
  email: string
  full_name: string
  clinic_id: string | null
  clinic_name: string | null
  active_clients: number
  cap: number
  total_charts: number
  last_chart_at: string | null
  created_at: string
  status: 'active' | 'suspended' | 'pending'
}

export interface AdminSubject {
  id: string
  full_name: string
  birth_date: string
  birth_time: string | null
  birth_place: string | null
  created_at: string
  created_by: string
  practitioner_name: string
  practitioner_email: string
  clinic_name: string | null
  access_count: number
  chart_count: number
  latest_chart_ecm: string | null
  latest_chart_subtype: string | null
  consent_status: string
}

export interface AdminChart {
  id: string
  subject_id: string
  subject_name: string
  subject_dob: string
  practitioner_id: string
  practitioner_name: string
  practitioner_email: string
  clinic_id: string | null
  clinic_name: string | null
  ecm: string
  subtype: string
  day_master: string
  bazi_json: Record<string, unknown>
  status: 'draft' | 'pending' | 'complete'
  ruleset_version: string | null
  created_at: string
  has_annotations: boolean
  has_reports: boolean
  report_sent: boolean
}

export interface AdminReport {
  id: string
  chart_id: string
  subject_name: string
  practitioner_name: string
  title: string
  format: string
  created_at: string
  send_logs: AdminReportSendLog[]
}

export interface AdminReportSendLog {
  id: string
  report_id: string
  recipient_email: string
  status: 'sent' | 'delivered' | 'bounced' | 'failed'
  sent_at: string
  delivered_at: string | null
  error_message: string | null
}

export interface AdminAuditEntry {
  id: string
  actor_id: string
  actor_email: string
  actor_name: string
  action: string
  target_type: string
  target_id: string
  target_description: string
  metadata: Record<string, unknown>
  ip_address: string | null
  created_at: string
}

export interface AdminClinic {
  id: string
  name: string
  owner_id: string
  owner_name: string
  member_count: number
  active_subjects: number
  total_charts: number
  created_at: string
  status: 'active' | 'suspended'
}

// Filter types
export interface AdminChartsFilter {
  search?: string
  practitioner_id?: string
  clinic_id?: string
  ecm?: string
  subtype?: string
  status?: string
  date_from?: string
  date_to?: string
  has_annotations?: boolean
  report_sent?: boolean
}

export interface AdminSubjectsFilter {
  search?: string
  practitioner_id?: string
  clinic_id?: string
  consent_status?: string
  has_charts?: boolean
  date_from?: string
  date_to?: string
}

export interface AdminPractitionersFilter {
  search?: string
  clinic_id?: string
  status?: string
  at_cap?: boolean
}

export interface AdminAuditFilter {
  actor_id?: string
  action?: string
  target_type?: string
  date_from?: string
  date_to?: string
}
