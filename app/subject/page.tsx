import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ConstitutionalOverviewPanel } from '@/components/subject-dashboard'
import { generateConstitutionalOverview } from '@/lib/constitutionalOverview'
import { OnboardingPrompt } from '@/components/OnboardingPrompt'

export default async function SubjectDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fetch subject data with ECM type
  const { data: subjectData, error: subjectError } = await supabase
    .from('subjects')
    .select(`
      id,
      latest_ecm_type,
      full_name,
      constitutional_charts (
        id,
        genotype_id,
        chart_data
      )
    `)
    .eq('owner_profile_id', user.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (subjectError) {
    console.error('Error fetching subject:', subjectError)
  }

  console.log('Subject data:', subjectData)

  const ecmType = subjectData?.latest_ecm_type || subjectData?.constitutional_charts?.[0]?.genotype_id

  // If no ECM type calculated yet, show onboarding
  if (!ecmType) {
    return (
      <div className="min-h-screen bg-[var(--dashboard-bg)] py-8 px-4 md:px-6">
        <div className="max-w-4xl mx-auto">
          <header className="mb-8">
            <h1 className="text-3xl md:text-4xl font-['Playfair_Display'] font-bold text-[var(--dashboard-text-primary)] mb-2">
              Welcome{profile?.full_name ? `, ${profile.full_name}` : ''}
            </h1>
            <p className="text-lg text-[var(--dashboard-text-secondary)]">
              Your constitutional profile awaits
            </p>
          </header>
          <OnboardingPrompt />
        </div>
      </div>
    )
  }

  // Generate constitutional overview from ECM type
  // In production, this could also pull mode from chart_data
  const overview = generateConstitutionalOverview(ecmType)

  return (
    <ConstitutionalOverviewPanel 
      overview={overview}
      userName={profile?.full_name || subjectData?.full_name}
    />
  )
}
