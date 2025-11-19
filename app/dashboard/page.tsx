import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calculator, History, Settings, BookOpen, ArrowRight, Crown, ShoppingBag, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className='relative min-h-screen py-8 px-6 overflow-hidden'>
      <div className='max-w-7xl mx-auto relative z-10'>
        <div className='mb-12'>
          <h1 className='text-4xl md:text-5xl font-["Playfair_Display"] font-bold bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent mb-3'>
            Welcome back, {user?.user_metadata?.full_name || 'there'}!
          </h1>
          <p className='text-xl text-foreground/70'>
            Access your BaZi calculator and explore your cosmic blueprint.
          </p>
        </div>

        <div className='grid md:grid-cols-2 gap-6'>
          <Card className='bg-card/40 backdrop-blur-md border-border hover:border-[#22d3ee]/50 transition-all duration-300 group'>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <div className='p-3 rounded-xl bg-[#9F7AEA]/20'>
                  <Calculator className='h-10 w-10 text-[#9F7AEA]' />
                </div>
                <ArrowRight className='h-5 w-5 text-muted-foreground group-hover:text-purple-600 group-hover:translate-x-1 transition-all' />
              </div>
              <CardTitle className='mt-4 text-xl'>BaZi Calculator</CardTitle>
              <CardDescription className='text-base'>
                Calculate your Four Pillars and discover your ECM constitution type.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className='w-full h-11 shadow-lg hover:shadow-xl transition-all'>
                <Link href='/calculator'>Start Calculation</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='bg-card/40 backdrop-blur-md border-border hover:border-[#22d3ee]/50 transition-all duration-300 group'>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <div className='p-3 rounded-xl bg-[#FCD34D]/20'>
                  <User className='h-10 w-10 text-[#FCD34D]' />
                </div>
                <ArrowRight className='h-5 w-5 text-muted-foreground group-hover:text-pink-600 group-hover:translate-x-1 transition-all' />
              </div>
              <CardTitle className='mt-4 text-xl'>Health Profile</CardTitle>
              <CardDescription className='text-base'>
                View your personalized health recommendations and download your profile.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className='w-full h-11' variant='outline'>
                <Link href='/profile'>View Profile</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='bg-card/40 backdrop-blur-md border-border hover:border-[#22d3ee]/50 transition-all duration-300 group'>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <div className='p-3 rounded-xl bg-[#9F7AEA]/20'>
                  <History className='h-10 w-10 text-[#9F7AEA]' />
                </div>
                <ArrowRight className='h-5 w-5 text-muted-foreground group-hover:text-[#22d3ee] group-hover:translate-x-1 transition-all' />
              </div>
              <CardTitle className='mt-4'>Calculation History</CardTitle>
              <CardDescription>
                View your past calculations and saved results.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className='w-full h-11' variant='outline'>
                <Link href='/profile#history'>View History</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='bg-card/40 backdrop-blur-md border-border hover:border-[#22d3ee]/50 transition-all duration-300 group'>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <div className='p-3 rounded-xl bg-[#FCD34D]/20'>
                  <Settings className='h-10 w-10 text-[#FCD34D]' />
                </div>
                <ArrowRight className='h-5 w-5 text-muted-foreground group-hover:text-[#22d3ee] group-hover:translate-x-1 transition-all' />
              </div>
              <CardTitle className='mt-4'>Account Settings</CardTitle>
              <CardDescription>
                Manage your profile and preferences.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className='w-full h-11' variant='outline'>
                <Link href='/profile'>Manage Settings</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='bg-card/40 backdrop-blur-md border-border'>
            <CardHeader>
              <BookOpen className='h-10 w-10 text-[#22d3ee]' />
              <CardTitle className='mt-4'>Learn More</CardTitle>
              <CardDescription>
                Explore BaZi and ECM constitution medicine resources.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className='text-sm text-gray-500 font-medium'>
                Coming soon...
              </p>
            </CardContent>
          </Card>

          <Card className='bg-card/40 backdrop-blur-md border-2 border-[#9F7AEA]'>
            <CardHeader>
              <Crown className='h-10 w-10 text-[#9F7AEA]' />
              <CardTitle className='mt-4 flex items-center gap-2'>
                Subscription
                <Badge>Free</Badge>
              </CardTitle>
              <CardDescription>
                Manage your plan and billing information.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className='w-full' variant='outline'>
                <Link href='/subscription'>View Subscription</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='bg-card/40 backdrop-blur-md border-border'>
            <CardHeader>
              <ShoppingBag className='h-10 w-10 text-[#22d3ee]' />
              <CardTitle className='mt-4'>Marketplace</CardTitle>
              <CardDescription>
                Browse premium reports, guides, and courses.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className='w-full' variant='outline'>
                <Link href='/marketplace'>Browse Marketplace</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
