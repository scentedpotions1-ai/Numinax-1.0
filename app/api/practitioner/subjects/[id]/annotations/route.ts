// Practitioner API Routes - Create Annotation
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

// Create a new annotation for a subject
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
      body: annotationBody, 
      chart_id, 
      visibility,
      include_in_report,
      replaces_annotation_id
    } = body
    
    if (!annotationBody) {
      return NextResponse.json({ error: 'Missing required field: body' }, { status: 400 })
    }
    
    // Call RPC function to create annotation
    const { data: annotationId, error } = await supabase.rpc('rpc_create_annotation', {
      p_subject_id: subjectId,
      p_body: annotationBody,
      p_chart_id: chart_id || null,
      p_visibility: visibility || 'private',
      p_include_in_report: include_in_report || false,
      p_replaces_annotation_id: replaces_annotation_id || null
    })
    
    if (error) {
      console.error('Error creating annotation:', error)
      
      if (error.message.includes('not authorized')) {
        return NextResponse.json({ error: error.message }, { status: 403 })
      }
      
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ 
      success: true, 
      annotation_id: annotationId 
    })
  } catch (error) {
    console.error('Error in create-annotation API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Get all annotations for a subject
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { id: subjectId } = await params
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { data: annotations, error } = await supabase
      .from('annotations')
      .select(`
        *,
        creator:created_by (
          id,
          full_name
        ),
        chart:chart_id (
          id,
          created_at,
          ruleset_version
        )
      `)
      .eq('subject_id', subjectId)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching annotations:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ annotations })
  } catch (error) {
    console.error('Error in get-annotations API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
