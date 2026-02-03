// Practitioner API Routes - Get Practitioner Stats and Limits
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Get practitioner cap and usage
    const { data: capData } = await supabase.rpc('get_practitioner_cap', {
      p_practitioner: user.id
    })
    
    const { data: activeCount } = await supabase.rpc('active_practitioner_client_count', {
      p_practitioner: user.id
    })
    
    // Get counts for dashboard stats
    const { count: totalSubjects } = await supabase
      .from('subjects')
      .select('*', { count: 'exact', head: true })
      .eq('created_by', user.id)
    
    const { count: totalCharts } = await supabase
      .from('constitutional_charts')
      .select('*', { count: 'exact', head: true })
      .eq('created_by', user.id)
    
    const { count: totalReports } = await supabase
      .from('reports')
      .select('*', { count: 'exact', head: true })
      .eq('generated_by', user.id)
    
    // Get pending consent count
    const { count: pendingConsent } = await supabase
      .from('subject_access')
      .select('*', { count: 'exact', head: true })
      .eq('manager_profile_id', user.id)
      .eq('consent', 'pending')
      .eq('is_active', true)
    
    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    
    const { count: chartsThisWeek } = await supabase
      .from('constitutional_charts')
      .select('*', { count: 'exact', head: true })
      .eq('created_by', user.id)
      .gte('created_at', sevenDaysAgo.toISOString())
    
    const { count: reportsThisWeek } = await supabase
      .from('reports')
      .select('*', { count: 'exact', head: true })
      .eq('generated_by', user.id)
      .gte('created_at', sevenDaysAgo.toISOString())
    
    return NextResponse.json({
      cap: capData || 15,
      active_clients: activeCount || 0,
      total_subjects: totalSubjects || 0,
      total_charts: totalCharts || 0,
      total_reports: totalReports || 0,
      pending_consent: pendingConsent || 0,
      charts_this_week: chartsThisWeek || 0,
      reports_this_week: reportsThisWeek || 0
    })
  } catch (error) {
    console.error('Error in practitioner-stats API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
