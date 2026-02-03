// Practitioner API Routes - Create Constitutional Chart
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

// Create a new chart for a subject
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
      genotype_id, 
      chart_data, 
      ruleset_version,
      source_chart_id // For reruns
    } = body
    
    if (!genotype_id || !chart_data) {
      return NextResponse.json({ 
        error: 'Missing required fields: genotype_id and chart_data are required' 
      }, { status: 400 })
    }
    
    // Call RPC function to create chart
    const { data: chartId, error } = await supabase.rpc('rpc_create_chart', {
      p_subject_id: subjectId,
      p_genotype_id: genotype_id,
      p_chart_data: chart_data,
      p_ruleset_version: ruleset_version || 'v1',
      p_source_chart_id: source_chart_id || null
    })
    
    if (error) {
      console.error('Error creating chart:', error)
      
      if (error.message.includes('not authorized')) {
        return NextResponse.json({ error: error.message }, { status: 403 })
      }
      
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ 
      success: true, 
      chart_id: chartId 
    })
  } catch (error) {
    console.error('Error in create-chart API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Get all charts for a subject
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { id: subjectId } = await params
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { data: charts, error } = await supabase
      .from('constitutional_charts')
      .select(`
        *,
        creator:created_by (
          id,
          full_name
        )
      `)
      .eq('subject_id', subjectId)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching charts:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ charts })
  } catch (error) {
    console.error('Error in get-charts API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
