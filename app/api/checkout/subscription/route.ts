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
      apiVersion: '2025-11-17.clover',
    })
  : null;

export async function POST(request: NextRequest) {
  try {
    if (!stripe) {
      return NextResponse.json(
        { error: 'Payment system not configured' },
        { status: 503 }
      );
    }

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
    if (planId === 'founders') {
      const { data: foundersConfig } = await supabase
        .from('founders_config')
        .select('total_spots, spots_claimed, is_active')
        .eq('is_active', true)
        .single();

      if (
        !foundersConfig ||
        foundersConfig.spots_claimed >= foundersConfig.total_spots
      ) {
        return NextResponse.json(
          { error: 'Founders Circle is now full' },
          { status: 400 }
        );
      }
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
    let customerId: string | undefined;
    const { data: existingSubscription } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single();

    if (existingSubscription?.stripe_customer_id) {
      customerId = existingSubscription.stripe_customer_id;
    } else {
      const customer = await stripe.customers.create({
        email: profile?.email || user.email!,
        name: profile?.full_name || undefined,
        metadata: {
          user_id: user.id,
        },
      });
      customerId = customer.id;
    }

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
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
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
