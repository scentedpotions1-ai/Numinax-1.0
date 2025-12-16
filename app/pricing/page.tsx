'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Sparkles, Crown, Users, TrendingUp, Zap, MessageCircle, Loader2 } from 'lucide-react'
import { PERSONAL_PLANS, PRACTITIONER_PLANS } from '@/lib/pricing'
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
        <div className='text-center mb-16'>
          <Badge 
            variant="outline" 
            className='mb-6 px-4 py-2 text-sm border-[#22d3ee]/30 bg-[#22d3ee]/5 text-[#22d3ee] hover:bg-[#22d3ee]/10 transition-colors'
          >
            <Crown className='mr-2 h-4 w-4' />
            Two Clear Paths
          </Badge>
          <h1 className='text-5xl md:text-7xl font-["Playfair_Display"] font-bold mb-6 bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
            Choose Your Path
          </h1>
          <p className='text-xl md:text-2xl text-foreground/70 max-w-3xl mx-auto'>
            Numinax launches with two ways to join — for individuals and for practitioners.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className='flex justify-center mb-12'>
          <div className='bg-card/40 backdrop-blur-md border border-[#22d3ee]/30 rounded-full p-1 inline-flex'>
            <button
              onClick={() => setBillingInterval('monthly')}
              className={`px-6 py-2 rounded-full transition-all ${
                billingInterval === 'monthly'
                  ? 'bg-[#22d3ee] text-[#0B0E1A] font-semibold'
                  : 'text-foreground/70 hover:text-foreground'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingInterval('yearly')}
              className={`px-6 py-2 rounded-full transition-all ${
                billingInterval === 'yearly'
                  ? 'bg-[#22d3ee] text-[#0B0E1A] font-semibold'
                  : 'text-foreground/70 hover:text-foreground'
              }`}
            >
              Yearly <span className='ml-1 text-[#FCD34D]'>Save 17%</span>
            </button>
          </div>
        </div>

        {/* Personal Membership Section */}
        <div className='mb-20'>
          <div className='text-center mb-10'>
            <h2 className='text-4xl font-bold mb-4 bg-gradient-to-r from-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent'>
              Personal Membership
            </h2>
            <p className='text-lg text-foreground/70'>For individuals seeking personal transformation</p>
          </div>

          <div className='grid md:grid-cols-3 gap-8'>
            {PERSONAL_PLANS.map((plan) => {
              const displayPrice = billingInterval === 'yearly' ? plan.priceYearly : plan.price;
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
                      <span className='text-muted-foreground text-lg'>
                        /{billingInterval === 'yearly' ? 'year' : 'month'}
                      </span>
                      {billingInterval === 'yearly' && (
                        <div className='text-sm text-[#22d3ee] mt-1'>
                          ${Math.round((plan.priceYearly! / 12) * 100) / 100}/mo billed annually
                        </div>
                      )}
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
                        <>{isFounders ? 'Claim Your Founder Spot →' : 'Get Started →'}</>
                      )}
                    </Button>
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

        {/* Practitioner Licensing Section */}
        <div className='mb-16'>
          <div className='text-center mb-10'>
            <h2 className='text-4xl font-bold mb-4 bg-gradient-to-r from-[#FCD34D] to-[#22d3ee] bg-clip-text text-transparent'>
              Practitioner Licensing
            </h2>
            <p className='text-lg text-foreground/70'>Professional tools for healers and practitioners</p>
            <div className='mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#FCD34D]/10 border border-[#FCD34D]/30 rounded-full'>
              <Sparkles className='h-4 w-4 text-[#FCD34D]' />
              <span className='text-sm font-semibold text-[#FCD34D]'>
                All 500 Founders get 50-70% off any practitioner plan for life
              </span>
            </div>
          </div>

          <div className='grid md:grid-cols-3 gap-8'>
            {PRACTITIONER_PLANS.map((plan) => {
              let displayPrice: string | number = plan.price
              if (plan.price === 0) {
                displayPrice = 'Custom'
              } else if (billingInterval === 'yearly' && plan.priceYearly) {
                displayPrice = plan.priceYearly
              }
              const isEnterprise = plan.id === 'enterprise';
              
              return (
                <Card
                  key={plan.id}
                  className={`${
                    plan.popular 
                      ? 'border-2 border-[#9F7AEA] shadow-2xl shadow-[#9F7AEA]/20 scale-105' 
                      : 'border border-[#22d3ee]/30'
                  } bg-card/40 backdrop-blur-md hover:border-[#9F7AEA]/50 transition-all duration-300`}
                >
                  {plan.popular && (
                    <div className='bg-gradient-to-r from-[#9F7AEA] to-[#22d3ee] text-white text-center py-2 font-semibold flex items-center justify-center gap-2'>
                      <TrendingUp className='h-4 w-4' />
                      BEST FOR CLINICS
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className='text-2xl text-foreground flex items-center gap-2'>
                      {plan.name}
                      {isEnterprise && <Zap className='h-5 w-5 text-[#FCD34D]' />}
                    </CardTitle>
                    <CardDescription className='text-sm min-h-[45px] text-muted-foreground'>
                      {plan.description}
                    </CardDescription>
                    <div className='mt-4'>
                      {isEnterprise ? (
                        <div>
                          <span className='text-4xl font-bold text-foreground'>Custom</span>
                          <span className='text-muted-foreground text-lg ml-2'>pricing</span>
                        </div>
                      ) : (
                        <>
                          <span className='text-5xl font-bold text-foreground'>${displayPrice}</span>
                          <span className='text-muted-foreground text-lg'>
                            /{billingInterval === 'yearly' ? 'year' : 'month'}
                          </span>
                          {billingInterval === 'yearly' && plan.priceYearly && (
                            <div className='text-sm text-[#22d3ee] mt-1'>
                              ${Math.round((plan.priceYearly / 12) * 100) / 100}/mo billed annually
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      let buttonClassName = 'w-full mb-6 h-12 text-base font-semibold transition-all ';
                      if (isEnterprise) {
                        buttonClassName += 'bg-gradient-to-r from-[#FCD34D] to-[#9F7AEA] text-[#0B0E1A] hover:opacity-90 shadow-lg';
                      } else if (plan.popular) {
                        buttonClassName += 'bg-[#9F7AEA] text-white hover:bg-[#9F7AEA]/90 shadow-lg shadow-[#9F7AEA]/30';
                      } else {
                        buttonClassName += 'border-2 border-[#22d3ee]/30 hover:bg-[#22d3ee]/10 text-foreground';
                      }
                      return (
                        <Button
                          className={buttonClassName}
                          variant={isEnterprise || plan.popular ? 'default' : 'outline'}
                          onClick={() => handleSubscribe(plan.id, isEnterprise)}
                          disabled={loadingPlan === plan.id}
                        >
                          {loadingPlan === plan.id ? (
                            <>
                              <Loader2 className='h-4 w-4 animate-spin mr-2' />
                              Processing...
                            </>
                          ) : (
                            <>{isEnterprise ? 'Contact Sales →' : 'Get Started →'}</>
                          )}
                        </Button>
                      );
                    })()}
                    <ul className='space-y-3'>
                      {plan.features.map((feature) => (
                        <li key={feature} className='flex items-start gap-2'>
                          <Check className='h-5 w-5 text-[#9F7AEA] flex-shrink-0 mt-0.5' />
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
                I'm an individual — which should I choose?
              </h3>
              <p className='text-foreground/70'>
                Start with Founders ($9) or Personal Standard ($37). Add Personal Premium ($331) only if you want direct 1-on-1 time with the founder.
              </p>
            </div>
            <div>
              <h3 className='font-semibold text-lg mb-2 text-[#22d3ee]'>
                I'm a practitioner — can I use the personal plan for clients?
              </h3>
              <p className='text-foreground/70'>
                No — professional use requires a practitioner license (unlimited client reports, white-label, liability coverage).
              </p>
            </div>
            <div>
              <h3 className='font-semibold text-lg mb-2 text-[#22d3ee]'>
                What about practitioner access?
              </h3>
              <p className='text-foreground/70'>
                Every Founder receives a permanent 50-70% discount on future practitioner licensing (so $89-$99/mo instead of $179-$331). Standard members will pay full practitioner rates when Praxis launches.
              </p>
            </div>
            <div>
              <h3 className='font-semibold text-lg mb-2 text-[#22d3ee]'>
                Why not free for Founders?
              </h3>
              <p className='text-foreground/70'>
                Running unlimited client reports has real server and liability costs. The massive discount still makes Founders the most rewarded group in Numinax history.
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
          </div>
        </div>

        {/* Final CTA */}
        <div className='bg-gradient-to-r from-[#FCD34D]/20 via-[#9F7AEA]/20 to-[#22d3ee]/20 backdrop-blur-md border-2 border-[#FCD34D]/30 rounded-3xl p-8 md:p-16 text-center'>
          <Users className='h-16 w-16 text-[#FCD34D] mx-auto mb-6' />
          <h2 className='text-4xl md:text-5xl font-bold mb-6 text-foreground'>
            Whether you're healing yourself or healing others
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
            <Button 
              size='lg' 
              variant='outline'
              className='text-lg px-12 py-6 h-auto border-2 border-[#22d3ee]/30 hover:bg-[#22d3ee]/10'
              asChild
            >
              <Link href='/contact'>
                <MessageCircle className='mr-2 h-5 w-5' />
                Talk to Sales
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
