// Types for Practitioner Dashboard
export type SubjectRelationshipType = 'parent' | 'practitioner' | 'clinic_admin' | 'assistant' | 'caregiver' | 'other'
export type SubjectAccessScope = 'dependent_dashboard' | 'practitioner_dashboard' | 'read_only'
export type ConsentStatus = 'not_required' | 'pending' | 'granted' | 'revoked'
export type ChartStatus = 'draft' | 'pending' | 'complete' | 'success' | 'failed'
export type AnnotationVisibility = 'private' | 'shareable' | 'practitioner_only' | 'clinic_visible' | 'client_visible'
export type EmailSendStatus = 'sent' | 'delivered' | 'bounced' | 'failed'

export interface Subject {
  id: string
  owner_profile_id: string | null
  clinic_id: string | null
  created_by: string
  full_name: string
  birth_date: string
  birth_time: string | null
  birth_place: string | null
  created_at: string
  is_active: boolean
  latest_chart_id: string | null
  latest_chart_at: string | null
  latest_ecm_type: string | null
  latest_subtype: string | null
  latest_ruleset_version: string | null
}

export interface SubjectAccess {
  id: string
  subject_id: string
  manager_profile_id: string
  relationship_type: SubjectRelationshipType
  access_scope: SubjectAccessScope
  scope?: SubjectAccessScope // alias
  consent: ConsentStatus
  is_active: boolean
  granted_at: string | null
  expires_at: string | null
  revoked_at: string | null
  created_at: string
  manager?: {
    id: string
    full_name: string | null
    email: string | null
  }
}

export interface ConstitutionalChart {
  id: string
  subject_id: string
  created_by: string
  clinic_id: string | null
  genotype_id: string
  chart_data: Record<string, unknown>
  ruleset_version: string | null
  status: ChartStatus
  source_chart_id: string | null
  created_at: string
  // Extended fields for UI convenience
  ecm?: string
  subtype?: string
  day_master?: string
  bazi_json?: Record<string, unknown>
  creator?: {
    id: string
    full_name: string | null
  }
}

export interface Annotation {
  id: string
  subject_id?: string
  chart_id: string | null
  created_by: string
  created_at: string
  visibility: AnnotationVisibility
  include_in_report: boolean
  body: string
  content?: string // alias for body
  replaces_annotation_id: string | null
  creator?: {
    id: string
    full_name: string | null
  }
  chart?: {
    id: string
    created_at: string
    ruleset_version: string | null
  }
}

export interface Report {
  id: string
  subject_id?: string
  chart_id: string
  generated_by: string
  created_at: string
  template_version: string
  pdf_path: string | null
  includes_annotations: boolean
  // Extended fields for UI convenience
  title?: string
  format?: string
  content_snapshot?: Record<string, unknown>
  generator?: {
    id: string
    full_name: string | null
  }
  chart?: {
    id: string
    genotype_id: string
    ruleset_version: string | null
    created_at: string
  }
  send_log?: ReportSendLog[]
  send_logs?: ReportSendLog[] // alias
}

export interface ReportSendLog {
  id: string
  report_id: string
  sent_by: string
  created_at: string
  sent_at: string
  recipients: string[]
  recipient_email?: string
  status: EmailSendStatus
  error: string | null
  error_message?: string | null // alias
  delivered_at?: string | null
  sender?: {
    id: string
    full_name: string | null
  }
}

export interface SubjectWithDetails extends Subject {
  constitutional_charts?: ConstitutionalChart[]
  charts?: ConstitutionalChart[] // alias
  subject_access?: SubjectAccess[]
  access?: SubjectAccess[] // alias
  annotations?: Annotation[]
  reports?: Report[]
  owner?: {
    id: string
    full_name: string | null
    email: string | null
  }
}

export interface PractitionerStats {
  cap: number
  active_clients: number
  total_subjects: number
  total_charts: number
  total_reports: number
  pending_consent: number
  charts_this_week: number
  reports_this_week: number
}

// Form types
export interface CreateSubjectForm {
  full_name: string
  birth_date: string
  birth_time?: string
  birth_place?: string
  clinic_id?: string
  consent?: ConsentStatus
  expires_at?: string
}

export interface CreateAnnotationForm {
  body: string
  chart_id?: string
  visibility?: AnnotationVisibility
  include_in_report?: boolean
  replaces_annotation_id?: string
}

export interface CreateChartForm {
  genotype_id: string
  chart_data: any
  ruleset_version?: string
  source_chart_id?: string
}

export interface CreateReportForm {
  chart_id: string
  template_version?: string
  pdf_path?: string
  includes_annotations?: boolean
}

export interface GrantAccessForm {
  manager_id: string
  relationship_type: SubjectRelationshipType
  access_scope: SubjectAccessScope
  consent?: ConsentStatus
  expires_at?: string
}
