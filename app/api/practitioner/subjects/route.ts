// Practitioner API Routes - Create Subject with Access Grant
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET - Fetch all subjects for the authenticated practitioner
export async function GET() {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Get user's clinic if they belong to one
    const { data: membership } = await supabase
      .from('clinic_members')
      .select('clinic_id')
      .eq('profile_id', user.id)
      .maybeSingle()
    
    const clinicId = membership?.clinic_id
    
    // Build the query to fetch subjects the practitioner has access to
    // This includes: subjects they created, subjects in their clinic, or subjects they have explicit access to
    let query = supabase
      .from('subjects')
      .select(`
        *,
        charts:constitutional_charts (
          id,
          genotype_id,
          chart_data,
          ruleset_version,
          status,
          created_at,
          created_by
        ),
        access:subject_access!subject_access_subject_id_fkey (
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
          title,
          format,
          template_version,
          pdf_path,
          includes_annotations,
          created_at,
          generated_by,
          send_logs:report_send_logs (
            id,
            status,
            recipients,
            created_at
          )
        )
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
    
    // Filter by practitioner's access
    if (clinicId) {
      query = query.or(`created_by.eq.${user.id},clinic_id.eq.${clinicId}`)
    } else {
      query = query.eq('created_by', user.id)
    }
    
    const { data: subjects, error } = await query
    
    if (error) {
      console.error('Error fetching subjects:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    // Transform data to match expected format
    const transformedSubjects = (subjects || []).map(subject => {
      const latestChart = subject.charts?.[0]
      const chartData = latestChart?.chart_data
      
      return {
        ...subject,
        // Add computed fields for UI convenience
        latest_ecm_type: chartData?.ecm || chartData?.type || null,
        latest_subtype: chartData?.subtype || null,
        subject_access: subject.access,
        constitutional_charts: subject.charts
      }
    })
    
    return NextResponse.json({ subjects: transformedSubjects })
  } catch (error) {
    console.error('Error in get-subjects API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    const { 
      full_name, 
      birth_date, 
      birth_time, 
      birth_place, 
      clinic_id,
      consent,
      expires_at
    } = body
    
    if (!full_name || !birth_date) {
      return NextResponse.json({ error: 'Missing required fields: full_name and birth_date are required' }, { status: 400 })
    }
    
    // Call RPC function to create subject and grant access
    const { data: subjectId, error } = await supabase.rpc('rpc_practitioner_create_subject_and_grant', {
      p_full_name: full_name,
      p_birth_date: birth_date,
      p_birth_time: birth_time || null,
      p_birth_place: birth_place || null,
      p_clinic_id: clinic_id || null,
      p_consent: consent || 'pending',
      p_expires_at: expires_at || null
    })
    
    if (error) {
      console.error('Error creating subject:', error)
      
      // Handle specific error messages
      if (error.message.includes('client cap reached')) {
        return NextResponse.json({ error: error.message }, { status: 403 })
      }
      if (error.message.includes('not authorized')) {
        return NextResponse.json({ error: error.message }, { status: 403 })
      }
      
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ 
      success: true, 
      subject_id: subjectId 
    })
  } catch (error) {
    console.error('Error in create-subject API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
