'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Sparkles, Crown, Users, Loader2 } from 'lucide-react'
import { PERSONAL_PLANS } from '@/lib/pricing'
import Link from 'next/link'
import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useFoundersStatus } from '@/hooks/useFounders'
import { useTheme } from '@/providers/ThemeProvider'
import { cn } from '@/lib/utils'

export default function PricingPage() {
  const { data: foundersStatus } = useFoundersStatus();
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'yearly'>('monthly');
  const [user, setUser] = useState<any>(null);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    // Check auth status
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });
  }, [supabase]);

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
    <div className='min-h-screen bg-[var(--dashboard-bg)]'>
      <div className='max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12'>
        {/* Hero Section */}
        <header className='text-center mb-16'>
          <h1 className='text-4xl md:text-5xl font-["Playfair_Display"] font-bold text-[var(--dashboard-text-primary)] mb-4'>
            Choose Your Path
          </h1>
          <p className='text-xl text-[var(--dashboard-text-secondary)] max-w-3xl mx-auto'>
            Your constitution is the lens through which you experience life. Understand it, work with it, thrive.
          </p>
        </header>

        {/* Value Proposition Grid */}
        <div className='grid md:grid-cols-2 gap-8 mb-16 max-w-4xl mx-auto'>
          <div className='bg-[var(--dashboard-card)] border border-[var(--dashboard-card-border)] rounded-xl p-6'>
            <h3 className='text-lg font-semibold text-[var(--dashboard-text-primary)] mb-3'>
              Your constitution influences
            </h3>
            <ul className='space-y-2 text-[var(--dashboard-text-secondary)]'>
              <li className='flex items-start gap-2'>
                <span className='text-[var(--dashboard-accent)] mt-1'>→</span>
                <span>how food affects your mood</span>
              </li>
              <li className='flex items-start gap-2'>
                <span className='text-[var(--dashboard-accent)] mt-1'>→</span>
                <span>how stress accumulates</span>
              </li>
              <li className='flex items-start gap-2'>
                <span className='text-[var(--dashboard-accent)] mt-1'>→</span>
                <span>how you recover</span>
              </li>
              <li className='flex items-start gap-2'>
                <span className='text-[var(--dashboard-accent)] mt-1'>→</span>
                <span>how you relate and rest</span>
              </li>
            </ul>
          </div>

          <div className='bg-[var(--dashboard-card)] border border-[var(--dashboard-card-border)] rounded-xl p-6'>
            <h3 className='text-lg font-semibold text-[var(--dashboard-text-primary)] mb-3'>
              Membership gives you
            </h3>
            <ul className='space-y-2 text-[var(--dashboard-text-secondary)]'>
              <li className='flex items-start gap-2'>
                <Check className='h-5 w-5 text-[var(--dashboard-accent)] flex-shrink-0 mt-0.5' />
                <span>your full constitutional blueprint</span>
              </li>
              <li className='flex items-start gap-2'>
                <Check className='h-5 w-5 text-[var(--dashboard-accent)] flex-shrink-0 mt-0.5' />
                <span>monthly personalized insights</span>
              </li>
              <li className='flex items-start gap-2'>
                <Check className='h-5 w-5 text-[var(--dashboard-accent)] flex-shrink-0 mt-0.5' />
                <span>practical guidance across food, movement, lifestyle</span>
              </li>
              <li className='flex items-start gap-2'>
                <Check className='h-5 w-5 text-[var(--dashboard-accent)] flex-shrink-0 mt-0.5' />
                <span>ongoing refinement as the system evolves</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Pricing Cards - Centered Layout */}
        <div className='mb-16 space-y-6 max-w-3xl mx-auto'>
            {PERSONAL_PLANS.slice(0, 2).map((plan) => {
              const displayPrice = plan.priceYearly || plan.price;
              const isFounders = plan.id === 'founders';
              
              return (
                <Card
                  key={plan.id}
                  className={cn(
                    'bg-[var(--dashboard-card)] border transition-all duration-300 relative overflow-hidden',
                    plan.popular 
                      ? 'border-2 border-[var(--dashboard-accent)] shadow-2xl scale-[1.02]' 
                      : 'border-[var(--dashboard-card-border)] hover:border-[var(--dashboard-accent)]/50'
                  )}
                >
                  {plan.badge && (
                    <div className='absolute top-4 right-4 bg-[var(--dashboard-accent)] text-[var(--dashboard-bg)] px-3 py-1 text-xs font-bold rounded-full'>
                      {plan.badge}
                    </div>
                  )}
                  {plan.popular && (
                    <div className='bg-[var(--dashboard-accent)] text-[var(--dashboard-bg)] text-center py-3 font-semibold flex items-center justify-center gap-2 text-sm'>
                      <Sparkles className='h-4 w-4' />
                      MOST POPULAR
                    </div>
                  )}
                  <div className='p-8'>
                    <div className='flex items-start justify-between mb-6'>
                      <div>
                        <h3 className='text-2xl font-bold text-[var(--dashboard-text-primary)] mb-2'>{plan.name}</h3>
                        <p className='text-sm text-[var(--dashboard-text-secondary)]'>
                          {plan.description}
                        </p>
                      </div>
                    </div>

                    {isFounders && foundersStatus && (
                      <div className='mb-6 p-4 bg-[var(--dashboard-accent)]/10 border border-[var(--dashboard-accent)]/30 rounded-lg'>
                        <div className='flex items-center justify-between mb-2'>
                          <span className='text-sm font-semibold text-[var(--dashboard-accent)]'>
                            Only {foundersStatus.spotsRemaining} spots left
                          </span>
                          <span className='text-xs text-[var(--dashboard-text-muted)]'>
                            {foundersStatus.spotsClaimed} / {foundersStatus.totalSpots}
                          </span>
                        </div>
                        <div className='w-full bg-[var(--dashboard-card)]/50 rounded-full h-2'>
                          <div 
                            className='bg-[var(--dashboard-accent)] h-2 rounded-full transition-all duration-500'
                            style={{ width: `${foundersStatus.percentageClaimed}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className='flex items-baseline gap-2 mb-6'>
                      <span className='text-5xl font-bold text-[var(--dashboard-text-primary)]'>${displayPrice}</span>
                      <span className='text-lg text-[var(--dashboard-text-muted)]'>/ year</span>
                    </div>

                    <Button
                      onClick={() => handleSubscribe(plan.id)}
                      disabled={loadingPlan === plan.id}
                      className={cn(
                        'w-full mb-6 h-14 text-lg font-semibold transition-all',
                        plan.popular 
                          ? 'bg-[var(--dashboard-accent)] text-[var(--dashboard-bg)] hover:bg-[var(--dashboard-accent)]/90' 
                          : 'border-2 border-[var(--dashboard-accent)]/30 hover:bg-[var(--dashboard-accent)]/10 text-[var(--dashboard-text-primary)]'
                      )}
                      variant={plan.popular ? 'default' : 'outline'}
                      size='lg'
                    >
                      {loadingPlan === plan.id ? (
                        <>
                          <Loader2 className='mr-2 h-5 w-5 animate-spin' />
                          Processing...
                        </>
                      ) : (
                        <>{isFounders ? 'Secure your founder spot' : 'Get Started'}</>
                      )}
                    </Button>

                    <p className='text-xs text-center text-[var(--dashboard-text-muted)] mb-6 pb-6 border-b border-[var(--dashboard-divider)]'>
                      Cancel anytime, no questions asked
                    </p>

                    <div className='space-y-3'>
                      {plan.features.map((feature) => (
                        <div key={feature} className='flex items-start gap-3'>
                          <div className='mt-0.5 w-5 h-5 rounded-full bg-[var(--dashboard-accent)]/20 flex items-center justify-center flex-shrink-0'>
                            <Check className='h-3 w-3 text-[var(--dashboard-accent)]' />
                          </div>
                          <span className='text-sm text-[var(--dashboard-text-secondary)]'>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              );
            })}
        </div>

        {/* Incentives Section */}
        <div className='mb-16 max-w-4xl mx-auto'>
          <div className='bg-[var(--dashboard-card)] border border-[var(--dashboard-card-border)] rounded-xl p-8'>
            <h2 className='text-2xl font-bold text-[var(--dashboard-text-primary)] mb-4'>
              Member Incentives
            </h2>
            <ul className='space-y-3 text-[var(--dashboard-text-secondary)]'>
              <li className='flex items-start gap-2'>
                <span className='text-[var(--dashboard-accent)] mt-1'>→</span>
                <span>Founder access includes lifetime pricing protection.</span>
              </li>
              <li className='flex items-start gap-2'>
                <span className='text-[var(--dashboard-accent)] mt-1'>→</span>
                <span>Early access to new modules before public release.</span>
              </li>
              <li className='flex items-start gap-2'>
                <span className='text-[var(--dashboard-accent)] mt-1'>→</span>
                <span>Priority input on the next 14 sections of the platform.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* FAQ Section */}
        <div className='mb-16 max-w-4xl mx-auto'>
          <h2 className='text-3xl font-bold mb-8 text-center text-[var(--dashboard-text-primary)]'>
            Common Questions
          </h2>
          <div className='grid md:grid-cols-2 gap-6'>
            <div className='bg-[var(--dashboard-card)] border border-[var(--dashboard-card-border)] rounded-xl p-6'>
              <h3 className='font-semibold text-lg mb-3 text-[var(--dashboard-text-primary)]'>
                Which plan should I choose?
              </h3>
              <p className='text-[var(--dashboard-text-secondary)]'>
                Start with Founders ($9) or Standard ($333). Founders is limited to 500 lifetime members.
              </p>
            </div>
            <div className='bg-[var(--dashboard-card)] border border-[var(--dashboard-card-border)] rounded-xl p-6'>
              <h3 className='font-semibold text-lg mb-3 text-[var(--dashboard-text-primary)]'>
                What makes Founders special?
              </h3>
              <p className='text-[var(--dashboard-text-secondary)]'>
                Lifetime access at $9/year, exclusive benefits, and early access to new features.
              </p>
            </div>
            <div className='bg-[var(--dashboard-card)] border border-[var(--dashboard-card-border)] rounded-xl p-6'>
              <h3 className='font-semibold text-lg mb-3 text-[var(--dashboard-text-primary)]'>
                Can I cancel anytime?
              </h3>
              <p className='text-[var(--dashboard-text-secondary)]'>
                Yes. No lock-in, no penalties. Your access continues until the end of your billing period.
              </p>
            </div>
            <div className='bg-[var(--dashboard-card)] border border-[var(--dashboard-card-border)] rounded-xl p-6'>
              <h3 className='font-semibold text-lg mb-3 text-[var(--dashboard-text-primary)]'>
                How often are insights updated?
              </h3>
              <p className='text-[var(--dashboard-text-secondary)]'>
                Monthly personalized insights, plus ongoing refinements as our system evolves.
              </p>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className='bg-[var(--dashboard-card)] border-2 border-[var(--dashboard-accent)]/50 rounded-xl p-12 text-center max-w-3xl mx-auto'>
          <h2 className='text-3xl md:text-4xl font-bold mb-4 text-[var(--dashboard-text-primary)]'>
            Ready to understand your constitution?
          </h2>
          <p className='text-lg mb-8 text-[var(--dashboard-text-secondary)]'>
            Join the Numinax community today
          </p>
          <Button 
            size='lg' 
            className='text-lg px-12 py-6 h-auto bg-[var(--dashboard-accent)] text-[var(--dashboard-bg)] hover:bg-[var(--dashboard-accent)]/90'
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
                Get Started
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
