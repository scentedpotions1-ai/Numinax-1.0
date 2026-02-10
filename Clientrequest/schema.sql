-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.ai_query_log (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  query_text text NOT NULL,
  response_text text,
  ecm_type text,
  tokens_used integer,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT ai_query_log_pkey PRIMARY KEY (id),
  CONSTRAINT ai_query_log_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.annotations (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL,
  chart_id uuid,
  created_by uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  visibility USER-DEFINED NOT NULL DEFAULT 'private'::annotation_visibility,
  include_in_report boolean NOT NULL DEFAULT false,
  body text NOT NULL,
  replaces_annotation_id uuid,
  CONSTRAINT annotations_pkey PRIMARY KEY (id),
  CONSTRAINT annotations_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id),
  CONSTRAINT annotations_chart_id_fkey FOREIGN KEY (chart_id) REFERENCES public.constitutional_charts(id),
  CONSTRAINT annotations_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id),
  CONSTRAINT annotations_replaces_annotation_id_fkey FOREIGN KEY (replaces_annotation_id) REFERENCES public.annotations(id)
);
CREATE TABLE public.audit_log (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  action text NOT NULL,
  table_name text,
  record_id uuid,
  old_data jsonb,
  new_data jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamp with time zone DEFAULT now(),
  actor_id uuid NOT NULL,
  target_type text NOT NULL DEFAULT 'unknown'::text,
  target_id uuid NOT NULL DEFAULT gen_random_uuid(),
  metadata jsonb,
  CONSTRAINT audit_log_pkey PRIMARY KEY (id),
  CONSTRAINT audit_log_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id),
  CONSTRAINT audit_log_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.cart_items (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  product_id uuid NOT NULL,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT cart_items_pkey PRIMARY KEY (id),
  CONSTRAINT cart_items_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT cart_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.marketplace_products(id)
);
CREATE TABLE public.clinic_members (
  clinic_id uuid NOT NULL,
  profile_id uuid NOT NULL,
  role text NOT NULL DEFAULT 'practitioner'::text CHECK (role = ANY (ARRAY['owner'::text, 'admin'::text, 'practitioner'::text, 'billing'::text])),
  joined_at timestamp with time zone DEFAULT now(),
  CONSTRAINT clinic_members_pkey PRIMARY KEY (clinic_id, profile_id),
  CONSTRAINT clinic_members_clinic_id_fkey FOREIGN KEY (clinic_id) REFERENCES public.clinics(id),
  CONSTRAINT clinic_members_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.clinics (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  owner_id uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT clinics_pkey PRIMARY KEY (id),
  CONSTRAINT clinics_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.constitution_rules (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  genotype_id text NOT NULL UNIQUE,
  version text DEFAULT '1.0.0'::text,
  is_active boolean DEFAULT true,
  data jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  updated_by uuid,
  CONSTRAINT constitution_rules_pkey PRIMARY KEY (id),
  CONSTRAINT constitution_rules_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.profiles(id)
);
CREATE TABLE public.constitutional_charts (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL,
  created_by uuid NOT NULL,
  clinic_id uuid,
  genotype_id text NOT NULL,
  chart_data jsonb NOT NULL,
  version text DEFAULT '1.0'::text,
  created_at timestamp with time zone DEFAULT now(),
  ruleset_version text,
  status USER-DEFINED NOT NULL DEFAULT 'success'::chart_status,
  source_chart_id uuid,
  CONSTRAINT constitutional_charts_pkey PRIMARY KEY (id),
  CONSTRAINT constitutional_charts_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id),
  CONSTRAINT constitutional_charts_clinic_id_fkey FOREIGN KEY (clinic_id) REFERENCES public.clinics(id),
  CONSTRAINT constitutional_charts_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id)
);
CREATE TABLE public.contact_types (
  id smallint NOT NULL,
  name text NOT NULL UNIQUE,
  CONSTRAINT contact_types_pkey PRIMARY KEY (id)
);
CREATE TABLE public.founders_config (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  total_spots integer NOT NULL DEFAULT 500,
  spots_claimed integer NOT NULL DEFAULT 0,
  deadline timestamp with time zone NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT founders_config_pkey PRIMARY KEY (id)
);
CREATE TABLE public.founders_members (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL UNIQUE,
  claimed_at timestamp with time zone DEFAULT now(),
  founder_number integer NOT NULL,
  subscription_id uuid,
  perks jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT founders_members_pkey PRIMARY KEY (id),
  CONSTRAINT founders_members_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.marketplace_products (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  product_type text NOT NULL CHECK (product_type = ANY (ARRAY['guide'::text, 'course'::text, 'consultation'::text, 'report'::text, 'other'::text])),
  price numeric NOT NULL CHECK (price >= 0::numeric),
  currency text NOT NULL DEFAULT 'USD'::text,
  stripe_price_id text,
  stripe_product_id text,
  features jsonb DEFAULT '[]'::jsonb,
  rating numeric DEFAULT 0 CHECK (rating >= 0::numeric AND rating <= 5::numeric),
  review_count integer DEFAULT 0 CHECK (review_count >= 0),
  is_featured boolean DEFAULT false,
  is_active boolean DEFAULT true,
  sort_order integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  search_vector tsvector DEFAULT (setweight(to_tsvector('english'::regconfig, COALESCE(name, ''::text)), 'A'::"char") || setweight(to_tsvector('english'::regconfig, COALESCE(description, ''::text)), 'B'::"char")),
  CONSTRAINT marketplace_products_pkey PRIMARY KEY (id)
);
CREATE TABLE public.orders (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  order_number text NOT NULL UNIQUE,
  total_amount numeric NOT NULL CHECK (total_amount >= 0::numeric),
  currency text NOT NULL DEFAULT 'USD'::text,
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'paid'::text, 'failed'::text, 'refunded'::text, 'cancelled'::text])),
  stripe_payment_intent_id text,
  stripe_checkout_session_id text UNIQUE,
  stripe_customer_id text,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  billing_details jsonb,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  paid_at timestamp with time zone,
  cancelled_at timestamp with time zone,
  CONSTRAINT orders_pkey PRIMARY KEY (id),
  CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.practitioner_limits (
  profile_id uuid NOT NULL,
  active_client_cap integer NOT NULL DEFAULT 15,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_by uuid,
  CONSTRAINT practitioner_limits_pkey PRIMARY KEY (profile_id),
  CONSTRAINT practitioner_limits_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES public.profiles(id),
  CONSTRAINT practitioner_limits_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.profiles(id)
);
CREATE TABLE public.profile_addresses (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL,
  type_id smallint DEFAULT 1,
  priority smallint NOT NULL DEFAULT 1 CHECK (priority > 0),
  line1 text NOT NULL,
  line2 text,
  city text NOT NULL,
  state text,
  postal_code text NOT NULL,
  country text NOT NULL DEFAULT 'US'::text,
  is_verified boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT profile_addresses_pkey PRIMARY KEY (id),
  CONSTRAINT profile_addresses_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES public.profiles(id),
  CONSTRAINT profile_addresses_type_id_fkey FOREIGN KEY (type_id) REFERENCES public.contact_types(id)
);
CREATE TABLE public.profile_emails (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL,
  email text NOT NULL CHECK (email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'::text),
  type_id smallint DEFAULT 1,
  priority smallint NOT NULL DEFAULT 1 CHECK (priority > 0),
  is_verified boolean DEFAULT false,
  verified_at timestamp with time zone,
  verification_token text,
  token_expires_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT profile_emails_pkey PRIMARY KEY (id),
  CONSTRAINT profile_emails_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES public.profiles(id),
  CONSTRAINT profile_emails_type_id_fkey FOREIGN KEY (type_id) REFERENCES public.contact_types(id)
);
CREATE TABLE public.profile_phones (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL,
  phone text NOT NULL,
  type_id smallint DEFAULT 1,
  priority smallint NOT NULL DEFAULT 1 CHECK (priority > 0),
  is_verified boolean DEFAULT false,
  verified_at timestamp with time zone,
  verification_code text,
  code_expires_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT profile_phones_pkey PRIMARY KEY (id),
  CONSTRAINT profile_phones_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES public.profiles(id),
  CONSTRAINT profile_phones_type_id_fkey FOREIGN KEY (type_id) REFERENCES public.contact_types(id)
);
CREATE TABLE public.profile_roles (
  profile_id uuid NOT NULL,
  role text NOT NULL CHECK (role = ANY (ARRAY['user'::text, 'practitioner'::text, 'clinic_admin'::text, 'billing_manager'::text, 'super_admin'::text, 'founder'::text])),
  granted_at timestamp with time zone DEFAULT now(),
  CONSTRAINT profile_roles_pkey PRIMARY KEY (profile_id, role),
  CONSTRAINT profile_roles_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.profiles (
  id uuid NOT NULL,
  full_name text,
  email text,
  avatar_url text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);
CREATE TABLE public.purchases (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  order_id uuid NOT NULL,
  product_id uuid NOT NULL,
  amount_paid numeric NOT NULL CHECK (amount_paid >= 0::numeric),
  access_granted_at timestamp with time zone DEFAULT now(),
  access_expires_at timestamp with time zone,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT purchases_pkey PRIMARY KEY (id),
  CONSTRAINT purchases_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT purchases_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id),
  CONSTRAINT purchases_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.marketplace_products(id)
);
CREATE TABLE public.report_send_log (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  report_id uuid NOT NULL,
  sent_by uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  recipients ARRAY NOT NULL,
  status USER-DEFINED NOT NULL,
  error text,
  CONSTRAINT report_send_log_pkey PRIMARY KEY (id),
  CONSTRAINT report_send_log_report_id_fkey FOREIGN KEY (report_id) REFERENCES public.reports(id),
  CONSTRAINT report_send_log_sent_by_fkey FOREIGN KEY (sent_by) REFERENCES public.profiles(id)
);
CREATE TABLE public.reports (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL,
  chart_id uuid NOT NULL,
  generated_by uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  template_version text NOT NULL DEFAULT 'v1'::text,
  pdf_path text,
  includes_annotations boolean NOT NULL DEFAULT false,
  CONSTRAINT reports_pkey PRIMARY KEY (id),
  CONSTRAINT reports_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id),
  CONSTRAINT reports_chart_id_fkey FOREIGN KEY (chart_id) REFERENCES public.constitutional_charts(id),
  CONSTRAINT reports_generated_by_fkey FOREIGN KEY (generated_by) REFERENCES public.profiles(id)
);
CREATE TABLE public.role_permissions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (role = ANY (ARRAY['user'::text, 'practitioner'::text, 'clinic_admin'::text, 'billing_manager'::text, 'super_admin'::text, 'founder'::text])),
  permission_key text NOT NULL,
  description text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT role_permissions_pkey PRIMARY KEY (id)
);
CREATE TABLE public.subject_access (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL,
  manager_profile_id uuid NOT NULL,
  relationship_type USER-DEFINED NOT NULL,
  access_scope USER-DEFINED NOT NULL,
  consent USER-DEFINED NOT NULL DEFAULT 'not_required'::consent_status,
  granted_by_profile_id uuid,
  granted_at timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone,
  revoked_at timestamp with time zone,
  revoked_by_profile_id uuid,
  is_active boolean DEFAULT (revoked_at IS NULL),
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT subject_access_pkey PRIMARY KEY (id),
  CONSTRAINT subject_access_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id),
  CONSTRAINT subject_access_manager_profile_id_fkey FOREIGN KEY (manager_profile_id) REFERENCES public.profiles(id),
  CONSTRAINT subject_access_granted_by_profile_id_fkey FOREIGN KEY (granted_by_profile_id) REFERENCES public.profiles(id),
  CONSTRAINT subject_access_revoked_by_profile_id_fkey FOREIGN KEY (revoked_by_profile_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.subjects (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  owner_profile_id uuid,
  clinic_id uuid,
  created_by uuid NOT NULL,
  full_name text NOT NULL,
  birth_date date NOT NULL,
  birth_time time without time zone,
  birth_place text NOT NULL,
  ecm_type text,
  ecm_nuances jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  is_active boolean DEFAULT true,
  deleted_at timestamp with time zone,
  deleted_by uuid,
  latest_chart_id uuid,
  latest_chart_at timestamp with time zone,
  latest_ecm_type text,
  latest_subtype text,
  latest_ruleset_version text,
  CONSTRAINT subjects_pkey PRIMARY KEY (id),
  CONSTRAINT clients_profile_id_fkey FOREIGN KEY (owner_profile_id) REFERENCES public.profiles(id),
  CONSTRAINT clients_clinic_id_fkey FOREIGN KEY (clinic_id) REFERENCES public.clinics(id),
  CONSTRAINT clients_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id),
  CONSTRAINT clients_deleted_by_fkey FOREIGN KEY (deleted_by) REFERENCES public.profiles(id)
);