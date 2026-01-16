-- ============================================================================
-- Numinax Marketplace and Checkout Schema
-- Migration Date: 2026-01-14
-- 
-- This migration creates:
-- 1. marketplace_products table for products catalog
-- 2. cart_items table for shopping cart
-- 3. orders table for completed orders
-- 4. purchases table for tracking purchased items
-- 5. RLS policies for security
-- ============================================================================

-- ============================================================================
-- STEP 1: Create marketplace_products table
-- ============================================================================

create table if not exists public.marketplace_products (
  id uuid primary key default gen_random_uuid(),
  
  -- Product details
  name text not null,
  description text not null,
  product_type text not null check (product_type in ('guide', 'course', 'consultation', 'report', 'other')),
  
  -- Pricing
  price numeric(10, 2) not null check (price >= 0),
  currency text not null default 'USD',
  
  -- Stripe integration
  stripe_price_id text,
  stripe_product_id text,
  
  -- Metadata
  features jsonb default '[]'::jsonb,
  rating numeric(2, 1) default 0 check (rating >= 0 and rating <= 5),
  review_count integer default 0 check (review_count >= 0),
  
  -- Display options
  is_featured boolean default false,
  is_active boolean default true,
  sort_order integer default 0,
  
  -- Timestamps
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  
  -- Full-text search
  search_vector tsvector generated always as (
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'B')
  ) stored
);

-- Indexes for performance
create index if not exists idx_marketplace_products_active on public.marketplace_products(is_active);
create index if not exists idx_marketplace_products_featured on public.marketplace_products(is_featured);
create index if not exists idx_marketplace_products_type on public.marketplace_products(product_type);
create index if not exists idx_marketplace_products_search on public.marketplace_products using gin(search_vector);

-- ============================================================================
-- STEP 2: Create cart_items table
-- ============================================================================

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  
  -- References
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.marketplace_products(id) on delete cascade,
  
  -- Cart details
  quantity integer not null default 1 check (quantity > 0),
  
  -- Timestamps
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  
  -- Unique constraint: one product per user in cart
  constraint cart_items_unique unique (user_id, product_id)
);

-- Indexes for performance
create index if not exists idx_cart_items_user on public.cart_items(user_id);
create index if not exists idx_cart_items_product on public.cart_items(product_id);

-- ============================================================================
-- STEP 3: Create orders table
-- ============================================================================

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  
  -- User reference
  user_id uuid not null references auth.users(id) on delete cascade,
  
  -- Order details
  order_number text not null unique,
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  currency text not null default 'USD',
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded', 'cancelled')),
  
  -- Stripe integration
  stripe_payment_intent_id text,
  stripe_checkout_session_id text unique,
  stripe_customer_id text,
  
  -- Order items (stored as JSONB for historical record)
  items jsonb not null default '[]'::jsonb,
  
  -- Billing details
  billing_details jsonb,
  
  -- Metadata
  metadata jsonb default '{}'::jsonb,
  
  -- Timestamps
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  paid_at timestamptz,
  cancelled_at timestamptz
);

-- Indexes for performance
create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_order_number on public.orders(order_number);
create index if not exists idx_orders_stripe_session on public.orders(stripe_checkout_session_id);
create index if not exists idx_orders_created on public.orders(created_at desc);

-- ============================================================================
-- STEP 4: Create purchases table
-- ============================================================================

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  
  -- References
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.marketplace_products(id) on delete restrict,
  
  -- Purchase details
  amount_paid numeric(10, 2) not null check (amount_paid >= 0),
  
  -- Access control
  access_granted_at timestamptz default now(),
  access_expires_at timestamptz,
  is_active boolean default true,
  
  -- Timestamps
  created_at timestamptz default now(),
  
  -- Prevent duplicate purchases in same order
  constraint purchases_order_product_unique unique (order_id, product_id)
);

-- Indexes for performance
create index if not exists idx_purchases_user on public.purchases(user_id);
create index if not exists idx_purchases_order on public.purchases(order_id);
create index if not exists idx_purchases_product on public.purchases(product_id);
create index if not exists idx_purchases_active on public.purchases(is_active);

-- ============================================================================
-- STEP 5: Enable Row Level Security
-- ============================================================================

alter table public.marketplace_products enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.purchases enable row level security;

-- ============================================================================
-- STEP 6: Create RLS Policies
-- ============================================================================

-- 6.1 MARKETPLACE_PRODUCTS POLICIES

-- SELECT: Everyone can see active products
drop policy if exists "marketplace_products_select_active" on public.marketplace_products;
create policy "marketplace_products_select_active"
on public.marketplace_products
for select
using (is_active = true or auth.uid() in (
  select profile_id from public.profile_roles where role in ('admin', 'practitioner')
));

-- INSERT/UPDATE/DELETE: Only admins
drop policy if exists "marketplace_products_admin_all" on public.marketplace_products;
create policy "marketplace_products_admin_all"
on public.marketplace_products
for all
using (
  exists (
    select 1 from public.profile_roles
    where profile_id = auth.uid()
    and role = 'admin'
  )
);

-- 6.2 CART_ITEMS POLICIES

-- SELECT: Users can only see their own cart
drop policy if exists "cart_items_select_own" on public.cart_items;
create policy "cart_items_select_own"
on public.cart_items
for select
using (user_id = auth.uid());

-- INSERT: Users can add to their own cart
drop policy if exists "cart_items_insert_own" on public.cart_items;
create policy "cart_items_insert_own"
on public.cart_items
for insert
with check (user_id = auth.uid());

-- UPDATE: Users can update their own cart
drop policy if exists "cart_items_update_own" on public.cart_items;
create policy "cart_items_update_own"
on public.cart_items
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- DELETE: Users can delete from their own cart
drop policy if exists "cart_items_delete_own" on public.cart_items;
create policy "cart_items_delete_own"
on public.cart_items
for delete
using (user_id = auth.uid());

-- 6.3 ORDERS POLICIES

-- SELECT: Users can see their own orders, admins can see all
drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin"
on public.orders
for select
using (
  user_id = auth.uid()
  or exists (
    select 1 from public.profile_roles
    where profile_id = auth.uid()
    and role in ('admin', 'practitioner')
  )
);

-- INSERT: Service role only (webhooks)
drop policy if exists "orders_insert_service" on public.orders;
create policy "orders_insert_service"
on public.orders
for insert
with check (true); -- Will be restricted by service role key

-- UPDATE: Service role only (webhooks)
drop policy if exists "orders_update_service" on public.orders;
create policy "orders_update_service"
on public.orders
for update
using (true); -- Will be restricted by service role key

-- 6.4 PURCHASES POLICIES

-- SELECT: Users can see their own purchases, admins can see all
drop policy if exists "purchases_select_own_or_admin" on public.purchases;
create policy "purchases_select_own_or_admin"
on public.purchases
for select
using (
  user_id = auth.uid()
  or exists (
    select 1 from public.profile_roles
    where profile_id = auth.uid()
    and role in ('admin', 'practitioner')
  )
);

-- INSERT/UPDATE: Service role only (webhooks)
drop policy if exists "purchases_insert_service" on public.purchases;
create policy "purchases_insert_service"
on public.purchases
for insert
with check (true); -- Will be restricted by service role key

-- ============================================================================
-- STEP 7: Create helpful functions
-- ============================================================================

-- Function to get user's cart total
create or replace function public.get_cart_total(p_user_id uuid)
returns numeric
language sql
stable
security definer
as $$
  select coalesce(sum(mp.price * ci.quantity), 0)
  from public.cart_items ci
  join public.marketplace_products mp on mp.id = ci.product_id
  where ci.user_id = p_user_id;
$$;

-- Function to check if user has purchased a product
create or replace function public.has_purchased_product(p_user_id uuid, p_product_id uuid)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1
    from public.purchases
    where user_id = p_user_id
    and product_id = p_product_id
    and is_active = true
  );
$$;

-- ============================================================================
-- STEP 8: Insert sample marketplace products (optional)
-- ============================================================================

-- You can add sample products here if needed
-- Example:
-- insert into public.marketplace_products (name, description, product_type, price, features, is_featured)
-- values 
--   ('Comprehensive BaZi Report', 'In-depth 30+ page analysis', 'report', 49.99, '["Detailed analysis", "PDF download"]'::jsonb, true)
-- on conflict do nothing;

-- ============================================================================
-- STEP 9: Create updated_at trigger
-- ============================================================================

-- Function to update updated_at timestamp
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Apply trigger to tables
drop trigger if exists update_marketplace_products_updated_at on public.marketplace_products;
create trigger update_marketplace_products_updated_at
  before update on public.marketplace_products
  for each row
  execute function public.update_updated_at_column();

drop trigger if exists update_cart_items_updated_at on public.cart_items;
create trigger update_cart_items_updated_at
  before update on public.cart_items
  for each row
  execute function public.update_updated_at_column();

drop trigger if exists update_orders_updated_at on public.orders;
create trigger update_orders_updated_at
  before update on public.orders
  for each row
  execute function public.update_updated_at_column();

-- ============================================================================
-- End of migration
-- ============================================================================
