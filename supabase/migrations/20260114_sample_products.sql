-- ============================================================================
-- Numinax Marketplace Products - Based on Actual Pricing Plans
-- 
-- This script inserts the real products from lib/pricing.ts into the marketplace.
-- These are the actual products and services offered by Numinax.
-- ============================================================================

-- Clear existing products (optional - remove if you want to keep existing data)
-- DELETE FROM marketplace_products;

-- ============================================================================
-- MARKETPLACE ITEMS (One-time purchases from MARKETPLACE_ITEMS)
-- ============================================================================

INSERT INTO marketplace_products (
  name,
  description,
  product_type,
  price,
  currency,
  stripe_price_id,
  features,
  rating,
  review_count,
  is_featured,
  is_active,
  sort_order
) VALUES 
  -- Reports
  (
    'Comprehensive BaZi Report',
    'In-depth 30+ page analysis with life cycle predictions',
    'report',
    49.99,
    'USD',
    'price_detailed_report',
    '["30+ page detailed analysis", "Life cycle predictions", "Element balance breakdown", "Personalized recommendations", "PDF download", "Lifetime access"]'::jsonb,
    4.8,
    156,
    true,
    true,
    1
  ),
  (
    'Relationship Compatibility Analysis',
    'Compare two BaZi charts for compatibility insights',
    'report',
    39.99,
    'USD',
    'price_compatibility',
    '["Two-person analysis", "Compatibility score", "Communication tips", "Challenge areas", "Growth opportunities", "15-page report"]'::jsonb,
    4.9,
    89,
    false,
    true,
    2
  ),
  (
    'Business Timing Strategy',
    'Optimal timing for business decisions based on your chart',
    'report',
    59.99,
    'USD',
    'price_business_timing',
    '["Strategic timing analysis", "Business cycle predictions", "Decision-making guidance", "Quarterly forecasts", "PDF report"]'::jsonb,
    4.7,
    45,
    false,
    true,
    3
  ),
  
  -- Courses
  (
    'BaZi Mastery Course',
    'Complete video course on BaZi interpretation',
    'course',
    199.00,
    'USD',
    'price_course',
    '["15+ hours of video content", "Downloadable workbook", "Practice exercises", "Certificate of completion", "Lifetime access", "Community forum access"]'::jsonb,
    5.0,
    67,
    true,
    true,
    4
  ),
  
  -- Guides
  (
    'ECM Constitution Diet Guide',
    'Personalized diet recommendations based on your ECM type',
    'guide',
    29.99,
    'USD',
    'price_diet_guide',
    '["Constitution-specific diet plan", "Food lists and recipes", "Meal planning tips", "Supplement recommendations", "PDF download"]'::jsonb,
    4.6,
    234,
    false,
    true,
    5
  )
ON CONFLICT DO NOTHING;

-- ============================================================================
-- Note about Subscription Plans (PERSONAL_PLANS and PRACTITIONER_PLANS)
-- ============================================================================
-- 
-- The subscription plans (Founder Access, Standard Membership, Premium, etc.)
-- are NOT added to marketplace_products because they are handled differently:
-- 
-- 1. They use the /api/checkout/subscription endpoint (not create-session)
-- 2. They create recurring subscriptions in Stripe (not one-time payments)
-- 3. They are displayed on the /pricing page (not /marketplace)
-- 4. They are already configured with stripe_price_id in lib/pricing.ts
-- 
-- If you want to add them to the marketplace as well, you would need to:
-- - Decide if they should be one-time or subscription products
-- - Update the checkout flow to handle subscriptions from marketplace
-- - Add product_type = 'subscription' to support this
-- 
-- Current structure:
-- - /pricing → Subscription plans → /api/checkout/subscription
-- - /marketplace → One-time products → /api/checkout/create-session
-- ============================================================================

-- Verify inserted products
SELECT 
  name,
  product_type,
  price,
  stripe_price_id,
  is_featured,
  is_active
FROM marketplace_products
ORDER BY sort_order;
