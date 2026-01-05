import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Activity,
  Apple,
  ArrowRight,
  Calendar,
  Dna,
  Droplet,
  Dumbbell,
  FileText,
  Flame,
  FlaskConical,
  Heart,
  LineChart,
  Pill,
  ShieldAlert,
  Wind,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'
import { OnboardingPrompt } from '@/components/OnboardingPrompt'
import { getDashboardRoute } from '@/lib/supabase/queries'

const dashboardCards = [
  {
    id: 1,
    icon: Dna,
    title: 'Constitutional Genotype Overview',
    description: 'Explore your complete elemental composition and constitutional blueprint with interactive visualization.',
    href: '/dashboard/genotype',
    color: 'purple',
  },
  {
    id: 2,
    icon: Apple,
    title: 'Therapeutic Foods & Dietary Protocol',
    description: 'Personalized food recommendations based on your constitutional type to optimize metabolic function.',
    href: '/dashboard/diet',
    color: 'green',
  },
  {
    id: 3,
    icon: ShieldAlert,
    title: 'Contra-Indicated Foods & Neutralisation',
    description: 'Foods to avoid or neutralize based on your constitution to prevent inflammatory responses.',
    href: '/dashboard/contraindications',
    color: 'red',
  },
  {
    id: 4,
    icon: Pill,
    title: 'Constitutional Supplement & Herbal Recommendations',
    description: 'Evidence-based supplement and botanical protocols tailored to your elemental imbalances.',
    href: '/dashboard/supplements',
    color: 'amber',
  },
  {
    id: 5,
    icon: Wind,
    title: 'Olfactory Rebalancing Protocol',
    description: 'Aromatic compounds and essential oils calibrated to your constitutional vulnerabilities.',
    href: '/dashboard/aromatherapy',
    color: 'cyan',
  },
  {
    id: 6,
    icon: Activity,
    title: 'Respiratory & Autonomic Regulation',
    description: 'Breathwork and nervous system modulation techniques for your constitutional pattern.',
    href: '/dashboard/breathwork',
    color: 'blue',
  },
  {
    id: 7,
    icon: Dumbbell,
    title: 'Constitutional Movement & Exercise',
    description: 'Movement prescriptions that build resilience instead of depletion for your specific physiology.',
    href: '/dashboard/exercise',
    color: 'orange',
  },
  {
    id: 8,
    icon: Calendar,
    title: 'Chronobiological & Seasonal Timing',
    description: 'Optimal windows for eating, sleeping, and detoxification based on your constitutional rhythms.',
    href: '/dashboard/chronobiology',
    color: 'indigo',
  },
  {
    id: 9,
    icon: Flame,
    title: 'Constitutional Allergy & Sensitivity Analysis',
    description: 'Predicted sensitivities and allergen patterns based on your elemental constitution.',
    href: '/dashboard/allergies',
    color: 'rose',
  },
  {
    id: 10,
    icon: Heart,
    title: 'Sexual & Relational Compatibility',
    description: 'Constitutional compatibility analysis for romantic and professional relationships.',
    href: '/dashboard/compatibility',
    color: 'pink',
  },
  {
    id: 11,
    icon: LineChart,
    title: 'Epigenetic Modulation Dashboard',
    description: 'Track your constitutional optimization progress with biomarker-inspired metrics.',
    href: '/dashboard/epigenetics',
    color: 'emerald',
  },
  {
    id: 12,
    icon: FlaskConical,
    title: 'Lifestyle Compliance & Habit Tracking',
    description: 'Monitor adherence to your constitutional protocol with intelligent feedback loops.',
    href: '/dashboard/habits',
    color: 'violet',
  },
  {
    id: 13,
    icon: Droplet,
    title: 'Counteraction Library',
    description: 'Emergency protocols for acute constitutional imbalances and reactive states.',
    href: '/dashboard/counteractions',
    color: 'teal',
  },
  {
    id: 14,
    icon: FileText,
    title: 'Report Generation & Export',
    description: 'Generate comprehensive PDF reports of your constitutional analysis and protocols.',
    href: '/dashboard/reports',
    color: 'slate',
  },
]

const getColorClasses = (color: string) => {
  const colors: Record<string, { bg: string; text: string; border: string }> = {
    purple: { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/30' },
    green: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30' },
    red: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' },
    amber: { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30' },
    cyan: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
    blue: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' },
    orange: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30' },
    indigo: { bg: 'bg-indigo-500/20', text: 'text-indigo-400', border: 'border-indigo-500/30' },
    rose: { bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/30' },
    pink: { bg: 'bg-pink-500/20', text: 'text-pink-400', border: 'border-pink-500/30' },
    emerald: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' },
    violet: { bg: 'bg-violet-500/20', text: 'text-violet-400', border: 'border-violet-500/30' },
    teal: { bg: 'bg-teal-500/20', text: 'text-teal-400', border: 'border-teal-500/30' },
    slate: { bg: 'bg-slate-500/20', text: 'text-slate-400', border: 'border-slate-500/30' },
  }
  return colors[color] || colors.purple
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  // Smart routing - redirect to appropriate dashboard
  const dashboardRoute = await getDashboardRoute(supabase)
  
  // If route is different from /dashboard, redirect
  if (dashboardRoute !== '/dashboard' && dashboardRoute !== '/app') {
    redirect(dashboardRoute)
  }

  // Fetch user profile (new schema)
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Check if user has completed onboarding by looking for their subject record with ECM type
  const { data: clientData } = await supabase
    .from('subjects')
    .select(`
      id,
      ecm_type,
      constitutional_charts (
        id,
        genotype_id
      )
    `)
    .eq('owner_profile_id', user.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const genotype = clientData?.ecm_type || 'Not yet calculated'

  return (
    <div className='relative min-h-screen py-8 px-4 md:px-6 overflow-hidden'>
      {/* Main Content */}
      <div className='max-w-7xl mx-auto relative z-10'>
        <div className='mb-8'>
          <h1 className='text-3xl md:text-4xl font-["Playfair_Display"] font-bold text-[#FAFAFA] mb-2'>
            Welcome back, {profile?.full_name || 'there'}
          </h1>
          <p className='text-lg text-gray-400'>
            Your Constitutional Medicine Dashboard
          </p>
          <p className='text-sm text-gray-500 mt-1 italic'>
            Every protocol calibrated to your fixed genotype
          </p>
        </div>

        {/* Onboarding Prompt or Current Genotype */}
        {genotype === 'Not yet calculated' ? (
          <OnboardingPrompt />
        ) : (
          <>
            {/* First-time paid user welcome - can be controlled by a profile flag */}
            {profile?.full_name && (
              <Card className='mb-6 bg-gradient-to-r from-purple-900/40 to-cyan-900/40 border-purple-500/30'>
                <CardHeader>
                  <CardTitle className='text-xl text-[#FAFAFA]'>
                    Your blueprint is now fully available.
                  </CardTitle>
                  <CardDescription className='text-gray-300 text-base leading-relaxed'>
                    You don't need to apply everything at once.<br />
                    This system works best when you return to it slowly.
                  </CardDescription>
                </CardHeader>
              </Card>
            )}

            <div className='mb-6 flex items-center justify-between bg-gradient-to-r from-purple-900/30 to-cyan-900/30 border border-purple-500/20 rounded-lg p-4'>
              <div className='flex items-center space-x-4'>
                <Badge className='px-4 py-2 border-2 border-[#FCD34D] bg-gradient-to-r from-purple-900/50 to-cyan-900/50 text-[#FCD34D] text-base font-medium'>
                  {genotype.toUpperCase()}
                </Badge>
                <div>
                  <p className='text-sm text-gray-400'>Your Constitutional Genotype</p>
                  <p className='text-xs text-gray-500'>Calculated from your birth data</p>
                </div>
              </div>
              <Button asChild variant='outline' size='sm' className='border-purple-500/30 hover:border-purple-500/50'>
                <Link href='/onboarding/birth-data'>
                  Recalculate
                </Link>
              </Button>
            </div>
          </>
        )}

        {/* 14 Dashboard Cards */}
        <div className='space-y-4'>
          {dashboardCards.map((card) => {
            const Icon = card.icon
            const colors = getColorClasses(card.color)

            return (
              <Card
                key={card.id}
                className='bg-card/40 backdrop-blur-md border-border hover:border-purple-500/50 transition-all duration-300 group cursor-pointer'
              >
                <Link href={card.href}>
                  <CardHeader>
                    <div className='flex items-start justify-between'>
                      <div className='flex items-start space-x-4'>
                        <div className={`p-3 rounded-xl ${colors.bg} shrink-0`}>
                          <Icon className={`h-6 w-6 ${colors.text}`} />
                        </div>
                        <div className='flex-1'>
                          <CardTitle className='text-xl text-[#FAFAFA] mb-2 group-hover:text-purple-400 transition-colors'>
                            {card.title}
                          </CardTitle>
                          <CardDescription className='text-base text-gray-400'>
                            {card.description}
                          </CardDescription>
                        </div>
                      </div>
                      <ArrowRight className='h-5 w-5 text-muted-foreground group-hover:text-purple-400 group-hover:translate-x-1 transition-all shrink-0' />
                    </div>
                  </CardHeader>
                </Link>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
