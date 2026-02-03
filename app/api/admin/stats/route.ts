// Admin API Routes - Dashboard Stats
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
    
    // Check if user is super_admin
    const { data: isSuperAdmin } = await supabase.rpc('is_super_admin', {
      p_profile_id: user.id
    })
    
    if (!isSuperAdmin) {
      return NextResponse.json({ error: 'Forbidden: Super admin required' }, { status: 403 })
    }
    
    // Date ranges
    const now = new Date()
    const sevenDaysAgo = new Date(now)
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const thirtyDaysAgo = new Date(now)
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const twentyFourHoursAgo = new Date(now)
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24)
    
    // Get total users
    const { count: totalUsers } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
    
    // Get new users (7 days)
    const { count: newUsers7d } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo.toISOString())
    
    // Get new users (30 days)
    const { count: newUsers30d } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', thirtyDaysAgo.toISOString())
    
    // Get total subjects
    const { count: totalSubjects } = await supabase
      .from('subjects')
      .select('*', { count: 'exact', head: true })
    
    // Get new subjects (7 days)
    const { count: newSubjects7d } = await supabase
      .from('subjects')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo.toISOString())
    
    // Get new subjects (30 days)
    const { count: newSubjects30d } = await supabase
      .from('subjects')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', thirtyDaysAgo.toISOString())
    
    // Get total charts
    const { count: totalCharts } = await supabase
      .from('constitutional_charts')
      .select('*', { count: 'exact', head: true })
    
    // Get charts (7 days)
    const { count: charts7d } = await supabase
      .from('constitutional_charts')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo.toISOString())
    
    // Get charts (30 days)
    const { count: charts30d } = await supabase
      .from('constitutional_charts')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', thirtyDaysAgo.toISOString())
    
    // Get failed charts (24h)
    const { count: failedCharts24h } = await supabase
      .from('constitutional_charts')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'failed')
      .gte('created_at', twentyFourHoursAgo.toISOString())
    
    // Get failed charts (7d)
    const { count: failedCharts7d } = await supabase
      .from('constitutional_charts')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'failed')
      .gte('created_at', sevenDaysAgo.toISOString())
    
    // Get total practitioners
    const { count: totalPractitioners } = await supabase
      .from('profile_roles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'practitioner')
    
    // Get email send stats (24h)
    const { count: emailsSent24h } = await supabase
      .from('report_send_log')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'sent')
      .gte('created_at', twentyFourHoursAgo.toISOString())
    
    const { count: emailsFailed24h } = await supabase
      .from('report_send_log')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'failed')
      .gte('created_at', twentyFourHoursAgo.toISOString())
    
    // Get email send stats (7d)
    const { count: emailsSent7d } = await supabase
      .from('report_send_log')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'sent')
      .gte('created_at', sevenDaysAgo.toISOString())
    
    const { count: emailsFailed7d } = await supabase
      .from('report_send_log')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'failed')
      .gte('created_at', sevenDaysAgo.toISOString())
    
    // Get ECM type distribution
    const { data: ecmDistribution } = await supabase
      .from('subjects')
      .select('latest_ecm_type')
      .not('latest_ecm_type', 'is', null)
    
    const ecmCounts = (ecmDistribution || []).reduce((acc: Record<string, number>, s: any) => {
      acc[s.latest_ecm_type] = (acc[s.latest_ecm_type] || 0) + 1
      return acc
    }, {})
    
    // Get ruleset version distribution
    const { data: rulesetDistribution } = await supabase
      .from('constitutional_charts')
      .select('ruleset_version')
      .not('ruleset_version', 'is', null)
    
    const rulesetCounts = (rulesetDistribution || []).reduce((acc: Record<string, number>, c: any) => {
      acc[c.ruleset_version] = (acc[c.ruleset_version] || 0) + 1
      return acc
    }, {})
    
    return NextResponse.json({
      users: {
        total: totalUsers || 0,
        new_7d: newUsers7d || 0,
        new_30d: newUsers30d || 0
      },
      subjects: {
        total: totalSubjects || 0,
        new_7d: newSubjects7d || 0,
        new_30d: newSubjects30d || 0
      },
      charts: {
        total: totalCharts || 0,
        generated_7d: charts7d || 0,
        generated_30d: charts30d || 0,
        failed_24h: failedCharts24h || 0,
        failed_7d: failedCharts7d || 0
      },
      practitioners: {
        total: totalPractitioners || 0
      },
      emails: {
        sent_24h: emailsSent24h || 0,
        failed_24h: emailsFailed24h || 0,
        sent_7d: emailsSent7d || 0,
        failed_7d: emailsFailed7d || 0,
        success_rate_24h: (emailsSent24h || 0) + (emailsFailed24h || 0) > 0
          ? ((emailsSent24h || 0) / ((emailsSent24h || 0) + (emailsFailed24h || 0)) * 100).toFixed(1)
          : '100.0'
      },
      distributions: {
        ecm_types: ecmCounts,
        ruleset_versions: rulesetCounts
      }
    })
  } catch (error) {
    console.error('Error in admin-stats API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
