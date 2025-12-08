-- =====================================================
-- MIGRATION: Correct Database Architecture (V2 - Clean Slate)
-- Date: 2024-12-08
-- Description: Drops everything and recreates with proper architecture
-- =====================================================

BEGIN;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- STEP 1: Drop all triggers first (ignore errors if tables don't exist)
-- =====================================================

DO $$ 
BEGIN
    DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
    DROP TRIGGER IF EXISTS set_updated_at_user_profile ON public.user_profile;
    DROP TRIGGER IF EXISTS set_updated_at_person_profile ON public.person_profile;
    DROP TRIGGER IF EXISTS set_updated_at_practitioner_data ON public.practitioner_data;
    DROP TRIGGER IF EXISTS set_updated_at_admin_data ON public.admin_data;
    DROP TRIGGER IF EXISTS set_updated_at_practitioner_clients ON public.practitioner_clients;
    DROP TRIGGER IF EXISTS set_updated_at_client_data_permissions ON public.client_data_permissions;
    DROP TRIGGER IF EXISTS set_updated_at_practitioner_notes ON public.practitioner_notes;
EXCEPTION
    WHEN undefined_table THEN NULL;
    WHEN undefined_object THEN NULL;
END $$;

-- =====================================================
-- STEP 2: Drop all functions with CASCADE
-- =====================================================

DROP FUNCTION IF EXISTS public.user_has_role(UUID, TEXT) CASCADE;
DROP FUNCTION IF EXISTS public.get_user_roles(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.grant_role_to_user(UUID, TEXT, UUID) CASCADE;
DROP FUNCTION IF EXISTS public.revoke_role_from_user(UUID, TEXT) CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.handle_updated_at() CASCADE;

-- =====================================================
-- STEP 3: Drop all tables with CASCADE (in reverse dependency order)
-- =====================================================

DROP TABLE IF EXISTS public.practitioner_notes CASCADE;
DROP TABLE IF EXISTS public.client_data_permissions CASCADE;
DROP TABLE IF EXISTS public.practitioner_clients CASCADE;
DROP TABLE IF EXISTS public.admin_data CASCADE;
DROP TABLE IF EXISTS public.practitioner_data CASCADE;
DROP TABLE IF EXISTS public.user_roles CASCADE;
DROP TABLE IF EXISTS public.roles CASCADE;
DROP TABLE IF EXISTS public.person_profile CASCADE;
DROP TABLE IF EXISTS public.user_profile CASCADE;

-- =====================================================
-- STEP 3: Create all tables
-- =====================================================

-- USER_PROFILE
CREATE TABLE IF NOT EXISTS public.user_profile (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  username TEXT UNIQUE,
  email_verified BOOLEAN DEFAULT false,
  phone_verified BOOLEAN DEFAULT false,
  mfa_enabled BOOLEAN DEFAULT false,
  mfa_method TEXT CHECK (mfa_method IN ('totp', 'sms', 'email', NULL)),
  last_login TIMESTAMP WITH TIME ZONE,
  login_count INTEGER DEFAULT 0,
  failed_login_attempts INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  is_locked BOOLEAN DEFAULT false,
  locked_until TIMESTAMP WITH TIME ZONE,
  locked_reason TEXT,
  subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'pro', 'expert', 'lifetime')),
  calculations_used INTEGER DEFAULT 0,
  calculations_limit INTEGER DEFAULT 3,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_profile_user_id ON public.user_profile(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profile_username ON public.user_profile(username);

ALTER TABLE public.user_profile ENABLE ROW LEVEL SECURITY;

-- PERSON_PROFILE
CREATE TABLE IF NOT EXISTS public.person_profile (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  preferred_name TEXT,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say', NULL)),
  birth_date DATE,
  birth_time TIME,
  birth_location TEXT,
  birth_country TEXT,
  birth_timezone TEXT,
  phone_number TEXT,
  phone_country_code TEXT,
  current_address TEXT,
  current_city TEXT,
  current_state TEXT,
  current_country TEXT,
  current_postal_code TEXT,
  timezone TEXT DEFAULT 'UTC',
  preferred_language TEXT DEFAULT 'en',
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_person_profile_user_id ON public.person_profile(user_id);
CREATE INDEX IF NOT EXISTS idx_person_profile_full_name ON public.person_profile(full_name);

ALTER TABLE public.person_profile ENABLE ROW LEVEL SECURITY;

-- ROLES
CREATE TABLE IF NOT EXISTS public.roles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL CHECK (name IN ('user', 'practitioner', 'admin', 'super_admin')),
  description TEXT,
  permissions JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;

INSERT INTO public.roles (name, description, permissions) VALUES
  ('user', 'Regular user with basic access', '["view_own_data", "create_calculations"]'::jsonb),
  ('practitioner', 'Certified practitioner with client management', '["view_own_data", "create_calculations", "manage_clients", "add_notes"]'::jsonb),
  ('admin', 'Administrator with management capabilities', '["view_all_data", "manage_users", "verify_practitioners", "view_analytics"]'::jsonb),
  ('super_admin', 'Super administrator with full system access', '["full_access"]'::jsonb)
ON CONFLICT (name) DO NOTHING;

-- USER_ROLES
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role_id UUID REFERENCES public.roles(id) ON DELETE CASCADE NOT NULL,
  granted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  metadata JSONB DEFAULT '{}'::jsonb,
  UNIQUE(user_id, role_id)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON public.user_roles(role_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_is_active ON public.user_roles(is_active);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- PRACTITIONER_DATA
CREATE TABLE IF NOT EXISTS public.practitioner_data (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  person_id UUID REFERENCES public.person_profile(id) ON DELETE CASCADE UNIQUE NOT NULL,
  practice_name TEXT,
  practice_address TEXT,
  practice_phone TEXT,
  practice_email TEXT,
  practice_website TEXT,
  license_number TEXT,
  license_type TEXT,
  license_state TEXT,
  license_country TEXT,
  license_expiry DATE,
  certifications JSONB,
  specialties TEXT[],
  years_experience INTEGER,
  education JSONB,
  bio_practitioner TEXT,
  consultation_rate DECIMAL(10, 2),
  consultation_currency TEXT DEFAULT 'USD',
  consultation_duration INTEGER,
  languages TEXT[],
  availability_schedule JSONB,
  booking_url TEXT,
  timezone TEXT,
  is_verified BOOLEAN DEFAULT false,
  verified_by UUID REFERENCES auth.users(id),
  verified_at TIMESTAMP WITH TIME ZONE,
  is_accepting_clients BOOLEAN DEFAULT true,
  max_clients INTEGER,
  current_client_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_practitioner_data_person_id ON public.practitioner_data(person_id);
CREATE INDEX IF NOT EXISTS idx_practitioner_data_verified ON public.practitioner_data(is_verified);

ALTER TABLE public.practitioner_data ENABLE ROW LEVEL SECURITY;

-- ADMIN_DATA
CREATE TABLE IF NOT EXISTS public.admin_data (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  person_id UUID REFERENCES public.person_profile(id) ON DELETE CASCADE UNIQUE NOT NULL,
  admin_level TEXT CHECK (admin_level IN ('admin', 'super_admin')),
  department TEXT,
  can_verify_practitioners BOOLEAN DEFAULT false,
  can_manage_users BOOLEAN DEFAULT false,
  can_manage_products BOOLEAN DEFAULT false,
  can_view_analytics BOOLEAN DEFAULT false,
  can_manage_billing BOOLEAN DEFAULT false,
  can_manage_content BOOLEAN DEFAULT false,
  granted_by UUID REFERENCES auth.users(id),
  granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_data_person_id ON public.admin_data(person_id);

ALTER TABLE public.admin_data ENABLE ROW LEVEL SECURITY;

-- PRACTITIONER_CLIENTS
CREATE TABLE IF NOT EXISTS public.practitioner_clients (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  practitioner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  client_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  relationship_type TEXT DEFAULT 'pending' CHECK (relationship_type IN ('active', 'inactive', 'pending', 'archived')),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  consent_given BOOLEAN DEFAULT false,
  consent_date TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(practitioner_id, client_id)
);

CREATE INDEX IF NOT EXISTS idx_practitioner_clients_practitioner ON public.practitioner_clients(practitioner_id);
CREATE INDEX IF NOT EXISTS idx_practitioner_clients_client ON public.practitioner_clients(client_id);
CREATE INDEX IF NOT EXISTS idx_practitioner_clients_relationship ON public.practitioner_clients(relationship_type);

ALTER TABLE public.practitioner_clients ENABLE ROW LEVEL SECURITY;

-- CLIENT_DATA_PERMISSIONS
CREATE TABLE IF NOT EXISTS public.client_data_permissions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  client_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  practitioner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  can_view_calculations BOOLEAN DEFAULT false,
  can_view_health_data BOOLEAN DEFAULT false,
  can_view_orders BOOLEAN DEFAULT false,
  can_add_notes BOOLEAN DEFAULT false,
  can_recommend_products BOOLEAN DEFAULT false,
  granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(client_id, practitioner_id)
);

CREATE INDEX IF NOT EXISTS idx_client_permissions_client ON public.client_data_permissions(client_id);
CREATE INDEX IF NOT EXISTS idx_client_permissions_practitioner ON public.client_data_permissions(practitioner_id);

ALTER TABLE public.client_data_permissions ENABLE ROW LEVEL SECURITY;

-- PRACTITIONER_NOTES
CREATE TABLE IF NOT EXISTS public.practitioner_notes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  practitioner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  client_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  calculation_id UUID,
  note_type TEXT CHECK (note_type IN ('general', 'session', 'observation', 'recommendation', 'follow_up')),
  title TEXT,
  content TEXT NOT NULL,
  is_shared_with_client BOOLEAN DEFAULT false,
  tags TEXT[],
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_practitioner_notes_practitioner ON public.practitioner_notes(practitioner_id);
CREATE INDEX IF NOT EXISTS idx_practitioner_notes_client ON public.practitioner_notes(client_id);
CREATE INDEX IF NOT EXISTS idx_practitioner_notes_shared ON public.practitioner_notes(is_shared_with_client);

ALTER TABLE public.practitioner_notes ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- STEP 4: Create helper functions (before policies that use them)
-- =====================================================

CREATE OR REPLACE FUNCTION public.user_has_role(
  p_user_id UUID,
  p_role_name TEXT
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = p_user_id 
    AND r.name = p_role_name
    AND ur.is_active = true
    AND (ur.expires_at IS NULL OR ur.expires_at > NOW())
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.get_user_roles(p_user_id UUID)
RETURNS TABLE (
  role_name TEXT,
  role_id UUID,
  granted_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.name,
    r.id,
    ur.granted_at,
    ur.expires_at
  FROM public.user_roles ur
  JOIN public.roles r ON r.id = ur.role_id
  WHERE ur.user_id = p_user_id 
  AND ur.is_active = true
  AND (ur.expires_at IS NULL OR ur.expires_at > NOW())
  ORDER BY ur.granted_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.grant_role_to_user(
  p_user_id UUID,
  p_role_name TEXT,
  p_granted_by UUID
)
RETURNS UUID AS $$
DECLARE
  v_role_id UUID;
  v_user_role_id UUID;
BEGIN
  SELECT id INTO v_role_id FROM public.roles WHERE name = p_role_name;
  
  IF v_role_id IS NULL THEN
    RAISE EXCEPTION 'Role % does not exist', p_role_name;
  END IF;
  
  INSERT INTO public.user_roles (user_id, role_id, granted_by, is_active)
  VALUES (p_user_id, v_role_id, p_granted_by, true)
  ON CONFLICT (user_id, role_id) 
  DO UPDATE SET 
    is_active = true,
    granted_by = p_granted_by,
    granted_at = NOW()
  RETURNING id INTO v_user_role_id;
  
  IF p_role_name = 'practitioner' THEN
    INSERT INTO public.practitioner_data (person_id)
    SELECT pp.id FROM public.person_profile pp WHERE pp.user_id = p_user_id
    ON CONFLICT (person_id) DO NOTHING;
  ELSIF p_role_name IN ('admin', 'super_admin') THEN
    INSERT INTO public.admin_data (person_id, admin_level, granted_by)
    SELECT pp.id, p_role_name, p_granted_by 
    FROM public.person_profile pp 
    WHERE pp.user_id = p_user_id
    ON CONFLICT (person_id) DO UPDATE SET admin_level = EXCLUDED.admin_level;
  END IF;
  
  RETURN v_user_role_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.revoke_role_from_user(
  p_user_id UUID,
  p_role_name TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  v_role_id UUID;
BEGIN
  SELECT id INTO v_role_id FROM public.roles WHERE name = p_role_name;
  
  IF v_role_id IS NULL THEN
    RETURN false;
  END IF;
  
  UPDATE public.user_roles
  SET is_active = false
  WHERE user_id = p_user_id AND role_id = v_role_id;
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_user_role_id UUID;
BEGIN
  INSERT INTO public.user_profile (user_id, email_verified)
  VALUES (NEW.id, NEW.email_confirmed_at IS NOT NULL);
  
  SELECT grant_role_to_user(NEW.id, 'user', NULL) INTO v_user_role_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- STEP 5: Create all policies (now that functions exist)
-- =====================================================

-- user_profile policies
CREATE POLICY "Users view own user profile"
  ON public.user_profile FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users update own user profile"
  ON public.user_profile FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins view all user profiles"
  ON public.user_profile FOR SELECT
  USING (user_has_role(auth.uid(), 'admin') OR user_has_role(auth.uid(), 'super_admin'));

-- person_profile policies
CREATE POLICY "Users view own person profile"
  ON public.person_profile FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users update own person profile"
  ON public.person_profile FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own person profile"
  ON public.person_profile FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins view all person profiles"
  ON public.person_profile FOR SELECT
  USING (user_has_role(auth.uid(), 'admin') OR user_has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Practitioners view client person profiles"
  ON public.person_profile FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.practitioner_clients pc
      WHERE pc.practitioner_id = auth.uid()
        AND pc.client_id = person_profile.user_id
        AND pc.consent_given = true
        AND pc.relationship_type = 'active'
    )
  );

-- roles policies
CREATE POLICY "Anyone can view roles"
  ON public.roles FOR SELECT
  TO public
  USING (true);

-- user_roles policies
CREATE POLICY "Users view own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins view all user roles"
  ON public.user_roles FOR SELECT
  USING (user_has_role(auth.uid(), 'admin') OR user_has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins manage user roles"
  ON public.user_roles FOR ALL
  USING (user_has_role(auth.uid(), 'admin') OR user_has_role(auth.uid(), 'super_admin'));

-- practitioner_data policies
CREATE POLICY "Practitioners view own data"
  ON public.practitioner_data FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.person_profile pp
      WHERE pp.id = practitioner_data.person_id AND pp.user_id = auth.uid()
    )
  );

CREATE POLICY "Practitioners update own data"
  ON public.practitioner_data FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.person_profile pp
      WHERE pp.id = practitioner_data.person_id AND pp.user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone views verified practitioners"
  ON public.practitioner_data FOR SELECT
  USING (is_verified = true AND is_accepting_clients = true);

CREATE POLICY "Admins view all practitioner data"
  ON public.practitioner_data FOR SELECT
  USING (user_has_role(auth.uid(), 'admin') OR user_has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins update practitioner verification"
  ON public.practitioner_data FOR UPDATE
  USING (user_has_role(auth.uid(), 'admin') OR user_has_role(auth.uid(), 'super_admin'));

-- admin_data policies
CREATE POLICY "Admins view own data"
  ON public.admin_data FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.person_profile pp
      WHERE pp.id = admin_data.person_id AND pp.user_id = auth.uid()
    )
  );

CREATE POLICY "Super admins view all admin data"
  ON public.admin_data FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_data ad
      JOIN public.person_profile pp ON pp.id = ad.person_id
      WHERE pp.user_id = auth.uid() AND ad.admin_level = 'super_admin'
    )
  );

-- practitioner_clients policies
CREATE POLICY "Practitioners view own clients"
  ON public.practitioner_clients FOR SELECT
  USING (auth.uid() = practitioner_id);

CREATE POLICY "Clients view own practitioners"
  ON public.practitioner_clients FOR SELECT
  USING (auth.uid() = client_id);

CREATE POLICY "Practitioners manage own client relationships"
  ON public.practitioner_clients FOR ALL
  USING (auth.uid() = practitioner_id);

CREATE POLICY "Clients can request practitioners"
  ON public.practitioner_clients FOR INSERT
  WITH CHECK (auth.uid() = client_id AND relationship_type = 'pending');

CREATE POLICY "Admins manage all practitioner-client relationships"
  ON public.practitioner_clients FOR ALL
  USING (user_has_role(auth.uid(), 'admin') OR user_has_role(auth.uid(), 'super_admin'));

-- client_data_permissions policies
CREATE POLICY "Clients manage own permissions"
  ON public.client_data_permissions FOR ALL
  USING (auth.uid() = client_id);

CREATE POLICY "Practitioners view permissions granted to them"
  ON public.client_data_permissions FOR SELECT
  USING (auth.uid() = practitioner_id);

-- practitioner_notes policies
CREATE POLICY "Practitioners view own notes"
  ON public.practitioner_notes FOR SELECT
  USING (auth.uid() = practitioner_id);

CREATE POLICY "Practitioners create own notes"
  ON public.practitioner_notes FOR INSERT
  WITH CHECK (auth.uid() = practitioner_id);

CREATE POLICY "Practitioners update own notes"
  ON public.practitioner_notes FOR UPDATE
  USING (auth.uid() = practitioner_id);

CREATE POLICY "Clients view shared notes"
  ON public.practitioner_notes FOR SELECT
  USING (auth.uid() = client_id AND is_shared_with_client = true);

-- =====================================================
-- STEP 6: Create triggers
-- =====================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS set_updated_at_user_profile ON public.user_profile;
CREATE TRIGGER set_updated_at_user_profile BEFORE UPDATE ON public.user_profile
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_person_profile ON public.person_profile;
CREATE TRIGGER set_updated_at_person_profile BEFORE UPDATE ON public.person_profile
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_practitioner_data ON public.practitioner_data;
CREATE TRIGGER set_updated_at_practitioner_data BEFORE UPDATE ON public.practitioner_data
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_admin_data ON public.admin_data;
CREATE TRIGGER set_updated_at_admin_data BEFORE UPDATE ON public.admin_data
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_practitioner_clients ON public.practitioner_clients;
CREATE TRIGGER set_updated_at_practitioner_clients BEFORE UPDATE ON public.practitioner_clients
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_client_data_permissions ON public.client_data_permissions;
CREATE TRIGGER set_updated_at_client_data_permissions BEFORE UPDATE ON public.client_data_permissions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_practitioner_notes ON public.practitioner_notes;
CREATE TRIGGER set_updated_at_practitioner_notes BEFORE UPDATE ON public.practitioner_notes
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

COMMIT;

-- =====================================================
-- MIGRATION COMPLETE
-- =====================================================
