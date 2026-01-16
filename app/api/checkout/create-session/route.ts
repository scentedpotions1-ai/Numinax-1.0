import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@/lib/supabase/server'

const stripeSecretKey = process.env.STRIPE_SECRET_KEY

if (!stripeSecretKey) {
  console.warn('⚠️ STRIPE_SECRET_KEY not configured')
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, {
  apiVersion: '2025-11-17.clover',
}) : null

export async function POST(request: Request) {
  try {
    if (!stripe) {
      return NextResponse.json(
        { error: 'Payment system not configured' },
        { status: 503 }
      )
    }

    const supabase = await createClient()
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get billing address from request body
    const body = await request.json()
    const { billingAddress } = body

    // Get cart items with product details
    const { data: cartItems, error: cartError } = await supabase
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
          stripe_price_id
        )
      `)
      .eq('user_id', user.id)

    if (cartError || !cartItems || cartItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    // Transform cart items for Stripe
    const lineItems = cartItems.map((item: any) => {
      const product = Array.isArray(item.marketplace_products) 
        ? item.marketplace_products[0] 
        : item.marketplace_products

      // If stripe_price_id exists, use it; otherwise create price on the fly
      if (product.stripe_price_id) {
        return {
          price: product.stripe_price_id,
          quantity: item.quantity,
        }
      } else {
        return {
          price_data: {
            currency: 'usd',
            product_data: {
              name: product.name,
              description: product.description,
            },
            unit_amount: Math.round(product.price * 100), // Convert to cents
          },
          quantity: item.quantity,
        }
      }
    })

    // Get user profile for customer info
    const { data: profile } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', user.id)
      .single()

    // Prepare checkout session options
    const sessionOptions: any = {
      customer_email: profile?.email || user.email,
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cart`,
      metadata: {
        user_id: user.id,
      },
      billing_address_collection: 'required',
    }

    // Add prefilled customer details if billing address is provided
    if (billingAddress) {
      sessionOptions.customer_details = {
        name: billingAddress.fullName,
        email: billingAddress.email,
        address: {
          line1: billingAddress.address,
          city: billingAddress.city,
          state: billingAddress.state,
          postal_code: billingAddress.zipCode,
          country: billingAddress.country === 'United States' ? 'US' : billingAddress.country,
        },
      }
    }

    // Create Checkout Session
    const session = await stripe.checkout.sessions.create(sessionOptions)

    return NextResponse.json({ sessionId: session.id, url: session.url })
  } catch (error: any) {
    console.error('Stripe checkout error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
