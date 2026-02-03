// Practitioner API Routes - Send Report
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

interface RouteParams {
  params: Promise<{ id: string; reportId: string }>
}

// Log report send (actual email sending should be done separately)
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { reportId } = await params
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    const { recipients, status, error: sendError } = body
    
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return NextResponse.json({ error: 'Missing required field: recipients (array)' }, { status: 400 })
    }
    
    if (!status || !['sent', 'failed'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status: must be "sent" or "failed"' }, { status: 400 })
    }
    
    // Call RPC function to log report send
    const { data: logId, error } = await supabase.rpc('rpc_log_report_send', {
      p_report_id: reportId,
      p_recipients: recipients,
      p_status: status,
      p_error: sendError || null
    })
    
    if (error) {
      console.error('Error logging report send:', error)
      
      if (error.message.includes('not authorized')) {
        return NextResponse.json({ error: error.message }, { status: 403 })
      }
      
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ 
      success: true, 
      send_log_id: logId 
    })
  } catch (error) {
    console.error('Error in log-report-send API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Get send log for a specific report
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = await createClient()
    const { reportId } = await params
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { data: sendLogs, error } = await supabase
      .from('report_send_log')
      .select(`
        *,
        sender:sent_by (
          id,
          full_name
        )
      `)
      .eq('report_id', reportId)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching send logs:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ send_logs: sendLogs })
  } catch (error) {
    console.error('Error in get-send-logs API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
