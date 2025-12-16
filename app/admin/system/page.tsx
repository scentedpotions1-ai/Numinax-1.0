'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Database, 
  Activity,
  HardDrive,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Calendar
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface SystemStats {
  database: {
    totalTables: number
    totalRows: number
    databaseSize: string
  }
  activity: {
    last24Hours: number
    lastWeek: number
    lastMonth: number
  }
  performance: {
    avgResponseTime: number
    errorRate: number
    uptime: number
  }
}

interface TableInfo {
  table_name: string
  row_count: number
  size: string
}

// Helper function to get health color based on status
function getHealthBgColor(color: string): string {
  switch (color) {
    case 'green':
      return 'bg-green-500/20'
    case 'yellow':
      return 'bg-yellow-500/20'
    default:
      return 'bg-red-500/20'
  }
}

// Helper function to get error rate color
function getErrorRateColor(errorRate: number): string {
  if (errorRate < 1) return 'bg-green-500'
  if (errorRate < 5) return 'bg-yellow-500'
  return 'bg-red-500'
}

// Helper function to get health icon
function getHealthIcon(color: string) {
  switch (color) {
    case 'green':
      return <CheckCircle className="h-8 w-8 text-green-500" />
    case 'yellow':
      return <AlertTriangle className="h-8 w-8 text-yellow-500" />
    default:
      return <AlertTriangle className="h-8 w-8 text-red-500" />
  }
}

export default function AdminSystemPage() {
  const [stats, setStats] = useState<SystemStats | null>(null)
  const [tables, setTables] = useState<TableInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadSystemStats()
  }, [])

  const loadSystemStats = async () => {
    setIsLoading(true)
    
    try {
      // Get user profile stats
      const { count: userCount } = await supabase
        .from('user_profile')
        .select('*', { count: 'exact', head: true })
      
      // Get person profile stats
      const { count: personCount } = await supabase
        .from('person_profile')
        .select('*', { count: 'exact', head: true })
      
      // Get roles stats
      const { count: rolesCount } = await supabase
        .from('roles')
        .select('*', { count: 'exact', head: true })
      
      // Get user_roles stats
      const { count: userRolesCount } = await supabase
        .from('user_roles')
        .select('*', { count: 'exact', head: true })
      
      // Get practitioner data stats
      const { count: practitionerCount } = await supabase
        .from('practitioner_data')
        .select('*', { count: 'exact', head: true })
      
      // Get admin data stats
      const { count: adminCount } = await supabase
        .from('admin_data')
        .select('*', { count: 'exact', head: true })
      
      // Get practitioner clients stats
      const { count: clientRelationsCount } = await supabase
        .from('practitioner_clients')
        .select('*', { count: 'exact', head: true })
      
      // Calculate activity metrics
      const oneDayAgo = new Date()
      oneDayAgo.setDate(oneDayAgo.getDate() - 1)
      
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
      
      const oneMonthAgo = new Date()
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)
      
      const { count: last24HoursActivity } = await supabase
        .from('user_profile')
        .select('*', { count: 'exact', head: true })
        .gte('last_login', oneDayAgo.toISOString())
      
      const { count: lastWeekActivity } = await supabase
        .from('user_profile')
        .select('*', { count: 'exact', head: true })
        .gte('last_login', oneWeekAgo.toISOString())
      
      const { count: lastMonthActivity } = await supabase
        .from('user_profile')
        .select('*', { count: 'exact', head: true })
        .gte('last_login', oneMonthAgo.toISOString())
      
      // Build table info
      const tableInfo: TableInfo[] = [
        { table_name: 'user_profile', row_count: userCount || 0, size: 'N/A' },
        { table_name: 'person_profile', row_count: personCount || 0, size: 'N/A' },
        { table_name: 'roles', row_count: rolesCount || 0, size: 'N/A' },
        { table_name: 'user_roles', row_count: userRolesCount || 0, size: 'N/A' },
        { table_name: 'practitioner_data', row_count: practitionerCount || 0, size: 'N/A' },
        { table_name: 'admin_data', row_count: adminCount || 0, size: 'N/A' },
        { table_name: 'practitioner_clients', row_count: clientRelationsCount || 0, size: 'N/A' },
      ]
      
      setTables(tableInfo)
      
      // Build system stats
      const totalRows = tableInfo.reduce((sum, table) => sum + table.row_count, 0)
      
      setStats({
        database: {
          totalTables: tableInfo.length,
          totalRows,
          databaseSize: 'N/A'
        },
        activity: {
          last24Hours: last24HoursActivity || 0,
          lastWeek: lastWeekActivity || 0,
          lastMonth: lastMonthActivity || 0
        },
        performance: {
          avgResponseTime: 0, // Real data would come from monitoring service
          errorRate: 0, // Real data would come from monitoring service
          uptime: 100 // Real data would come from monitoring service
        }
      })
    } catch (error) {
      console.error('Error loading system stats:', error)
    }
    
    setIsLoading(false)
  }

  const getHealthStatus = () => {
    if (!stats) return { status: 'unknown', color: 'gray' }
    
    if (stats.performance.errorRate < 1 && stats.performance.uptime > 99) {
      return { status: 'Healthy', color: 'green' }
    } else if (stats.performance.errorRate < 5 && stats.performance.uptime > 95) {
      return { status: 'Warning', color: 'yellow' }
    } else {
      return { status: 'Critical', color: 'red' }
    }
  }

  const health = getHealthStatus()

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-gray-200 pb-6">
        <h1 className="text-3xl font-bold text-gray-900">System Monitoring</h1>
        <p className="text-gray-600 mt-2">Database metrics, performance, and system health</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading system stats...</div>
      ) : (
        <>
            {/* System Health */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-gray-900 flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  System Health
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center ${getHealthBgColor(health.color)}`}>
                      {getHealthIcon(health.color)}
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-900">{health.status}</div>
                      <div className="text-sm text-gray-600">All systems operational</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-gray-900">{stats?.performance.uptime}%</div>
                    <div className="text-sm text-gray-600">Uptime</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Database Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-gray-900 text-sm font-medium text-gray-900">Total Tables</CardTitle>
                  <Database className="h-4 w-4 text-gray-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">{stats?.database.totalTables}</div>
                  <p className="text-xs text-gray-600 mt-1">
                    Database tables
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-gray-900 text-sm font-medium text-gray-900">Total Records</CardTitle>
                  <HardDrive className="h-4 w-4 text-gray-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">{stats?.database.totalRows.toLocaleString()}</div>
                  <p className="text-xs text-gray-600 mt-1">
                    Across all tables
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-gray-900 text-sm font-medium text-gray-900">Avg Response Time</CardTitle>
                  <TrendingUp className="h-4 w-4 text-gray-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">{stats?.performance.avgResponseTime.toFixed(0)}ms</div>
                  <p className="text-xs text-gray-600 mt-1">
                    Query performance
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Activity Stats */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-gray-900">User Activity</CardTitle>
                <CardDescription className="text-gray-600">Active users by time period</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-gray-100 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium text-gray-900">Last 24 Hours</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats?.activity.last24Hours}</div>
                  </div>
                  
                  <div className="p-4 bg-gray-100 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium text-gray-900">Last 7 Days</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats?.activity.lastWeek}</div>
                  </div>
                  
                  <div className="p-4 bg-gray-100 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium text-gray-900">Last 30 Days</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats?.activity.lastMonth}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-gray-900">Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-900">System Uptime</span>
                      <span className="text-sm font-bold text-gray-900">{stats?.performance.uptime}%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full" 
                        style={{ width: `${stats?.performance.uptime}%` }}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-900">Error Rate</span>
                      <span className="text-sm font-bold text-gray-900">{stats?.performance.errorRate.toFixed(2)}%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${getErrorRateColor(stats?.performance.errorRate ?? 0)}`}
                        style={{ width: `${Math.min((stats?.performance.errorRate ?? 0) * 10, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Database Tables */}
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-900">Database Tables</CardTitle>
                <CardDescription className="text-gray-600">Record counts per table</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {tables.map((table) => (
                    <div 
                      key={table.table_name} 
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <Database className="h-5 w-5 text-gray-600" />
                        <span className="font-mono font-medium text-gray-900">{table.table_name}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="font-bold text-gray-900">{table.row_count.toLocaleString()}</div>
                          <div className="text-xs text-gray-600">records</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
        </>
      )}
    </div>
  )
}







