# FOUNDERS COUNTDOWN TIMER - COMPLETE IMPLEMENTATION
**Create urgency with scarcity + time-limited offers**

## 🎯 Overview

Add psychological urgency to your pricing page with:
- ✅ **Limited spots** (500 founders)
- ✅ **Countdown timer** (deadline pressure)
- ✅ **Real-time spot counter** (social proof)
- ✅ **Founder perks** (exclusive benefits)

---

## 📊 Database Schema

### Step 1: Add Founders Config Table

```sql
-- =============================================
-- FOUNDERS PROGRAM CONFIGURATION
-- =============================================

-- Main config table
CREATE TABLE IF NOT EXISTS founders_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  total_spots integer NOT NULL DEFAULT 500,
  spots_claimed integer NOT NULL DEFAULT 0,
  deadline timestamptz NOT NULL,  -- When offer ends
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

COMMENT ON TABLE founders_config IS 'Configuration for founders program (limited spots + deadline)';
COMMENT ON COLUMN founders_config.deadline IS 'Founders program deadline (offer expires after this)';
COMMENT ON COLUMN founders_config.spots_claimed IS 'Number of founder spots claimed so far';

-- Track who claimed founder status
CREATE TABLE IF NOT EXISTS founders_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  claimed_at timestamptz DEFAULT now(),
  founder_number integer NOT NULL,  -- They're founder #123
  subscription_id uuid REFERENCES subscriptions(id),
  perks jsonb DEFAULT '{}'::jsonb,  -- Special perks they get
  created_at timestamptz DEFAULT now()
);

COMMENT ON TABLE founders_members IS 'Users who claimed founder status';
COMMENT ON COLUMN founders_members.founder_number IS 'Sequential founder number (Founder #1, #2, etc.)';

-- Indexes
CREATE INDEX idx_founders_members_profile ON founders_members(profile_id);
CREATE INDEX idx_founders_members_claimed ON founders_members(claimed_at);

-- Initialize config (run once)
INSERT INTO founders_config (total_spots, spots_claimed, deadline, is_active)
VALUES (
  500,  -- Total spots
  0,    -- Start with 0 claimed
  now() + interval '30 days',  -- 30 days from now
  true
)
ON CONFLICT DO NOTHING;

-- =============================================
-- HELPER FUNCTIONS
-- =============================================

-- Get current founders program status
CREATE OR REPLACE FUNCTION get_founders_status()
RETURNS TABLE(
  total_spots integer,
  spots_claimed integer,
  spots_remaining integer,
  deadline timestamptz,
  is_active boolean,
  time_remaining interval,
  is_expired boolean,
  is_sold_out boolean
) LANGUAGE plpgsql SECURITY DEFINER STABLE AS $$
DECLARE
  v_config RECORD;
BEGIN
  SELECT * INTO v_config
  FROM founders_config
  WHERE is_active = true
  ORDER BY created_at DESC
  LIMIT 1;
  
  IF NOT FOUND THEN
    RETURN;
  END IF;
  
  RETURN QUERY SELECT
    v_config.total_spots,
    v_config.spots_claimed,
    v_config.total_spots - v_config.spots_claimed AS spots_remaining,
    v_config.deadline,
    v_config.is_active,
    v_config.deadline - now() AS time_remaining,
    v_config.deadline < now() AS is_expired,
    v_config.spots_claimed >= v_config.total_spots AS is_sold_out;
END;
$$;

COMMENT ON FUNCTION get_founders_status() IS 
  'Get current status of founders program (spots, deadline, etc.)';

-- Claim founder spot
CREATE OR REPLACE FUNCTION claim_founder_spot(
  p_profile_id uuid,
  p_subscription_id uuid DEFAULT NULL
) RETURNS TABLE(
  success boolean,
  founder_number integer,
  message text
) LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_config RECORD;
  v_founder_number integer;
BEGIN
  -- Get config
  SELECT * INTO v_config
  FROM founders_config
  WHERE is_active = true
  ORDER BY created_at DESC
  LIMIT 1
  FOR UPDATE;  -- Lock to prevent race condition
  
  -- Check if program is active
  IF NOT FOUND OR NOT v_config.is_active THEN
    RETURN QUERY SELECT false, 0, 'Founders program is not active';
    RETURN;
  END IF;
  
  -- Check if expired
  IF v_config.deadline < now() THEN
    RETURN QUERY SELECT false, 0, 'Founders program has expired';
    RETURN;
  END IF;
  
  -- Check if sold out
  IF v_config.spots_claimed >= v_config.total_spots THEN
    RETURN QUERY SELECT false, 0, 'All founder spots have been claimed';
    RETURN;
  END IF;
  
  -- Check if already claimed
  IF EXISTS (SELECT 1 FROM founders_members WHERE profile_id = p_profile_id) THEN
    SELECT founder_number INTO v_founder_number
    FROM founders_members
    WHERE profile_id = p_profile_id;
    
    RETURN QUERY SELECT true, v_founder_number, 'Already a founder';
    RETURN;
  END IF;
  
  -- Claim spot
  v_founder_number := v_config.spots_claimed + 1;
  
  INSERT INTO founders_members (
    profile_id,
    founder_number,
    subscription_id,
    perks
  ) VALUES (
    p_profile_id,
    v_founder_number,
    p_subscription_id,
    jsonb_build_object(
      'lifetime_discount', true,
      'priority_support', true,
      'early_access', true,
      'founder_badge', true
    )
  );
  
  -- Update spots claimed
  UPDATE founders_config
  SET 
    spots_claimed = spots_claimed + 1,
    updated_at = now()
  WHERE id = v_config.id;
  
  RETURN QUERY SELECT 
    true, 
    v_founder_number, 
    format('Congratulations! You are Founder #%s', v_founder_number);
END;
$$;

COMMENT ON FUNCTION claim_founder_spot(uuid, uuid) IS 
  'Claim a founder spot (atomic operation to prevent race conditions)';

-- Check if user is a founder
CREATE OR REPLACE FUNCTION is_founder(p_profile_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER STABLE AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM founders_members WHERE profile_id = p_profile_id
  );
END;
$$;

-- Get founder info for user
CREATE OR REPLACE FUNCTION get_founder_info(p_profile_id uuid)
RETURNS TABLE(
  is_founder boolean,
  founder_number integer,
  claimed_at timestamptz,
  perks jsonb
) LANGUAGE plpgsql SECURITY DEFINER STABLE AS $$
BEGIN
  RETURN QUERY
  SELECT 
    true AS is_founder,
    fm.founder_number,
    fm.claimed_at,
    fm.perks
  FROM founders_members fm
  WHERE fm.profile_id = p_profile_id;
  
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::integer, NULL::timestamptz, NULL::jsonb;
  END IF;
END;
$$;

-- =============================================
-- TRIGGERS
-- =============================================

CREATE TRIGGER update_founders_config_updated_at
  BEFORE UPDATE ON founders_config
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- RLS POLICIES
-- =============================================

ALTER TABLE founders_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE founders_members ENABLE ROW LEVEL SECURITY;

-- Everyone can view config (for countdown timer)
CREATE POLICY "founders_config_public_read" ON founders_config
  FOR SELECT USING (is_active = true);

-- Only admins can modify config
CREATE POLICY "founders_config_admin_all" ON founders_config
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profile_roles
      WHERE profile_id = auth.uid()
      AND role IN ('super_admin', 'founder')
    )
  );

-- Users can see their own founder status
CREATE POLICY "founders_members_own" ON founders_members
  FOR SELECT USING (auth.uid() = profile_id);

-- Admins can see all founders
CREATE POLICY "founders_members_admin" ON founders_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profile_roles
      WHERE profile_id = auth.uid()
      AND role IN ('super_admin', 'founder')
    )
  );

-- System can insert (via claim_founder_spot function)
CREATE POLICY "founders_members_system_insert" ON founders_members
  FOR INSERT WITH CHECK (true);

-- =============================================
-- VIEWS
-- =============================================

-- Founders leaderboard (first 100 founders)
CREATE OR REPLACE VIEW founders_leaderboard AS
SELECT
  fm.founder_number,
  p.full_name,
  p.avatar_url,
  fm.claimed_at,
  CASE 
    WHEN fm.founder_number <= 10 THEN 'gold'
    WHEN fm.founder_number <= 50 THEN 'silver'
    WHEN fm.founder_number <= 100 THEN 'bronze'
    ELSE 'member'
  END AS tier
FROM founders_members fm
JOIN profiles p ON p.id = fm.profile_id
ORDER BY fm.founder_number
LIMIT 100;

COMMENT ON VIEW founders_leaderboard IS 
  'First 100 founders with tier badges (gold/silver/bronze)';
