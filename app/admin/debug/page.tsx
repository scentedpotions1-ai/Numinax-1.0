'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DebugPage() {
  const [results, setResults] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    runDiagnostics()
  }, [])

  const runDiagnostics = async () => {
    setLoading(true)
    const diagnostics: any = {}

    // Check auth
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    diagnostics.currentUser = {
      user: user ? { id: user.id, email: user.email } : null,
      error: authError?.message
    }

    // Check user_profile table
    const { data: userProfiles, error: userProfileError, count: userProfileCount } = await supabase
      .from('user_profile')
      .select('*', { count: 'exact' })
      .limit(5)
    
    diagnostics.userProfile = {
      count: userProfileCount,
      data: userProfiles,
      error: userProfileError?.message
    }

    // Check person_profile table
    const { data: personProfiles, error: personProfileError, count: personProfileCount } = await supabase
      .from('person_profile')
      .select('*', { count: 'exact' })
      .limit(5)
    
    diagnostics.personProfile = {
      count: personProfileCount,
      data: personProfiles,
      error: personProfileError?.message
    }

    // Check roles table
    const { data: roles, error: rolesError, count: rolesCount } = await supabase
      .from('roles')
      .select('*', { count: 'exact' })
    
    diagnostics.roles = {
      count: rolesCount,
      data: roles,
      error: rolesError?.message
    }

    // Check user_roles table
    const { data: userRoles, error: userRolesError, count: userRolesCount } = await supabase
      .from('user_roles')
      .select(`
        *,
        roles (
          name
        )
      `, { count: 'exact' })
      .limit(5)
    
    diagnostics.userRoles = {
      count: userRolesCount,
      data: userRoles,
      error: userRolesError?.message
    }

    // Check joined query (what admin panel uses)
    const { data: joinedData, error: joinedError } = await supabase
      .from('user_profile')
      .select(`
        *,
        person_profile (
          full_name
        ),
        user_roles (
          roles (
            name
          )
        )
      `)
      .limit(5)
    
    diagnostics.joinedQuery = {
      data: joinedData,
      error: joinedError?.message
    }

    // Check if old profiles table exists
    const { data: oldProfiles, error: oldProfilesError } = await supabase
      .from('profiles')
      .select('*')
      .limit(5)
    
    diagnostics.oldProfiles = {
      exists: !oldProfilesError,
      data: oldProfiles,
      error: oldProfilesError?.message
    }

    console.log('🔍 Full Diagnostics:', diagnostics)
    setResults(diagnostics)
    setLoading(false)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-gray-200 pb-6">
        <h1 className="text-3xl font-bold text-gray-900">🔍 Database Diagnostics</h1>
        <p className="text-gray-600 mt-2">Diagnostic information for troubleshooting</p>
      </div>
      
      {loading ? (
        <div className="text-center py-12 text-gray-600">Running diagnostics...</div>
      ) : (
        <div className="space-y-6">
            {Object.entries(results).map(([key, value]: [string, any]) => (
              <Card key={key}>
                <CardHeader>
                  <CardTitle className="text-gray-900 flex items-center justify-between">
                    <span>{key}</span>
                    {value.error ? (
                      <span className="text-destructive text-sm">❌ Error</span>
                    ) : (
                      <span className="text-green-500 text-sm">✅ Success</span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {value.count !== undefined && (
                    <div className="mb-4">
                      <strong>Count:</strong> {value.count}
                    </div>
                  )}
                  {value.error && (
                    <div className="mb-4 text-destructive">
                      <strong>Error:</strong> {value.error}
                    </div>
                  )}
                  {value.exists !== undefined && (
                    <div className="mb-4">
                      <strong>Exists:</strong> {value.exists ? 'Yes' : 'No'}
                    </div>
                  )}
                  <details>
                    <summary className="cursor-pointer font-semibold mb-2 text-gray-900">View Data</summary>
                    <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-xs text-gray-900">
                      {JSON.stringify(value, null, 2)}
                    </pre>
                  </details>
                </CardContent>
              </Card>
            ))}
            
            <Card className="mt-6 bg-blue-500/10 border-blue-500/20">
              <CardHeader>
                <CardTitle className="text-gray-900">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-gray-700">Open your browser console (F12) to see detailed logs.</p>
                <p className="text-sm text-gray-700">If you see errors about missing tables, you need to run the migration:</p>
                <code className="block bg-gray-100 p-2 rounded text-xs mt-2 text-gray-900">
                  supabase/migrations/20241208_correct_architecture_v2.sql
                </code>
              </CardContent>
            </Card>
          </div>
      )}
    </div>
  )
}







