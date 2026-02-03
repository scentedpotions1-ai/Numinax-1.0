/\*

NUMINAX - Supabase-ready RLS + RPC bundle (v1)

Assumptions:

\- public.profiles.id == auth.users.id (UUID)

\- You already migrated clients -> subjects and created subject_access (as discussed)

\- You want: RLS-first security + RPC functions for "cap-checked create + grant + chart + report logging"

\- Email sending itself should be done by an Edge Function / server, which then calls log_report_send()

\*/

/\* =========================================================

0) Extensions (safe)

\========================================================= \*/

create extension if not exists pg_trgm;

create extension if not exists pgcrypto;

/\* =========================================================

1) Enums (idempotent)

\========================================================= \*/

do \$\$ begin

create type public.subject_relationship_type as enum ('parent','practitioner','clinic_admin','assistant','caregiver','other');

exception when duplicate_object then null; end \$\$;

do \$\$ begin

create type public.subject_access_scope as enum ('dependent_dashboard','practitioner_dashboard','read_only');

exception when duplicate_object then null; end \$\$;

do \$\$ begin

create type public.consent_status as enum ('not_required','pending','granted','revoked');

exception when duplicate_object then null; end \$\$;

do \$\$ begin

create type public.chart_status as enum ('success','failed');

exception when duplicate_object then null; end \$\$;

do \$\$ begin

create type public.annotation_visibility as enum ('private','shareable');

exception when duplicate_object then null; end \$\$;

do \$\$ begin

create type public.email_send_status as enum ('sent','failed');

exception when duplicate_object then null; end \$\$;

/\* =========================================================

2) Required tables (if not already present)

\- You may already have many of these; these create if missing

\========================================================= \*/

/\* ---- profiles / roles (assumed existing; shown for FK references) ---- \*/

/\*

public.profiles: id uuid pk, full_name text, email text, ...

public.profile_roles: profile_id uuid fk -> profiles(id), role text

\*/

/\* ---- subjects (assumed existing after rename) ----

Expected helpful columns (add if missing)

\*/

alter table public.subjects

add column if not exists full_name text,

add column if not exists dob date,

add column if not exists birth_time time,

add column if not exists birth_place text,

add column if not exists clinic_id uuid null,

add column if not exists created_by uuid null references public.profiles(id),

add column if not exists created_at timestamptz not null default now(),

add column if not exists updated_at timestamptz not null default now(),

add column if not exists owner_profile_id uuid null references public.profiles(id),

/\* denormalized "latest snapshot" for fast filtering \*/

add column if not exists latest_chart_id uuid null,

add column if not exists latest_chart_at timestamptz null,

add column if not exists latest_ecm_type text null,

add column if not exists latest_subtype text null,

add column if not exists latest_ruleset_version text null;

/\* Indexes for subjects \*/

create index if not exists idx_subjects_dob on public.subjects(dob);

create index if not exists idx_subjects_latest_ecm on public.subjects(latest_ecm_type);

create index if not exists idx_subjects_latest_subtype on public.subjects(latest_subtype);

create index if not exists idx_subjects_latest_chart_at on public.subjects(latest_chart_at desc);

create index if not exists idx_subjects_full_name_trgm on public.subjects using gin (full_name gin_trgm_ops);

/\* subject_access (assumed created; ensure helpful columns exist) \*/

alter table public.subject_access

add column if not exists relationship_type public.subject_relationship_type,

add column if not exists access_scope public.subject_access_scope,

add column if not exists consent public.consent_status not null default 'not_required',

add column if not exists granted_by_profile_id uuid null references public.profiles(id),

add column if not exists granted_at timestamptz null default now(),

add column if not exists expires_at timestamptz null,

add column if not exists revoked_at timestamptz null,

add column if not exists revoked_by_profile_id uuid null references public.profiles(id),

add column if not exists created_at timestamptz not null default now();

\-- active computed column (if not present, create via generated; if already exists, skip)

do \$\$ begin

alter table public.subject_access

add column is_active boolean generated always as (

revoked_at is null and (expires_at is null or expires_at > now())

) stored;

exception when duplicate_column then null;

end \$\$;

create index if not exists idx_subject_access_mgr on public.subject_access(manager_profile_id, relationship_type, is_active, consent);

create index if not exists idx_subject_access_subject on public.subject_access(subject_id);

create index if not exists idx_subject_access_active on public.subject_access(is_active);

/\* constitutional_charts (assumed existing; ensure subject_id column exists) \*/

alter table public.constitutional_charts

add column if not exists subject_id uuid null references public.subjects(id) on delete cascade,

add column if not exists clinic_id uuid null,

add column if not exists created_by uuid null references public.profiles(id),

add column if not exists created_at timestamptz not null default now(),

add column if not exists ruleset_version text null,

add column if not exists status public.chart_status not null default 'success',

add column if not exists chart_data jsonb null,

add column if not exists source_chart_id uuid null; -- for reruns / lineage

create index if not exists idx_charts_subject_created on public.constitutional_charts(subject_id, created_at desc);

create index if not exists idx_charts_created_by_created on public.constitutional_charts(created_by, created_at desc);

create index if not exists idx_charts_ruleset_created on public.constitutional_charts(ruleset_version, created_at desc);

create index if not exists idx_charts_created_at on public.constitutional_charts(created_at desc);

/\* annotations (append-only versioning) \*/

create table if not exists public.annotations (

id uuid primary key default gen_random_uuid(),

subject_id uuid not null references public.subjects(id) on delete cascade,

chart_id uuid null references public.constitutional_charts(id) on delete set null,

created_by uuid not null references public.profiles(id) on delete cascade,

created_at timestamptz not null default now(),

visibility public.annotation_visibility not null default 'private',

include_in_report boolean not null default false,

body text not null,

replaces_annotation_id uuid null references public.annotations(id) on delete set null

);

create index if not exists idx_annotations_subject_created on public.annotations(subject_id, created_at desc);

create index if not exists idx_annotations_created_by_created on public.annotations(created_by, created_at desc);

/\* reports + report_send_log \*/

create table if not exists public.reports (

id uuid primary key default gen_random_uuid(),

subject_id uuid not null references public.subjects(id) on delete cascade,

chart_id uuid not null references public.constitutional_charts(id) on delete restrict,

generated_by uuid not null references public.profiles(id) on delete cascade,

created_at timestamptz not null default now(),

template_version text not null,

pdf_path text null,

includes_annotations boolean not null default false

);

create index if not exists idx_reports_subject_created on public.reports(subject_id, created_at desc);

create index if not exists idx_reports_generated_by_created on public.reports(generated_by, created_at desc);

create table if not exists public.report_send_log (

id uuid primary key default gen_random_uuid(),

report_id uuid not null references public.reports(id) on delete cascade,

sent_by uuid not null references public.profiles(id) on delete cascade,

created_at timestamptz not null default now(),

recipients text\[\] not null,

status public.email_send_status not null,

error text null

);

create index if not exists idx_sendlog_report_created on public.report_send_log(report_id, created_at desc);

create index if not exists idx_sendlog_sent_by_created on public.report_send_log(sent_by, created_at desc);

/\* practitioner limits (cap enforcement) \*/

create table if not exists public.practitioner_limits (

profile_id uuid primary key references public.profiles(id) on delete cascade,

active_client_cap int not null default 15,

updated_at timestamptz not null default now()

);

/\* =========================================================

3) Helper functions (SECURITY DEFINER)

\- centralize role checks so RLS stays readable

\========================================================= \*/

create or replace function public.has_role(p_profile_id uuid, p_role text)

returns boolean

language sql

stable

security definer

set search_path = public

as \$\$

select exists (

select 1 from public.profile_roles pr

where pr.profile_id = p_profile_id and pr.role = p_role

);

\$\$;

create or replace function public.is_super_admin(p_profile_id uuid)

returns boolean

language sql

stable

security definer

set search_path = public

as \$\$

select public.has_role(p_profile_id, 'super_admin');

\$\$;

create or replace function public.is_practitioner(p_profile_id uuid)

returns boolean

language sql

stable

security definer

set search_path = public

as \$\$

select public.has_role(p_profile_id, 'practitioner');

\$\$;

create or replace function public.is_parent(p_profile_id uuid)

returns boolean

language sql

stable

security definer

set search_path = public

as \$\$

select public.has_role(p_profile_id, 'parent');

\$\$;

create or replace function public.can_read_subject(p_viewer uuid, p_subject uuid)

returns boolean

language sql

stable

security definer

set search_path = public

as \$\$

select

public.is_super_admin(p_viewer)

or exists (select 1 from public.subjects s where s.id = p_subject and s.owner_profile_id = p_viewer)

or exists (

select 1

from public.subject_access sa

where sa.subject_id = p_subject

and sa.manager_profile_id = p_viewer

and sa.is_active = true

and sa.consent in ('granted','not_required')

);

\$\$;

create or replace function public.active_practitioner_client_count(p_practitioner uuid)

returns int

language sql

stable

security definer

set search_path = public

as \$\$

select count(\*)

from public.subject_access sa

where sa.manager_profile_id = p_practitioner

and sa.relationship_type = 'practitioner'

and sa.is_active = true

and sa.consent in ('granted','not_required');

\$\$;

create or replace function public.get_practitioner_cap(p_practitioner uuid)

returns int

language sql

stable

security definer

set search_path = public

as \$\$

select coalesce((select pl.active_client_cap from public.practitioner_limits pl where pl.profile_id = p_practitioner), 15);

\$\$;

/\* =========================================================

4) RLS: enable + policies

\========================================================= \*/

alter table public.subjects enable row level security;

alter table public.subject_access enable row level security;

alter table public.constitutional_charts enable row level security;

alter table public.annotations enable row level security;

alter table public.reports enable row level security;

alter table public.report_send_log enable row level security;

alter table public.practitioner_limits enable row level security;

/\* ---- SUBJECTS ---- \*/

drop policy if exists subjects_select on public.subjects;

create policy subjects_select

on public.subjects

for select

using ( public.can_read_subject(auth.uid(), subjects.id) );

\-- Insert: owners can insert their own (self) subject; parents/practitioners should use RPC for managed subjects

drop policy if exists subjects_insert_self_only on public.subjects;

create policy subjects_insert_self_only

on public.subjects

for insert

with check (

public.is_super_admin(auth.uid())

or (owner_profile_id = auth.uid()) -- self-owned creation allowed

);

\-- Update: owner can update limited fields (your app should still constrain); super_admin can update; managed subjects updates should go through RPC for audit

drop policy if exists subjects_update_owner_or_admin on public.subjects;

create policy subjects_update_owner_or_admin

on public.subjects

for update

using (

public.is_super_admin(auth.uid())

or owner_profile_id = auth.uid()

)

with check (

public.is_super_admin(auth.uid())

or owner_profile_id = auth.uid()

);

/\* ---- SUBJECT_ACCESS ---- \*/

drop policy if exists subject_access_select on public.subject_access;

create policy subject_access_select

on public.subject_access

for select

using (

public.is_super_admin(auth.uid())

or manager_profile_id = auth.uid()

or exists (select 1 from public.subjects s where s.id = subject_access.subject_id and s.owner_profile_id = auth.uid())

);

\-- Insert: super_admin can insert any; practitioner can request/insert practitioner grants ONLY to self; parent can insert parent grants ONLY to self

drop policy if exists subject_access_insert on public.subject_access;

create policy subject_access_insert

on public.subject_access

for insert

with check (

public.is_super_admin(auth.uid())

or (

manager_profile_id = auth.uid()

and relationship_type = 'practitioner'

and access_scope = 'practitioner_dashboard'

and public.is_practitioner(auth.uid())

)

or (

manager_profile_id = auth.uid()

and relationship_type = 'parent'

and access_scope = 'dependent_dashboard'

and public.is_parent(auth.uid())

)

);

\-- Update: super_admin; manager can revoke their own grants; owner can revoke grants on their owned subject

drop policy if exists subject_access_update on public.subject_access;

create policy subject_access_update

on public.subject_access

for update

using (

public.is_super_admin(auth.uid())

or manager_profile_id = auth.uid()

or exists (select 1 from public.subjects s where s.id = subject_access.subject_id and s.owner_profile_id = auth.uid())

)

with check (

public.is_super_admin(auth.uid())

or manager_profile_id = auth.uid()

or exists (select 1 from public.subjects s where s.id = subject_access.subject_id and s.owner_profile_id = auth.uid())

);

/\* ---- CONSTITUTIONAL_CHARTS ---- \*/

drop policy if exists charts_select on public.constitutional_charts;

create policy charts_select

on public.constitutional_charts

for select

using (

public.is_super_admin(auth.uid())

or public.can_read_subject(auth.uid(), constitutional_charts.subject_id)

);

\-- Insert: super_admin; or creator who can read the subject (owner/manager) can insert charts; prefer RPC in app

drop policy if exists charts_insert on public.constitutional_charts;

create policy charts_insert

on public.constitutional_charts

for insert

with check (

public.is_super_admin(auth.uid())

or (

created_by = auth.uid()

and public.can_read_subject(auth.uid(), subject_id)

)

);

\-- Update: disallow in-place chart edits (append-only). Only super_admin can update status if needed.

drop policy if exists charts_update_admin_only on public.constitutional_charts;

create policy charts_update_admin_only

on public.constitutional_charts

for update

using ( public.is_super_admin(auth.uid()) )

with check ( public.is_super_admin(auth.uid()) );

/\* ---- ANNOTATIONS ---- \*/

drop policy if exists annotations_select on public.annotations;

create policy annotations_select

on public.annotations

for select

using (

public.is_super_admin(auth.uid())

or (

public.can_read_subject(auth.uid(), annotations.subject_id)

and (

annotations.created_by = auth.uid()

or annotations.visibility in ('shareable') -- owners/managers can view shareable notes

or exists (select 1 from public.subjects s where s.id = annotations.subject_id and s.owner_profile_id = auth.uid())

)

)

);

drop policy if exists annotations_insert on public.annotations;

create policy annotations_insert

on public.annotations

for insert

with check (

public.is_super_admin(auth.uid())

or (

created_by = auth.uid()

and public.can_read_subject(auth.uid(), subject_id)

)

);

\-- Updates: strongly prefer versioning via new row; block updates except admin

drop policy if exists annotations_update_admin_only on public.annotations;

create policy annotations_update_admin_only

on public.annotations

for update

using ( public.is_super_admin(auth.uid()) )

with check ( public.is_super_admin(auth.uid()) );

/\* ---- REPORTS ---- \*/

drop policy if exists reports_select on public.reports;

create policy reports_select

on public.reports

for select

using (

public.is_super_admin(auth.uid())

or public.can_read_subject(auth.uid(), reports.subject_id)

);

drop policy if exists reports_insert on public.reports;

create policy reports_insert

on public.reports

for insert

with check (

public.is_super_admin(auth.uid())

or (

generated_by = auth.uid()

and public.can_read_subject(auth.uid(), subject_id)

)

);

drop policy if exists reports_update_admin_only on public.reports;

create policy reports_update_admin_only

on public.reports

for update

using ( public.is_super_admin(auth.uid()) )

with check ( public.is_super_admin(auth.uid()) );

/\* ---- REPORT SEND LOG ---- \*/

drop policy if exists sendlog_select on public.report_send_log;

create policy sendlog_select

on public.report_send_log

for select

using (

public.is_super_admin(auth.uid())

or exists (

select 1

from public.reports r

where r.id = report_send_log.report_id

and public.can_read_subject(auth.uid(), r.subject_id)

)

);

drop policy if exists sendlog_insert on public.report_send_log;

create policy sendlog_insert

on public.report_send_log

for insert

with check (

public.is_super_admin(auth.uid())

or (

sent_by = auth.uid()

and exists (

select 1

from public.reports r

where r.id = report_id

and public.can_read_subject(auth.uid(), r.subject_id)

)

)

);

drop policy if exists sendlog_update_admin_only on public.report_send_log;

create policy sendlog_update_admin_only

on public.report_send_log

for update

using ( public.is_super_admin(auth.uid()) )

with check ( public.is_super_admin(auth.uid()) );

/\* ---- PRACTITIONER_LIMITS ---- \*/

drop policy if exists limits_select on public.practitioner_limits;

create policy limits_select

on public.practitioner_limits

for select

using (

public.is_super_admin(auth.uid())

or profile_id = auth.uid()

);

drop policy if exists limits_upsert_admin_only on public.practitioner_limits;

create policy limits_upsert_admin_only

on public.practitioner_limits

for insert

with check ( public.is_super_admin(auth.uid()) );

drop policy if exists limits_update_admin_only on public.practitioner_limits;

create policy limits_update_admin_only

on public.practitioner_limits

for update

using ( public.is_super_admin(auth.uid()) )

with check ( public.is_super_admin(auth.uid()) );

/\* =========================================================

5) RPC FUNCTIONS (cap-checked, consistent logging)

\- Use these from your app/edge functions instead of raw inserts

\========================================================= \*/

/\* 5.1 Practitioner: create managed-only subject + grant to self (cap enforced)

\- consent can be 'pending' or 'granted'/'not_required' per your policy

\*/

create or replace function public.rpc_practitioner_create_subject_and_grant(

p_full_name text,

p_dob date,

p_birth_time time,

p_birth_place text,

p_clinic_id uuid,

p_consent public.consent_status default 'pending',

p_expires_at timestamptz default null

)

returns uuid

language plpgsql

security definer

set search_path = public

as \$\$

declare

v_practitioner uuid := auth.uid();

v_subject_id uuid;

v_cap int;

v_active int;

begin

if not public.is_practitioner(v_practitioner) and not public.is_super_admin(v_practitioner) then

raise exception 'not authorized: practitioner role required';

end if;

v_cap := public.get_practitioner_cap(v_practitioner);

v_active := public.active_practitioner_client_count(v_practitioner);

if not public.is_super_admin(v_practitioner) and v_active >= v_cap then

raise exception 'client cap reached (%/%). upgrade tier or free capacity.', v_active, v_cap;

end if;

insert into public.subjects (

owner_profile_id, full_name, dob, birth_time, birth_place, clinic_id, created_by

) values (

null, p_full_name, p_dob, p_birth_time, p_birth_place, p_clinic_id, v_practitioner

)

returning id into v_subject_id;

insert into public.subject_access (

subject_id, manager_profile_id, relationship_type, access_scope, consent,

granted_by_profile_id, expires_at

) values (

v_subject_id, v_practitioner, 'practitioner', 'practitioner_dashboard', p_consent,

v_practitioner, p_expires_at

);

return v_subject_id;

end;

\$\$;

/\* 5.2 Parent: create dependent subject + grant parent access (optional age check left to app; DB can enforce via DOB range if desired) \*/

create or replace function public.rpc_parent_create_dependent_and_grant(

p_full_name text,

p_dob date,

p_birth_time time,

p_birth_place text,

p_expires_at timestamptz default null

)

returns uuid

language plpgsql

security definer

set search_path = public

as \$\$

declare

v_parent uuid := auth.uid();

v_subject_id uuid;

begin

if not public.is_parent(v_parent) and not public.is_super_admin(v_parent) then

raise exception 'not authorized: parent role required';

end if;

insert into public.subjects (

owner_profile_id, full_name, dob, birth_time, birth_place, created_by

) values (

null, p_full_name, p_dob, p_birth_time, p_birth_place, v_parent

)

returning id into v_subject_id;

insert into public.subject_access (

subject_id, manager_profile_id, relationship_type, access_scope, consent,

granted_by_profile_id, expires_at

) values (

v_subject_id, v_parent, 'parent', 'dependent_dashboard', 'not_required',

v_parent, p_expires_at

);

return v_subject_id;

end;

\$\$;

/\* 5.3 Run chart for subject (append-only), update latest snapshot

\- chart_data is the structured output you store (JSON)

\- ecm/subtype passed explicitly for caching

\*/

create or replace function public.rpc_run_chart_for_subject(

p_subject_id uuid,

p_ruleset_version text,

p_chart_status public.chart_status,

p_chart_data jsonb,

p_ecm_type text,

p_subtype text,

p_source_chart_id uuid default null

)

returns uuid

language plpgsql

security definer

set search_path = public

as \$\$

declare

v_actor uuid := auth.uid();

v_chart_id uuid;

v_chart_at timestamptz := now();

begin

\-- actor must be allowed to read subject (owner/manager/admin)

if not public.can_read_subject(v_actor, p_subject_id) then

raise exception 'not authorized to run chart for this subject';

end if;

insert into public.constitutional_charts (

subject_id, created_by, created_at, ruleset_version, status, chart_data, source_chart_id

) values (

p_subject_id, v_actor, v_chart_at, p_ruleset_version, p_chart_status, p_chart_data, p_source_chart_id

)

returning id into v_chart_id;

\-- update denormalized snapshot ONLY on success

if p_chart_status = 'success' then

update public.subjects

set

latest_chart_id = v_chart_id,

latest_chart_at = v_chart_at,

latest_ecm_type = p_ecm_type,

latest_subtype = p_subtype,

latest_ruleset_version = p_ruleset_version,

updated_at = now()

where id = p_subject_id;

end if;

return v_chart_id;

end;

\$\$;

/\* 5.4 Generate report record (PDF creation happens in your app/server; this stores metadata) \*/

create or replace function public.rpc_create_report(

p_subject_id uuid,

p_chart_id uuid,

p_template_version text,

p_pdf_path text,

p_includes_annotations boolean default false

)

returns uuid

language plpgsql

security definer

set search_path = public

as \$\$

declare

v_actor uuid := auth.uid();

v_report_id uuid;

begin

if not public.can_read_subject(v_actor, p_subject_id) then

raise exception 'not authorized to create report for this subject';

end if;

insert into public.reports (

subject_id, chart_id, generated_by, template_version, pdf_path, includes_annotations

) values (

p_subject_id, p_chart_id, v_actor, p_template_version, p_pdf_path, p_includes_annotations

)

returning id into v_report_id;

return v_report_id;

end;

\$\$;

/\* 5.5 Log report send outcome (call from Edge Function after attempting email send) \*/

create or replace function public.rpc_log_report_send(

p_report_id uuid,

p_recipients text\[\],

p_status public.email_send_status,

p_error text default null

)

returns uuid

language plpgsql

security definer

set search_path = public

as \$\$

declare

v_actor uuid := auth.uid();

v_subject_id uuid;

v_log_id uuid;

begin

select subject_id into v_subject_id from public.reports where id = p_report_id;

if v_subject_id is null then

raise exception 'report not found';

end if;

if not public.can_read_subject(v_actor, v_subject_id) and not public.is_super_admin(v_actor) then

raise exception 'not authorized to log send for this report';

end if;

insert into public.report_send_log (

report_id, sent_by, recipients, status, error

) values (

p_report_id, v_actor, p_recipients, p_status, p_error

)

returning id into v_log_id;

return v_log_id;

end;

\$\$;

/\* 5.6 Append-only annotation creation (versioning happens by creating a new row referencing replaces_annotation_id) \*/

create or replace function public.rpc_add_annotation(

p_subject_id uuid,

p_chart_id uuid,

p_visibility public.annotation_visibility,

p_include_in_report boolean,

p_body text,

p_replaces_annotation_id uuid default null

)

returns uuid

language plpgsql

security definer

set search_path = public

as \$\$

declare

v_actor uuid := auth.uid();

v_note_id uuid;

begin

if not public.can_read_subject(v_actor, p_subject_id) then

raise exception 'not authorized to annotate this subject';

end if;

insert into public.annotations (

subject_id, chart_id, created_by, visibility, include_in_report, body, replaces_annotation_id

) values (

p_subject_id, p_chart_id, v_actor, p_visibility, p_include_in_report, p_body, p_replaces_annotation_id

)

returning id into v_note_id;

return v_note_id;

end;

\$\$;

/\* =========================================================

6) Optional: cap-safe "assign existing subject to practitioner"

\- creates pending access request (no immediate access until granted)

\========================================================= \*/

create or replace function public.rpc_practitioner_request_access(

p_subject_id uuid,

p_expires_at timestamptz default null

)

returns uuid

language plpgsql

security definer

set search_path = public

as \$\$

declare

v_actor uuid := auth.uid();

v_access_id uuid;

begin

if not public.is_practitioner(v_actor) and not public.is_super_admin(v_actor) then

raise exception 'not authorized: practitioner role required';

end if;

insert into public.subject_access (

subject_id, manager_profile_id, relationship_type, access_scope, consent,

granted_by_profile_id, expires_at

) values (

p_subject_id, v_actor, 'practitioner', 'practitioner_dashboard', 'pending',

v_actor, p_expires_at

)

returning id into v_access_id;

return v_access_id;

exception

when unique_violation then

\-- already requested

return null;

end;

\$\$;

/\* =========================================================

7) Optional: admin approve access request (pending -> granted)

\========================================================= \*/

create or replace function public.rpc_admin_approve_access(

p_subject_access_id uuid

)

returns void

language plpgsql

security definer

set search_path = public

as \$\$

declare

v_admin uuid := auth.uid();

begin

if not public.is_super_admin(v_admin) then

raise exception 'not authorized: super_admin required';

end if;

update public.subject_access

set consent = 'granted', granted_at = now(), granted_by_profile_id = v_admin

where id = p_subject_access_id and consent = 'pending';

end;

\$\$;

/\* =========================================================

8) Notes for implementation

\- Email send: your Edge Function sends email, then calls rpc_log_report_send()

\- "Print": client-side; no DB action.

\- Subject birth data edits: best done via admin or a "correction" RPC that logs and triggers rerun.

\========================================================= \*/

**How to use this safely (operationally)**

- In the app, **avoid direct inserts** into subjects/subject_access/charts/reports/send_log/annotations. Prefer the RPCs so caps + invariants are enforced consistently.
- Email sending should be done in a trusted server/Edge Function; after send attempt, call rpc_log_report_send() with status + error.
- For "can't alter results," this setup enforces append-only behavior: charts are insert-only; annotations are insert-only; reports/logs are insert-only.

If you want the very next hardening pass, I can add:

- a "subject correction" RPC (change birth data + auto-rerun + audit lineage),
- clinic-scoped delegation (clinic admins can approve within clinic),
- and explicit audit_log writes inside each RPC (right now you're logging via tables; audit_log can also be written for every RPC call).