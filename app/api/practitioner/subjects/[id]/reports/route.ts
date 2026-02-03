// Practitioner API Routes - Create Report
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

// Create a new report for a subject
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { id: subjectId } = await params
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    const { 
      chart_id, 
      template_version,
      pdf_path,
      includes_annotations
    } = body
    
    if (!chart_id) {
      return NextResponse.json({ error: 'Missing required field: chart_id' }, { status: 400 })
    }
    
    // Call RPC function to create report
    const { data: reportId, error } = await supabase.rpc('rpc_create_report', {
      p_subject_id: subjectId,
      p_chart_id: chart_id,
      p_template_version: template_version || 'v1',
      p_pdf_path: pdf_path || null,
      p_includes_annotations: includes_annotations || false
    })
    
    if (error) {
      console.error('Error creating report:', error)
      
      if (error.message.includes('not authorized')) {
        return NextResponse.json({ error: error.message }, { status: 403 })
      }
      
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ 
      success: true, 
      report_id: reportId 
    })
  } catch (error) {
    console.error('Error in create-report API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Get all reports for a subject
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { id: subjectId } = await params
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { data: reports, error } = await supabase
      .from('reports')
      .select(`
        *,
        generator:generated_by (
          id,
          full_name
        ),
        chart:chart_id (
          id,
          genotype_id,
          ruleset_version,
          created_at
        ),
        send_log:report_send_log (
          id,
          recipients,
          status,
          error,
          created_at
        )
      `)
      .eq('subject_id', subjectId)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching reports:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ reports })
  } catch (error) {
    console.error('Error in get-reports API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
