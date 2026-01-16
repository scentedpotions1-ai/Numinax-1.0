import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'

const stripeSecretKey = process.env.STRIPE_SECRET_KEY
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

if (!stripeSecretKey) {
  console.warn('⚠️ STRIPE_SECRET_KEY not configured')
}

if (!webhookSecret) {
  console.warn('⚠️ STRIPE_WEBHOOK_SECRET not configured')
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, {
  apiVersion: '2025-11-17.clover',
}) : null

export async function POST(request: Request) {
  try {
    if (!stripe || !webhookSecret) {
      return NextResponse.json(
        { error: 'Webhook not configured' },
        { status: 503 }
      )
    }

    const body = await request.text()
    const headersList = await headers()
    const signature = headersList.get('stripe-signature')

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    // Verify webhook signature
    let event: Stripe.Event
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object
        if (session.mode === 'subscription') {
          await handleSubscriptionCheckout(session)
        } else {
          await handleCheckoutSessionCompleted(session)
        }
        break
      }

      case 'checkout.session.async_payment_succeeded':
        await handleCheckoutSessionCompleted(event.data.object)
        break

      case 'checkout.session.async_payment_failed':
        await handleCheckoutSessionFailed(event.data.object)
        break

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object)
        break

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object)
        break

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: error.message || 'Webhook handler failed' },
      { status: 500 }
    )
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  if (!stripe) {
    console.error('Stripe not initialized')
    return
  }

  const supabase = await createClient()
  const userId = session.metadata?.user_id

  if (!userId) {
    console.error('No user_id in session metadata')
    return
  }

  // Retrieve the full session with line items
  const fullSession = await stripe.checkout.sessions.retrieve(session.id, {
    expand: ['line_items', 'line_items.data.price.product'],
  })

  // Get cart items to map to products
  const { data: cartItems } = await supabase
    .from('cart_items')
    .select(`
      id,
      product_id,
      quantity,
      marketplace_products!inner (
        id,
        name,
        description,
        price,
        product_type
      )
    `)
    .eq('user_id', userId)

  if (!cartItems || cartItems.length === 0) {
    console.log('No cart items found for user:', userId)
    return
  }

  // Use fullSession to create orders
  console.log('Processing order for session:', fullSession.id)

  // Transform cart items for order
  const orderItems = cartItems.map((item: any) => {
    const product = Array.isArray(item.marketplace_products) 
      ? item.marketplace_products[0] 
      : item.marketplace_products
    
    return {
      product_id: item.product_id,
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: item.quantity,
      product_type: product.product_type,
    }
  })

  // Generate order number
  const orderNumber = `ORD-${Date.now()}`

  // Create order
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: userId,
      order_number: orderNumber,
      total_amount: session.amount_total ? session.amount_total / 100 : 0,
      currency: session.currency || 'usd',
      status: 'paid',
      stripe_payment_intent_id: session.payment_intent as string,
      stripe_checkout_session_id: session.id,
      stripe_customer_id: session.customer as string,
      billing_details: {
        name: session.customer_details?.name,
        email: session.customer_details?.email,
        address: session.customer_details?.address,
      },
      items: orderItems,
      paid_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (orderError) {
    console.error('Failed to create order:', orderError)
    return
  }

  // Create purchase records
  const purchases = orderItems.map((item: any) => ({
    user_id: userId,
    order_id: order.id,
    product_id: item.product_id,
    amount_paid: item.price * item.quantity,
  }))

  const { error: purchasesError } = await supabase
    .from('purchases')
    .insert(purchases)

  if (purchasesError) {
    console.error('Failed to create purchases:', purchasesError)
  }

  // Clear cart
  const { error: clearCartError } = await supabase
    .from('cart_items')
    .delete()
    .eq('user_id', userId)

  if (clearCartError) {
    console.error('Failed to clear cart:', clearCartError)
  }

  console.log(`Order ${orderNumber} created successfully for user ${userId}`)
}

async function handleCheckoutSessionFailed(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.user_id
  
  if (!userId) {
    console.error('No user_id in session metadata')
    return
  }

  console.log(`Payment failed for user ${userId}, session ${session.id}`)
  
  // You could send an email to the customer here
  // or update order status if you created a pending order
}

async function handleSubscriptionCheckout(session: Stripe.Checkout.Session) {
  if (!stripe) {
    console.error('Stripe not initialized')
    return
  }

  const supabase = await createClient()
  const userId = session.metadata?.user_id
  const planId = session.metadata?.plan_id

  if (!userId || !planId) {
    console.error('Missing user_id or plan_id in session metadata')
    return
  }

  // Get the subscription ID from session
  const subscriptionId = session.subscription as string
  if (!subscriptionId) {
    console.error('No subscription ID in session')
    return
  }

  // Retrieve subscription details
  let subscription: any
  try {
    subscription = await stripe.subscriptions.retrieve(subscriptionId)
  } catch (error) {
    console.error('Failed to retrieve subscription:', error)
    return
  }

  // Check if this is a founders subscription and claim spot
  if (planId === 'founders') {
    const { data: result, error: claimError } = await supabase.rpc('claim_founder_spot', {
      p_profile_id: userId,
      p_subscription_id: subscriptionId
    });
    
    if (claimError || !result || result.length === 0) {
      console.error('Failed to claim founder spot:', claimError);
      // Could cancel the subscription here if needed
      return;
    }

    const claimResult = result[0];
    
    if (!claimResult.success) {
      console.error('Failed to claim founder spot:', claimResult.message);
      // Could cancel the subscription here if needed
      return;
    }

    console.log(`Founder spot claimed: ${claimResult.message}`);

    // Mark user as founder with 40% practitioner discount
    await supabase
      .from('profiles')
      .update({
        is_founder: true,
        practitioner_discount: 40,
      })
      .eq('id', userId);
  }

  // Create or update subscription record
  const { error: subError } = await supabase
    .from('subscriptions')
    .upsert({
      user_id: userId,
      stripe_customer_id: subscription.customer as string,
      stripe_subscription_id: subscription.id,
      stripe_price_id: subscription.items.data[0]?.price.id || '',
      subscription_tier: planId,
      status: subscription.status,
      current_period_start: subscription.current_period_start 
        ? new Date(subscription.current_period_start * 1000).toISOString()
        : new Date().toISOString(),
      current_period_end: subscription.current_period_end
        ? new Date(subscription.current_period_end * 1000).toISOString()
        : new Date().toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end ?? false,
    })

  if (subError) {
    console.error('Failed to create/update subscription:', subError)
    return
  }

  // Update user profile tier
  await supabase
    .from('profiles')
    .update({
      subscription_tier: planId,
    })
    .eq('id', userId)

  console.log(`Subscription created for user ${userId}, plan ${planId}`)
}

async function handleSubscriptionUpdated(subscription: any) {
  const supabase = await createClient()
  const userId = subscription.metadata?.user_id

  if (!userId) {
    console.error('No user_id in subscription metadata')
    return
  }

  // Update subscription record
  await supabase
    .from('subscriptions')
    .update({
      status: subscription.status,
      current_period_start: subscription.current_period_start
        ? new Date(subscription.current_period_start * 1000).toISOString()
        : new Date().toISOString(),
      current_period_end: subscription.current_period_end
        ? new Date(subscription.current_period_end * 1000).toISOString()
        : new Date().toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end ?? false,
    })
    .eq('stripe_subscription_id', subscription.id)

  console.log(`Subscription updated for user ${userId}`)
}

async function handleSubscriptionDeleted(subscription: any) {
  const supabase = await createClient()
  const userId = subscription.metadata?.user_id

  if (!userId) {
    console.error('No user_id in subscription metadata')
    return
  }

  // Update subscription status to canceled
  await supabase
    .from('subscriptions')
    .update({
      status: 'canceled',
    })
    .eq('stripe_subscription_id', subscription.id)

  // Downgrade user to free tier (but keep founder status if they had it)
  await supabase
    .from('profiles')
    .update({
      subscription_tier: 'free',
    })
    .eq('id', userId)

  console.log(`Subscription canceled for user ${userId}`)
}
