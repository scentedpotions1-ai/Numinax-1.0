import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { getDashboardRoute } from '@/lib/supabase/queries'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const origin = requestUrl.origin

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      // Get the appropriate dashboard route based on user role
      const dashboardRoute = await getDashboardRoute(supabase)
      return NextResponse.redirect(`${origin}${dashboardRoute}`)
    }
  }

  // If there's an error or no code, redirect to login
  return NextResponse.redirect(`${origin}/login?error=auth_failed`)
}
