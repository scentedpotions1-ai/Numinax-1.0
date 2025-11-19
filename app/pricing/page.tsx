import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Sparkles, Crown } from 'lucide-react'
import { PRICING_PLANS } from '@/lib/pricing'
import Link from 'next/link'

export default function PricingPage() {
  return (
    <div className='relative min-h-screen py-8 px-6 overflow-hidden'>
      <div className='max-w-7xl mx-auto relative z-10'>
        <div className='text-center mb-16'>
          <Badge 
            variant="outline" 
            className='mb-6 px-4 py-2 text-sm border-[#22d3ee]/30 bg-[#22d3ee]/5 text-[#22d3ee] hover:bg-[#22d3ee]/10 transition-colors'
          >
            <Crown className='mr-2 h-4 w-4' />
            Pricing Plans
          </Badge>
          <h1 className='text-5xl md:text-6xl font-["Playfair_Display"] font-bold mb-6 bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
            Choose Your Plan
          </h1>
          <p className='text-xl text-foreground/70 max-w-2xl mx-auto'>
            Unlock the full power of your BaZi analysis with personalized insights and premium features
          </p>
        </div>

        <div className='grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16'>
          {PRICING_PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={`${plan.popular ? 'border-2 border-[#22d3ee] shadow-2xl shadow-[#22d3ee]/20' : ''} bg-card/40 backdrop-blur-md border-border hover:border-[#22d3ee]/50 transition-all duration-300`}
            >
              {plan.popular && (
                <div className='bg-gradient-to-r from-[#22d3ee] to-[#9F7AEA] text-[#0B0E1A] text-center py-2 rounded-t-lg font-semibold flex items-center justify-center gap-2'>
                  <Sparkles className='h-4 w-4' />
                  Most Popular
                </div>
              )}
              <CardHeader>
                <CardTitle className='text-2xl text-foreground'>{plan.name}</CardTitle>
                <CardDescription className='text-sm min-h-[40px] text-muted-foreground'>
                  {plan.description}
                </CardDescription>
                <div className='mt-4'>
                  <span className='text-4xl font-bold text-foreground'>${plan.price}</span>
                  {plan.price > 0 && <span className='text-muted-foreground text-lg'>/month</span>}
                </div>
              </CardHeader>
              <CardContent>
                <Button
                  className={`w-full mb-6 h-11 transition-all ${plan.popular ? 'bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90' : 'border border-[#22d3ee]/30 hover:bg-[#22d3ee]/10 text-foreground'}`}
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
                      <Check className='h-5 w-5 text-[#22d3ee] flex-shrink-0 mt-0.5' />
                      <span className='text-sm text-foreground/80'>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className='bg-gradient-to-r from-[#22d3ee]/20 to-[#9F7AEA]/20 backdrop-blur-md border border-[#22d3ee]/30 rounded-3xl p-8 md:p-12 text-center'>
          <h2 className='text-3xl font-bold mb-4 text-foreground'>
            Not sure which plan is right for you?
          </h2>
          <p className='text-lg mb-6 text-foreground/70'>
            Try our free plan and upgrade anytime. All plans include a 7-day money-back guarantee.
          </p>
          <Button size='lg' className='text-lg px-8 bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90'>
            Contact Support
          </Button>
        </div>

        <div className='mt-16 grid md:grid-cols-3 gap-8 text-center'>
          <div className='space-y-2'>
            <div className='text-5xl font-bold bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>10,000+</div>
            <p className='text-foreground/70 text-lg'>Active Users</p>
          </div>
          <div className='space-y-2'>
            <div className='text-5xl font-bold bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>50,000+</div>
            <p className='text-foreground/70 text-lg'>Charts Calculated</p>
          </div>
          <div className='space-y-2'>
            <div className='text-5xl font-bold bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>4.9/5</div>
            <p className='text-foreground/70 text-lg'>User Rating</p>
          </div>
        </div>
      </div>
    </div>
  )
}
