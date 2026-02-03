// Practitioner API Routes - Get Single Subject
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { id } = await params
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Get subject with charts and access info
    const { data: subject, error } = await supabase
      .from('subjects')
      .select(`
        *,
        constitutional_charts (
          id,
          genotype_id,
          chart_data,
          ruleset_version,
          status,
          created_at,
          created_by
        ),
        subject_access!subject_access_subject_id_fkey (
          id,
          manager_profile_id,
          relationship_type,
          access_scope,
          consent,
          is_active,
          granted_at,
          expires_at
        ),
        annotations (
          id,
          chart_id,
          body,
          visibility,
          include_in_report,
          created_at,
          created_by
        ),
        reports (
          id,
          chart_id,
          template_version,
          pdf_path,
          includes_annotations,
          created_at,
          generated_by
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Subject not found or access denied' }, { status: 404 })
      }
      console.error('Error fetching subject:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    // Transform charts to include extracted fields from chart_data
    const transformedSubject = {
      ...subject,
      charts: subject.constitutional_charts?.map((chart: any) => {
        const chartData = chart.chart_data || {}
        return {
          ...chart,
          ecm: chartData.ecm || chartData.type || chartData.constitution_type || null,
          subtype: chartData.subtype || chartData.sub_type || null,
          day_master: chartData.day_master || chartData.dayMaster || chartData.bazi?.dayMaster || null,
          bazi_json: chartData.bazi || chartData.bazi_json || null
        }
      }) || [],
      access: subject.subject_access
    }
    
    return NextResponse.json({ subject: transformedSubject })
  } catch (error) {
    console.error('Error in get-subject API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { id } = await params
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    const { full_name, birth_date, birth_time, birth_place } = body
    
    // Update subject (RLS will enforce permissions)
    const { data: subject, error } = await supabase
      .from('subjects')
      .update({
        full_name,
        birth_date,
        birth_time,
        birth_place
      })
      .eq('id', id)
      .select()
      .single()
    
    if (error) {
      console.error('Error updating subject:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ subject })
  } catch (error) {
    console.error('Error in update-subject API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
