import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@/lib/supabase/server';
import { ALL_PLANS } from '@/lib/pricing';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  console.warn('⚠️ STRIPE_SECRET_KEY not configured');
}

const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, {
      apiVersion: '2026-01-28.clover',
    })
  : null;

async function validateFoundersAvailability(supabase: any, planId: string) {
  if (planId !== 'founders') return null;
  
  // Use SQL function to get current status
  const { data, error } = await supabase.rpc('get_founders_status');
  
  if (error) {
    console.error('Error checking founders status:', error);
    return { error: 'Failed to verify Founders Circle availability', status: 500 };
  }

  if (!data || data.length === 0) {
    return { error: 'Founders Circle program not configured', status: 500 };
  }

  const status = data[0];

  // Check if expired
  if (status.is_expired) {
    return { error: 'Founders Circle offer has expired', status: 400 };
  }

  // Check if sold out
  if (status.is_sold_out) {
    return { error: 'Founders Circle is now full', status: 400 };
  }

  // Check if inactive
  if (!status.is_active) {
    return { error: 'Founders Circle is not currently available', status: 400 };
  }
  
  return null;
}

async function getOrCreateStripeCustomer(stripe: Stripe, supabase: any, user: any, profile: any) {
  const { data: existingSubscription } = await supabase
    .from('subscriptions')
    .select('stripe_customer_id')
    .eq('user_id', user.id)
    .single();

  if (existingSubscription?.stripe_customer_id) {
    return existingSubscription.stripe_customer_id;
  }
  
  const customer = await stripe.customers.create({
    email: profile?.email || user.email!,
    name: profile?.full_name || undefined,
    metadata: {
      user_id: user.id,
    },
  });
  
  return customer.id;
}

export async function POST(request: NextRequest) {
  try {
    if (!stripe) {
      return NextResponse.json(
        { error: 'Payment system not configured' },
        { status: 503 }
      );
    }

    // Get base URL from request headers or environment
    const origin = request.headers.get('origin') || request.headers.get('referer')?.split('/').slice(0, 3).join('/') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const supabase = await createClient();

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { planId, interval } = body;

    if (!planId || !interval) {
      return NextResponse.json(
        { error: 'Plan ID and interval are required' },
        { status: 400 }
      );
    }

    // Find the plan
    const plan = ALL_PLANS.find((p) => p.id === planId);
    if (!plan) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    // Check if trying to subscribe to founders and spots available
    const foundersError = await validateFoundersAvailability(supabase, planId);
    if (foundersError) {
      return NextResponse.json({ error: foundersError.error }, { status: foundersError.status });
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('email, full_name, is_founder')
      .eq('id', user.id)
      .single();

    // Calculate price (apply founder discount if applicable)
    let priceId =
      interval === 'yearly' ? plan.stripePriceIdYearly : plan.stripePriceIdMonthly;
    let finalPrice = interval === 'yearly' ? plan.priceYearly : plan.price;

    // Apply founder discount for practitioner plans
    if (profile?.is_founder && plan.category === 'practitioner' && finalPrice) {
      finalPrice = Math.round(finalPrice * 0.6 * 100) / 100; // 40% discount
    }

    // Create or retrieve Stripe customer
    const customerId = await getOrCreateStripeCustomer(stripe, supabase, user, profile);

    // Create Checkout Session for subscription
    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        priceId
          ? {
              price: priceId,
              quantity: 1,
            }
          : {
              price_data: {
                currency: 'usd',
                product_data: {
                  name: plan.name,
                  description: plan.description,
                },
                unit_amount: Math.round(finalPrice! * 100),
                recurring: {
                  interval: interval === 'yearly' ? 'year' : 'month',
                },
              },
              quantity: 1,
            },
      ],
      success_url: `${origin}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing`,
      metadata: {
        user_id: user.id,
        plan_id: planId,
        interval: interval,
      },
      subscription_data: {
        metadata: {
          user_id: user.id,
          plan_id: planId,
        },
      },
    };

    // Add trial period for founders
    if (planId === 'founders') {
      sessionParams.subscription_data!.trial_period_days = 7;
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (error: any) {
    console.error('Subscription checkout error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create subscription checkout' },
      { status: 500 }
    );
  }
}
