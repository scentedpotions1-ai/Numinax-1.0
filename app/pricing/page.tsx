import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Sparkles, Crown } from 'lucide-react'
import { PRICING_PLANS } from '@/lib/pricing'
import Link from 'next/link'

export default function PricingPage() {
  return (
    <div className='min-h-screen py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-7xl mx-auto'>
        <div className='text-center mb-16 animate-fade-in'>
          <div className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-200 text-purple-700 text-sm font-medium shadow-sm mb-6'>
            <Crown className='h-4 w-4' />
            Pricing Plans
          </div>
          <h1 className='text-4xl md:text-5xl font-bold mb-4 gradient-text'>
            Choose Your Plan
          </h1>
          <p className='text-xl text-gray-600 max-w-2xl mx-auto'>
            Unlock the full power of your BaZi analysis with personalized insights and premium features
          </p>
        </div>

        <div className='grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16 animate-slide-up'>
          {PRICING_PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={`${plan.popular ? 'border-2 border-purple-600 shadow-xl' : 'border-2'} card-hover bg-white/80 backdrop-blur`}
            >
              {plan.popular && (
                <div className='bg-gradient-to-r from-purple-600 to-pink-600 text-white text-center py-2 rounded-t-lg font-semibold flex items-center justify-center gap-2'>
                  <Sparkles className='h-4 w-4' />
                  Most Popular
                </div>
              )}
              <CardHeader>
                <CardTitle className='text-2xl'>{plan.name}</CardTitle>
                <CardDescription className='text-sm min-h-[40px]'>
                  {plan.description}
                </CardDescription>
                <div className='mt-4'>
                  <span className='text-4xl font-bold text-gray-900'>${plan.price}</span>
                  {plan.price > 0 && <span className='text-gray-500 text-lg'>/month</span>}
                </div>
              </CardHeader>
              <CardContent>
                <Button
                  className='w-full mb-6 h-11 shadow-lg hover:shadow-xl transition-all'
                  variant={plan.popular ? 'default' : 'outline'}
                  asChild
                >
                  <Link href='/signup'>
                    {plan.id === 'free' ? 'Get Started' : 'Upgrade Now'}
                  </Link>
                </Button>
                <ul className='space-y-3'>
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className='flex items-start gap-2'>
                      <Check className='h-5 w-5 text-purple-600 flex-shrink-0 mt-0.5' />
                      <span className='text-sm'>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className='bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl p-8 md:p-12 text-white text-center shadow-2xl'>
          <h2 className='text-3xl font-bold mb-4'>
            Not sure which plan is right for you?
          </h2>
          <p className='text-lg mb-6 opacity-90'>
            Try our free plan and upgrade anytime. All plans include a 7-day money-back guarantee.
          </p>
          <Button size='lg' variant='secondary' className='text-lg px-8'>
            Contact Support
          </Button>
        </div>

        <div className='mt-16 grid md:grid-cols-3 gap-8 text-center'>
          <div className='space-y-2'>
            <div className='text-5xl font-bold gradient-text'>10,000+</div>
            <p className='text-gray-600 text-lg'>Active Users</p>
          </div>
          <div className='space-y-2'>
            <div className='text-5xl font-bold gradient-text'>50,000+</div>
            <p className='text-gray-600 text-lg'>Charts Calculated</p>
          </div>
          <div className='space-y-2'>
            <div className='text-5xl font-bold gradient-text'>4.9/5</div>
            <p className='text-gray-600 text-lg'>User Rating</p>
          </div>
        </div>
      </div>
    </div>
  )
}
