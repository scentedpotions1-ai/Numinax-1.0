import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, Compass, Target, MapPin, ArrowRight, Shield, Zap, Users, Star } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className='min-h-screen'>
      {/* Hero Section */}
      <div className='relative overflow-hidden'>
        <div className='absolute inset-0 bg-gradient-to-br from-purple-600/10 via-pink-600/10 to-orange-600/10 pointer-events-none' />
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative'>
          <div className='text-center space-y-8 animate-fade-in'>
            <div className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-200 text-purple-700 text-sm font-medium shadow-sm'>
              <Sparkles className='h-4 w-4' />
              Discover Your Cosmic Blueprint
            </div>
            
            <h1 className='text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight'>
              <span className='gradient-text'>
                Numinax
              </span>
            </h1>
            
            <p className='text-2xl md:text-3xl text-gray-700 max-w-3xl mx-auto leading-relaxed font-medium'>
              Where Stars Become Biology
            </p>

            <p className='text-lg md:text-xl text-gray-600 max-w-2xl mx-auto'>
              Unlock the secrets of your <span className='font-semibold text-purple-600'>Eight Constitution Medicine</span> type through precise <span className='font-semibold text-pink-600'>BaZi Four Pillars</span> analysis.
            </p>

            <div className='flex flex-wrap justify-center gap-4 pt-6'>
              {user ? (
                <>
                  <Button size='lg' className='text-lg px-8 shadow-lg hover:shadow-xl transition-all' asChild>
                    <Link href='/calculator'>
                      Go to Calculator
                      <ArrowRight className='ml-2 h-5 w-5' />
                    </Link>
                  </Button>
                  <Button size='lg' variant='outline' className='text-lg px-8 border-2' asChild>
                    <Link href='/dashboard'>Dashboard</Link>
                  </Button>
                </>
              ) : (
                <Button size='lg' className='text-lg px-10 py-6 shadow-2xl hover:shadow-3xl transition-all animate-pulse' asChild>
                  <Link href='/signup'>
                    Get Started - Discover Your Constitution
                    <ArrowRight className='ml-2 h-5 w-5' />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mission Statement */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16'>
        <div className='max-w-4xl mx-auto text-center'>
          <p className='text-lg md:text-xl text-gray-700 leading-relaxed'>
            Numinax is the parent intelligence platform that decodes your natal chart as a fixed constitutional genome, then deploys hyper-personalized epigenetic protocols across physical, mental, emotional, and spiritual health — for <span className='font-semibold text-purple-600'>radical life extension</span> and <span className='font-semibold text-pink-600'>daily optimization</span>.
          </p>
        </div>
      </div>

      {/* Features Section */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20'>
        <div className='grid md:grid-cols-3 gap-8 animate-slide-up'>
          <Card className='border-2 card-hover bg-white/80 backdrop-blur'>
            <CardHeader>
              <div className='mb-4 inline-flex p-3 rounded-xl bg-gradient-to-br from-purple-100 to-purple-200'>
                <Compass className='h-8 w-8 text-purple-600' />
              </div>
              <CardTitle className='text-xl'>Four Pillars Analysis</CardTitle>
              <CardDescription className='text-base'>
                Calculate your birth chart based on year, month, day, and hour pillars with precise solar time adjustments and DST handling.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className='border-2 card-hover bg-white/80 backdrop-blur'>
            <CardHeader>
              <div className='mb-4 inline-flex p-3 rounded-xl bg-gradient-to-br from-pink-100 to-pink-200'>
                <Target className='h-8 w-8 text-pink-600' />
              </div>
              <CardTitle className='text-xl'>ECM Constitution</CardTitle>
              <CardDescription className='text-base'>
                Discover your constitutional type through Eight Constitution Medicine analysis with detailed elemental balance insights.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className='border-2 card-hover bg-white/80 backdrop-blur'>
            <CardHeader>
              <div className='mb-4 inline-flex p-3 rounded-xl bg-gradient-to-br from-orange-100 to-orange-200'>
                <MapPin className='h-8 w-8 text-orange-600' />
              </div>
              <CardTitle className='text-xl'>Precise Location</CardTitle>
              <CardDescription className='text-base'>
                Automatic geocoding and timezone detection ensures accurate calculations based on your exact birth location.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* Trust Section */}
      <div className='bg-white/50 backdrop-blur py-20'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='grid md:grid-cols-4 gap-8 text-center'>
            <div className='space-y-2'>
              <Shield className='h-10 w-10 text-purple-600 mx-auto' />
              <div className='text-3xl font-bold text-gray-900'>Verified</div>
              <p className='text-gray-600'>Methodology</p>
            </div>
            <div className='space-y-2'>
              <Zap className='h-10 w-10 text-pink-600 mx-auto' />
              <div className='text-3xl font-bold text-gray-900'>Instant</div>
              <p className='text-gray-600'>Results</p>
            </div>
            <div className='space-y-2'>
              <Users className='h-10 w-10 text-orange-600 mx-auto' />
              <div className='text-3xl font-bold text-gray-900'>10K+</div>
              <p className='text-gray-600'>Users</p>
            </div>
            <div className='space-y-2'>
              <Star className='h-10 w-10 text-yellow-600 mx-auto' />
              <div className='text-3xl font-bold text-gray-900'>4.9/5</div>
              <p className='text-gray-600'>Rating</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20'>
        <div className='bg-gradient-to-r from-purple-600 via-purple-700 to-pink-600 rounded-3xl p-12 text-center text-white shadow-2xl'>
          <h2 className='text-3xl md:text-4xl font-bold mb-4'>
            Ready to discover your constitution?
          </h2>
          <p className='text-xl mb-8 opacity-90'>
            Join thousands who have unlocked their cosmic blueprint
          </p>
          <div className='flex flex-wrap justify-center gap-4'>
            <Button size='lg' variant='secondary' className='text-lg px-8' asChild>
              <Link href='/signup'>
                Get Started Free
                <ArrowRight className='ml-2 h-5 w-5' />
              </Link>
            </Button>
            <Button size='lg' variant='outline' className='text-lg px-8 bg-white/10 border-white/30 text-white hover:bg-white/20' asChild>
              <Link href='/pricing'>View Pricing</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
