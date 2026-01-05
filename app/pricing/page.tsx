'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Sparkles, Crown, Users, Loader2 } from 'lucide-react'
import { PERSONAL_PLANS } from '@/lib/pricing'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useFoundersStatus } from '@/hooks/useFounders'

export default function PricingPage() {
  const { data: foundersStatus } = useFoundersStatus();
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'yearly'>('monthly');
  const [user, setUser] = useState<any>(null);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Check auth status
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });
  }, []);

  const handleSubscribe = async (planId: string, isEnterprise: boolean = false) => {
    // If enterprise, go to contact page
    if (isEnterprise) {
      router.push('/contact');
      return;
    }

    // If not logged in, redirect to signup with return URL
    if (!user) {
      router.push(`/signup?redirect=/pricing&plan=${planId}&interval=${billingInterval}`);
      return;
    }

    // If logged in, create checkout session
    setLoadingPlan(planId);
    try {
      const response = await fetch('/api/checkout/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId,
          interval: billingInterval,
        }),
      });

      const data = await response.json();

      if (response.ok && data.url) {
        // Redirect to Stripe checkout
        globalThis.location.href = data.url;
      } else {
        console.error('Failed to create checkout session:', data.error);
        alert(data.error || 'Failed to start checkout. Please try again.');
        setLoadingPlan(null);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('An error occurred. Please try again.');
      setLoadingPlan(null);
    }
  };

  return (
    <div className='relative min-h-screen py-12 px-6 overflow-hidden'>
      <div className='max-w-7xl mx-auto relative z-10'>
        {/* Hero Section */}
        <div className='text-center mb-16 space-y-6'>
          <h1 className='text-4xl md:text-6xl font-["Playfair_Display"] font-bold mb-6 bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
            Go deeper—at your own pace
          </h1>
          
          <div className='max-w-2xl mx-auto space-y-6'>
            <p className='text-lg text-foreground/80'>
              Your constitution influences:
            </p>
            <ul className='text-base text-foreground/70 space-y-2 text-left max-w-lg mx-auto'>
              <li>• how food affects your mood</li>
              <li>• how stress accumulates</li>
              <li>• how you recover</li>
              <li>• how you relate and rest</li>
            </ul>
            
            <div className='pt-4 space-y-3'>
              <p className='text-lg font-semibold text-foreground/90'>Membership gives you:</p>
              <ul className='text-base text-foreground/70 space-y-2 text-left max-w-lg mx-auto'>
                <li>• your full constitutional blueprint</li>
                <li>• monthly personalized insights</li>
                <li>• practical guidance across food, movement, and lifestyle</li>
                <li>• access to constitution-based insight pools</li>
                <li>• ongoing refinement as the system evolves</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Personal Membership Section */}
        <div className='mb-20'>
          <div className='grid md:grid-cols-2 gap-8 max-w-4xl mx-auto'>
            {PERSONAL_PLANS.slice(0, 2).map((plan) => {
              const displayPrice = plan.priceYearly || plan.price;
              const isFounders = plan.id === 'founders';
              
              return (
                <Card
                  key={plan.id}
                  className={`${
                    plan.popular 
                      ? 'border-2 border-[#FCD34D] shadow-2xl shadow-[#FCD34D]/20 scale-105' 
                      : 'border border-[#22d3ee]/30'
                  } bg-card/40 backdrop-blur-md hover:border-[#22d3ee]/50 transition-all duration-300 relative overflow-hidden`}
                >
                  {plan.badge && (
                    <div className='absolute top-0 right-0 bg-gradient-to-br from-[#FCD34D] to-[#9F7AEA] text-[#0B0E1A] px-4 py-1 text-xs font-bold rounded-bl-lg'>
                      {plan.badge}
                    </div>
                  )}
                  {plan.popular && (
                    <div className='bg-gradient-to-r from-[#FCD34D] to-[#9F7AEA] text-[#0B0E1A] text-center py-2 font-semibold flex items-center justify-center gap-2'>
                      <Sparkles className='h-4 w-4' />
                      MOST POPULAR
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className='text-2xl text-foreground'>{plan.name}</CardTitle>
                    <CardDescription className='text-sm min-h-[45px] text-muted-foreground'>
                      {plan.description}
                    </CardDescription>
                    {isFounders && foundersStatus && (
                      <div className='mt-3 p-3 bg-[#FCD34D]/10 border border-[#FCD34D]/30 rounded-lg'>
                        <div className='flex items-center justify-between mb-2'>
                          <span className='text-sm font-semibold text-[#FCD34D]'>
                            {foundersStatus.spotsRemaining} spots remaining
                          </span>
                          <span className='text-xs text-muted-foreground'>
                            {foundersStatus.spotsClaimed} / {foundersStatus.totalSpots}
                          </span>
                        </div>
                        <div className='w-full bg-card/50 rounded-full h-2'>
                          <div 
                            className='bg-gradient-to-r from-[#FCD34D] to-[#9F7AEA] h-2 rounded-full transition-all duration-500'
                            style={{ width: `${foundersStatus.percentageClaimed}%` }}
                          />
                        </div>
                      </div>
                    )}
                    <div className='mt-4'>
                      <span className='text-5xl font-bold text-foreground'>${displayPrice}</span>
                      <span className='text-muted-foreground text-lg'> / year</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={() => handleSubscribe(plan.id)}
                      disabled={loadingPlan === plan.id}
                      className={`w-full mb-6 h-12 text-base font-semibold transition-all ${
                        plan.popular 
                          ? 'bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90 shadow-lg shadow-[#FCD34D]/30' 
                          : 'border-2 border-[#22d3ee]/30 hover:bg-[#22d3ee]/10 text-foreground'
                      }`}
                      variant={plan.popular ? 'default' : 'outline'}
                    >
                      {loadingPlan === plan.id ? (
                        <>
                          <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                          Loading...
                        </>
                      ) : (
                        <>{isFounders ? 'Become a Member' : 'Become a Member'}</>
                      )}
                    </Button>
                    <p className='text-xs text-center text-muted-foreground mb-4'>
                      You can cancel anytime. No lock-in.
                    </p>
                    <ul className='space-y-3'>
                      {plan.features.map((feature) => (
                        <li key={feature} className='flex items-start gap-2'>
                          <Check className='h-5 w-5 text-[#22d3ee] flex-shrink-0 mt-0.5' />
                          <span className='text-sm text-foreground/80'>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* FAQ Section */}
        <div className='mb-16 bg-gradient-to-br from-[#22d3ee]/10 to-[#9F7AEA]/10 backdrop-blur-md border border-[#22d3ee]/30 rounded-3xl p-8 md:p-12'>
          <h2 className='text-3xl font-bold mb-8 text-center text-foreground'>
            Frequently Asked Questions
          </h2>
          <div className='grid md:grid-cols-2 gap-6 max-w-5xl mx-auto'>
            <div>
              <h3 className='font-semibold text-lg mb-2 text-[#22d3ee]'>
                Which plan should I choose?
              </h3>
              <p className='text-foreground/70'>
                Start with Founders ($9) or Personal Standard ($37). Add Personal Premium ($331) only if you want direct 1-on-1 time with the founder.
              </p>
            </div>
            <div>
              <h3 className='font-semibold text-lg mb-2 text-[#22d3ee]'>
                What makes Founders special?
              </h3>
              <p className='text-foreground/70'>
                Founders get lifetime access at $9/year, plus exclusive benefits and early access to new features. Limited to 500 spots total.
              </p>
            </div>
            <div>
              <h3 className='font-semibold text-lg mb-2 text-[#22d3ee]'>
                Will prices ever increase?
              </h3>
              <p className='text-foreground/70'>
                Founders are locked for life. All other prices are current and may adjust as features expand.
              </p>
            </div>
            <div>
              <h3 className='font-semibold text-lg mb-2 text-[#22d3ee]'>
                Can I upgrade/downgrade later?
              </h3>
              <p className='text-foreground/70'>
                Yes, instantly. Your billing will be prorated automatically.
              </p>
            </div>
            <div>
              <h3 className='font-semibold text-lg mb-2 text-[#22d3ee]'>
                What if I want to cancel?
              </h3>
              <p className='text-foreground/70'>
                You can cancel anytime. No lock-in, no penalties. Your access continues until the end of your billing period.
              </p>
            </div>
            <div>
              <h3 className='font-semibold text-lg mb-2 text-[#22d3ee]'>
                How often are insights updated?
              </h3>
              <p className='text-foreground/70'>
                Monthly personalized insights, plus ongoing refinements as our system evolves with new research and understanding.
              </p>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className='bg-gradient-to-r from-[#FCD34D]/20 via-[#9F7AEA]/20 to-[#22d3ee]/20 backdrop-blur-md border-2 border-[#FCD34D]/30 rounded-3xl p-8 md:p-16 text-center'>
          <Users className='h-16 w-16 text-[#FCD34D] mx-auto mb-6' />
          <h2 className='text-4xl md:text-5xl font-bold mb-6 text-foreground'>
            Your journey to constitutional awareness starts here
          </h2>
          <p className='text-xl md:text-2xl mb-8 text-foreground/70 max-w-3xl mx-auto'>
            Numinax is ready. Day one access starts now.
          </p>
          <div className='flex flex-col sm:flex-row gap-4 justify-center'>
            <Button 
              size='lg' 
              className='text-lg px-12 py-6 h-auto bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90 shadow-2xl shadow-[#FCD34D]/30'
              onClick={() => handleSubscribe('founders')}
              disabled={loadingPlan === 'founders'}
            >
              {loadingPlan === 'founders' ? (
                <>
                  <Loader2 className='h-5 w-5 animate-spin mr-2' />
                  Processing...
                </>
              ) : (
                <>
                  <Crown className='mr-2 h-5 w-5' />
                  Claim Founder Spot
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
