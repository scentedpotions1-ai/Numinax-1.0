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
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session)
        break

      case 'checkout.session.async_payment_succeeded':
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session)
        break

      case 'checkout.session.async_payment_failed':
        await handleCheckoutSessionFailed(event.data.object as Stripe.Checkout.Session)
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
    console.error('No cart items found for user')
    return
  }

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
      billing_details: {
        name: session.customer_details?.name,
        email: session.customer_details?.email,
        address: session.customer_details?.address,
      },
      items: orderItems,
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
