import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Helper function to check if path is public
function isPublicRoute(pathname: string): boolean {
  const publicPaths = ['/', '/login', '/signup', '/pricing', '/marketplace']
  return publicPaths.includes(pathname) || pathname.startsWith('/api/')
}

// Helper function to check if path is protected
function isProtectedRoute(pathname: string): boolean {
  const protectedPaths = ['/dashboard', '/calculator', '/profile', '/subscription', '/app', '/praxis', '/founder-dashboard']
  return protectedPaths.some(path => pathname.startsWith(path))
}

// Helper function to check if user has specific role
async function hasRole(supabase: any, userId: string, roles: string[]): Promise<boolean> {
  const { data: userRoles } = await supabase
    .from('profile_roles')
    .select('role')
    .eq('profile_id', userId)
  
  return userRoles?.some((ur: any) => roles.includes(ur.role)) ?? false
}

async function handleAdminRoutes(request: NextRequest, user: any, supabase: any) {
  if (!request.nextUrl.pathname.startsWith('/admin')) return null;
  
  if (!user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }
  
  const hasAdminRole = await hasRole(supabase, user.id, ['super_admin', 'clinic_admin'])
  
  if (!hasAdminRole) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }
  
  return null;
}

async function handleFounderRoutes(request: NextRequest, user: any, supabase: any) {
  if (!request.nextUrl.pathname.startsWith('/founder-dashboard')) return null;
  
  if (!user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }
  
  const isFounder = await hasRole(supabase, user.id, ['founder'])
  
  if (!isFounder) {
    const url = request.nextUrl.clone()
    url.pathname = '/app'
    return NextResponse.redirect(url)
  }
  
  return null;
}

async function handlePraxisRoutes(request: NextRequest, user: any, supabase: any) {
  if (!request.nextUrl.pathname.startsWith('/praxis')) return null;
  
  if (!user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }
  
  const isPractitioner = await hasRole(supabase, user.id, ['practitioner', 'clinic_admin'])
  
  if (!isPractitioner) {
    const url = request.nextUrl.clone()
    url.pathname = '/app'
    return NextResponse.redirect(url)
  }
  
  return null;
}

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // Validate environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl?.startsWith('http')) {
    console.error('Invalid NEXT_PUBLIC_SUPABASE_URL. Please check your .env.local file.')
    console.error('Expected format: https://your-project-id.supabase.co')
    console.error('Continuing with placeholder - authentication will not work.')
    // Return early without authentication check
    return supabaseResponse
  }

  if (!supabaseAnonKey || supabaseAnonKey.length < 20) {
    console.error('Invalid NEXT_PUBLIC_SUPABASE_ANON_KEY. Please check your .env.local file.')
    console.error('Continuing with placeholder - authentication will not work.')
    // Return early without authentication check
    return supabaseResponse
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Redirect authenticated users away from login/signup pages
  if (user && (request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/signup')) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  // Public routes
  if (isPublicRoute(request.nextUrl.pathname)) {
    return supabaseResponse
  }

  // Protected routes - redirect to login if not authenticated
  if (isProtectedRoute(request.nextUrl.pathname) && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Check role-based route access
  const adminCheck = await handleAdminRoutes(request, user, supabase);
  if (adminCheck) return adminCheck;
  
  const founderCheck = await handleFounderRoutes(request, user, supabase);
  if (founderCheck) return founderCheck;
  
  const praxisCheck = await handlePraxisRoutes(request, user, supabase);
  if (praxisCheck) return praxisCheck;

  return supabaseResponse
}

export const config = {
  matcher: [
    String.raw`/((?!_next/static|_next/image|favicon\.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)`,
  ],
}
