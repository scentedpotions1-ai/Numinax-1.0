-- ============================================================================
-- Numinax Schema Upgrade: Clients → Subjects Model
-- Migration Date: 2026-01-04
-- 
-- This migration:
-- 1. Creates new enums for type safety
-- 2. Converts clients table to subjects table
-- 3. Creates subject_access relationship table
-- 4. Migrates shared_with array data to subject_access
-- 5. Updates constitutional_charts references
-- 6. Implements RLS policies
-- ============================================================================

-- ============================================================================
-- STEP 1: Create Enums for Type Safety
-- ============================================================================

-- Subject relationship types (parent, practitioner, etc.)
do $$ begin
  create type public.subject_relationship_type as enum (
    'parent',
    'practitioner',
    'clinic_admin',
    'assistant',
    'caregiver',
    'other'
  );
exception when duplicate_object then null;
end $$;

-- Access scope definitions
do $$ begin
  create type public.subject_access_scope as enum (
    'dependent_dashboard',
    'practitioner_dashboard',
    'read_only'
  );
exception when duplicate_object then null;
end $$;

-- Consent status tracking
do $$ begin
  create type public.consent_status as enum (
    'not_required',
    'pending',
    'granted',
    'revoked'
  );
exception when duplicate_object then null;
end $$;

-- ============================================================================
-- STEP 2: Convert clients table to subjects
-- ============================================================================

-- 2.1 Rename table
alter table if exists public.clients rename to subjects;

-- 2.2 Rename profile_id to owner_profile_id (more semantically clear)
alter table public.subjects
  rename column profile_id to owner_profile_id;

-- ============================================================================
-- STEP 3: Create subject_access relationship table
-- ============================================================================

create table if not exists public.subject_access (
  id uuid primary key default gen_random_uuid(),

  -- Core relationship fields
  subject_id uuid not null references public.subjects(id) on delete cascade,
  manager_profile_id uuid not null references public.profiles(id) on delete cascade,

  -- Relationship metadata
  relationship_type public.subject_relationship_type not null,
  access_scope public.subject_access_scope not null,

  -- Consent tracking
  consent public.consent_status not null default 'not_required',
  granted_by_profile_id uuid references public.profiles(id),
  granted_at timestamptz default now(),

  -- Access control
  expires_at timestamptz,
  revoked_at timestamptz,
  revoked_by_profile_id uuid references public.profiles(id),

  -- Computed active status (revoked check only - expiry checked in queries/policies)
  is_active boolean generated always as (
    revoked_at is null
  ) stored,

  created_at timestamptz default now(),

  -- Prevent duplicate relationships
  constraint subject_access_unique unique (subject_id, manager_profile_id, relationship_type, access_scope)
);

-- Create indexes for performance
create index if not exists idx_subject_access_manager on public.subject_access(manager_profile_id);
create index if not exists idx_subject_access_subject on public.subject_access(subject_id);
create index if not exists idx_subject_access_active on public.subject_access(is_active);

-- ============================================================================
-- STEP 4: Migrate existing shared_with data to subject_access
-- ============================================================================

-- Migrate each UUID in shared_with array to a relationship row
-- Default to 'practitioner' relationship with 'pending' consent (safe default)
insert into public.subject_access (
  subject_id,
  manager_profile_id,
  relationship_type,
  access_scope,
  consent,
  granted_by_profile_id,
  granted_at
)
select
  s.id as subject_id,
  unnest(s.shared_with) as manager_profile_id,
  'practitioner'::public.subject_relationship_type,
  'practitioner_dashboard'::public.subject_access_scope,
  'pending'::public.consent_status,
  s.created_by as granted_by_profile_id,
  s.created_at as granted_at
from public.subjects s
where s.shared_with is not null
  and array_length(s.shared_with, 1) > 0
on conflict (subject_id, manager_profile_id, relationship_type, access_scope) do nothing;

-- 4.1 Drop old policies that depend on shared_with column
drop policy if exists "clients_select_shared" on public.subjects;
drop policy if exists "clients_update_authorized" on public.subjects;
drop policy if exists "charts_select_via_client" on public.constitutional_charts;
drop policy if exists "clients_select_own" on public.subjects;
drop policy if exists "clients_insert_own" on public.subjects;
drop policy if exists "clients_update_own" on public.subjects;
drop policy if exists "clients_delete_own" on public.subjects;

-- 4.2 Now safe to drop the old shared_with column
alter table public.subjects drop column if exists shared_with;

-- ============================================================================
-- STEP 5: Update constitutional_charts to reference subjects
-- ============================================================================

-- 5.1 Rename client_id to subject_id
alter table public.constitutional_charts
  rename column client_id to subject_id;

-- 5.2 Drop old foreign key constraint if it exists
alter table public.constitutional_charts
  drop constraint if exists constitutional_charts_client_id_fkey;

-- 5.3 Add new foreign key to subjects table
alter table public.constitutional_charts
  add constraint constitutional_charts_subject_id_fkey
  foreign key (subject_id) references public.subjects(id) on delete cascade;

-- 5.4 Create index for performance
create index if not exists idx_constitutional_charts_subject on public.constitutional_charts(subject_id);

-- ============================================================================
-- STEP 6: Enable Row Level Security (RLS)
-- ============================================================================

-- Enable RLS on subjects table
alter table public.subjects enable row level security;

-- Enable RLS on subject_access table
alter table public.subject_access enable row level security;

-- Enable RLS on constitutional_charts table (if not already enabled)
alter table public.constitutional_charts enable row level security;

-- ============================================================================
-- STEP 7: Create RLS Policies
-- ============================================================================

-- 7.1 SUBJECTS TABLE POLICIES

-- DROP existing policies if they exist (to avoid conflicts)
drop policy if exists "subjects_select_owner_or_manager" on public.subjects;
drop policy if exists "subjects_insert_owner" on public.subjects;
drop policy if exists "subjects_update_owner" on public.subjects;
drop policy if exists "subjects_delete_owner" on public.subjects;

-- SELECT: Users can see subjects they own OR have access to
create policy "subjects_select_owner_or_manager"
on public.subjects
for select
using (
  owner_profile_id = auth.uid()
  or exists (
    select 1 from public.subject_access sa
    where sa.subject_id = subjects.id
      and sa.manager_profile_id = auth.uid()
      and sa.is_active = true
      and (sa.expires_at is null or sa.expires_at > now())
      and sa.consent in ('granted', 'not_required')
  )
);

-- INSERT: Users can create subjects they own
create policy "subjects_insert_owner"
on public.subjects
for insert
with check (
  owner_profile_id = auth.uid()
  or owner_profile_id is null  -- Allow creating subjects without owners (practitioner clients)
);

-- UPDATE: Users can only update subjects they own
create policy "subjects_update_owner"
on public.subjects
for update
using (owner_profile_id = auth.uid())
with check (owner_profile_id = auth.uid());

-- DELETE: Users can only delete subjects they own
create policy "subjects_delete_owner"
on public.subjects
for delete
using (owner_profile_id = auth.uid());

-- 7.2 SUBJECT_ACCESS TABLE POLICIES

-- DROP existing policies if they exist
drop policy if exists "subject_access_select_manager_or_owner" on public.subject_access;
drop policy if exists "subject_access_insert_owner_or_practitioner" on public.subject_access;
drop policy if exists "subject_access_update_owner_or_manager" on public.subject_access;
drop policy if exists "subject_access_delete_owner" on public.subject_access;

-- SELECT: Managers can see their grants, owners can see grants on their subjects
create policy "subject_access_select_manager_or_owner"
on public.subject_access
for select
using (
  manager_profile_id = auth.uid()
  or exists (
    select 1 from public.subjects s
    where s.id = subject_access.subject_id
      and s.owner_profile_id = auth.uid()
  )
);

-- INSERT: Subject owners and authorized practitioners can create access grants
create policy "subject_access_insert_owner_or_practitioner"
on public.subject_access
for insert
with check (
  -- Subject owner can grant access
  exists (
    select 1 from public.subjects s
    where s.id = subject_access.subject_id
      and s.owner_profile_id = auth.uid()
  )
  -- OR practitioner with proper role can create client relationships
  or exists (
    select 1 from public.profile_roles pr
    where pr.profile_id = auth.uid()
      and pr.role in ('practitioner', 'admin', 'clinic_admin')
  )
);

-- UPDATE: Managers can update their own grants, owners can update grants on their subjects
create policy "subject_access_update_owner_or_manager"
on public.subject_access
for update
using (
  manager_profile_id = auth.uid()
  or exists (
    select 1 from public.subjects s
    where s.id = subject_access.subject_id
      and s.owner_profile_id = auth.uid()
  )
);

-- DELETE: Only subject owners can delete access grants
create policy "subject_access_delete_owner"
on public.subject_access
for delete
using (
  exists (
    select 1 from public.subjects s
    where s.id = subject_access.subject_id
      and s.owner_profile_id = auth.uid()
  )
);

-- 7.3 CONSTITUTIONAL_CHARTS TABLE POLICIES

-- DROP existing policies if they exist
drop policy if exists "constitutional_charts_select" on public.constitutional_charts;
drop policy if exists "constitutional_charts_insert" on public.constitutional_charts;
drop policy if exists "constitutional_charts_update" on public.constitutional_charts;
drop policy if exists "constitutional_charts_delete" on public.constitutional_charts;

-- SELECT: Users can see charts for subjects they have access to
create policy "constitutional_charts_select"
on public.constitutional_charts
for select
using (
  exists (
    select 1 from public.subjects s
    where s.id = constitutional_charts.subject_id
      and (
        s.owner_profile_id = auth.uid()
        or exists (
          select 1 from public.subject_access sa
          where sa.subject_id = s.id
            and sa.manager_profile_id = auth.uid()
            and sa.is_active = true
            and (sa.expires_at is null or sa.expires_at > now())
            and sa.consent in ('granted', 'not_required')
        )
      )
  )
);

-- INSERT: Authorized users can create charts for subjects they have access to
create policy "constitutional_charts_insert"
on public.constitutional_charts
for insert
with check (
  exists (
    select 1 from public.subjects s
    where s.id = constitutional_charts.subject_id
      and (
        s.owner_profile_id = auth.uid()
        or exists (
          select 1 from public.subject_access sa
          where sa.subject_id = s.id
            and sa.manager_profile_id = auth.uid()
            and sa.is_active = true
            and (sa.expires_at is null or sa.expires_at > now())
            and sa.consent in ('granted', 'not_required')
        )
      )
  )
);

-- UPDATE: Same access rules as insert
create policy "constitutional_charts_update"
on public.constitutional_charts
for update
using (
  exists (
    select 1 from public.subjects s
    where s.id = constitutional_charts.subject_id
      and (
        s.owner_profile_id = auth.uid()
        or exists (
          select 1 from public.subject_access sa
          where sa.subject_id = s.id
            and sa.manager_profile_id = auth.uid()
            and sa.is_active = true
            and (sa.expires_at is null or sa.expires_at > now())
            and sa.consent in ('granted', 'not_required')
        )
      )
  )
);

-- DELETE: Same access rules as insert
create policy "constitutional_charts_delete"
on public.constitutional_charts
for delete
using (
  exists (
    select 1 from public.subjects s
    where s.id = constitutional_charts.subject_id
      and (
        s.owner_profile_id = auth.uid()
        or exists (
          select 1 from public.subject_access sa
          where sa.subject_id = s.id
            and sa.manager_profile_id = auth.uid()
            and sa.is_active = true
            and (sa.expires_at is null or sa.expires_at > now())
            and sa.consent in ('granted', 'not_required')
        )
      )
  )
);

-- ============================================================================
-- STEP 8: Create helpful views (optional but recommended)
-- ============================================================================

-- View to see all active subject access relationships with details
create or replace view public.subject_access_details as
select
  sa.id,
  sa.subject_id,
  sa.manager_profile_id,
  sa.relationship_type,
  sa.access_scope,
  sa.consent,
  sa.is_active,
  sa.granted_at,
  sa.expires_at,
  sa.revoked_at,
  sa.created_at
from public.subject_access sa;

-- ============================================================================
-- Migration Complete
-- ============================================================================

-- Add a comment to track migration
comment on table public.subjects is 'Refactored from clients table - represents people for whom reports are generated (self-users, dependents, or practitioner clients)';
comment on table public.subject_access is 'Manages access relationships between subjects and their managers (parents, practitioners, clinic admins)';
comment on column public.subjects.owner_profile_id is 'If not null, this subject has a login account (self-user or dependent). If null, this is a practitioner-managed client without login.';
