-- Migration: Add onboarding and ECM fields to profiles table
-- Date: 2025-11-22
-- Description: Add fields for birth data, BaZi results, ECM analysis, and onboarding completion

-- Add new columns to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS birth_date DATE,
ADD COLUMN IF NOT EXISTS birth_time TEXT,
ADD COLUMN IF NOT EXISTS birth_location TEXT,
ADD COLUMN IF NOT EXISTS bazi_result JSONB,
ADD COLUMN IF NOT EXISTS ecm_result JSONB,
ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS practitioner_mode BOOLEAN DEFAULT FALSE;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_profiles_onboarding ON profiles(onboarding_completed);
CREATE INDEX IF NOT EXISTS idx_profiles_practitioner ON profiles(practitioner_mode);

-- Add comment
COMMENT ON COLUMN profiles.birth_date IS 'User birth date for BaZi calculation';
COMMENT ON COLUMN profiles.birth_time IS 'User birth time (HH:MM format) or "unknown"';
COMMENT ON COLUMN profiles.birth_location IS 'User birth location (City, Country)';
COMMENT ON COLUMN profiles.bazi_result IS 'Full BaZi calculation result (Four Pillars)';
COMMENT ON COLUMN profiles.ecm_result IS 'ECM constitution type determination result';
COMMENT ON COLUMN profiles.onboarding_completed IS 'Whether user has completed onboarding flow';
COMMENT ON COLUMN profiles.practitioner_mode IS 'Whether user is in practitioner mode';
