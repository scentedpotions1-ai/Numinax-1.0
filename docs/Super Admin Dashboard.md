Absolutely---and that should be a **first-class admin capability**, not
a side-effect of "admin can see everything." You want it explicit in the
dashboard design because it changes the IA (information architecture)
and the query surfaces.

Here's how I'd add it cleanly.

**Update: Super Admin "Charts Explorer" (Cross-Practitioner)**

**Purpose**

Let Super Admins:

-   search and inspect **any individual chart**

-   across **all practitioners/clinics**

-   for support, QA, auditing, and ruleset debugging

-   without editing results

This becomes the canonical place to answer:

-   "Why did this client's type come out this way?"

-   "Are certain practitioners generating unusually many charts?"

-   "Did the ruleset change shift outcomes?"

-   "Do we have duplicates or suspicious activity?"

**Admin Navigation Addition**

Under Admin left nav:

-   **Charts Explorer** (new / promoted)

-   (optional) keep **Charts** as the section, but "Explorer" makes
    intent clearer

**Charts Explorer --- Core Features**

**Global Search**

Search by:

-   client/subject name

-   DOB

-   chart ID

-   practitioner name/email

-   clinic name

-   ECM type / subtype (if chart stores it)

-   ruleset version

-   date range

**Filters (left panel or top drawer)**

-   Practitioner (single or multi-select)

-   Clinic

-   Date created (from/to)

-   Ruleset version (multi-select)

-   Outcome filters:

    -   ECM type

    -   Subtype

    -   "Missing elements present?" (if available)

    -   Confidence score range (if you store it)

-   Status:

    -   success / failed

    -   "has annotations"

    -   "report sent" yes/no

**Results Table Columns (recommended)**

-   Chart created date/time

-   Subject name

-   DOB

-   Practitioner

-   Clinic

-   ECM type

-   Subtype

-   Ruleset version

-   Confidence (if available)

-   Actions: View \| Compare \| Audit trail \| Rerun (admin-only)

**Chart Detail View (Admin)**

**Header**

-   Subject identity summary (name/DOB)

-   Practitioner + clinic

-   Chart created timestamp

-   Ruleset version

-   Generation status + any warnings

**Tabs / Sections**

1.  **Chart Summary**

    -   key outputs (type/subtype, strengths/sensitivities, etc.)

2.  **Raw / Structured Data**

    -   the JSON blob you store (chart_data)

    -   rendered in a readable tree + "copy JSON" button

3.  **Derivation / Explanation** *(optional but powerful)*

    -   if your engine can output "why" / station notes, show here

4.  **Annotations**

    -   show practitioner annotations linked to this chart

    -   admin can add internal notes (separate namespace)

5.  **Audit**

    -   who generated

    -   from what IP/device (if stored)

    -   report send events

    -   access grant status at time of generation

**Admin actions (allowed)**

-   **Rerun using latest ruleset** (creates new chart record)

-   **Rerun using selected ruleset version** (creates new record)

-   **Flag chart for review** (admin workflow)

-   **Lock subject** (rare; support incident)

**Actions explicitly NOT allowed**

-   Editing chart outputs in-place

-   Changing type/subtype manually

**Compare From Admin Side**

Admin should be able to:

-   compare charts across:

    -   different practitioners

    -   different ruleset versions

    -   same subject over time

-   still enforce "8 max at a time" to keep UI sane

**Data/Schema Notes (to ensure it's easy)**

To make this smooth, charts should reliably store:

-   created_by (practitioner profile id)

-   clinic_id (nullable)

-   ruleset_version

-   computed outputs (or cached into subjects as "latest snapshot")

You already have most of this in your existing schema design.

**Why this is worth elevating**

This feature becomes your:

-   **QA console**

-   **support console**

-   **compliance/audit console**

-   **product intelligence surface**

It's also how you catch:

-   practitioner abuse

-   duplication patterns

-   ruleset regressions

-   mismatched consents

Below is the **full Super Admin spec** first, then the **full
Practitioner spec**. It's written in a **Notion/Figma/dev-handoff**
format: each screen has **Purpose → Users/Permissions → Data Scope → UI
Components → Actions/Workflows → Audit/Edge Cases**. I'm assuming your
canonical model: **Users (profiles) + Subjects (report targets) +
Subject Access (relationships) + Constitutional Charts + Reports/Logs +
Clinics/Memberships**.

**SUPER ADMIN DASHBOARD SPEC (V1)**

**0) Admin Roles and Permission Levels**

**Admin role types**

-   **Super Admin** (full access)

-   **Support Admin** (read + assist; no ruleset publishing, no role
    edits)

-   **Ops Admin** (billing/caps/clinics; limited chart debug)

-   **Rules Admin** (ruleset management + chart reruns; no billing)

If you want V1 simpler: only **Super Admin** now, but design UI with
these "capability gates" in mind.

**Non-negotiable guardrails**

-   Admins **never edit chart outputs** in-place.

-   Admins may **re-run** charts (creates a new chart record) and
    compare versions.

**1) Navigation and IA**

**Left Nav (recommended)**

-   **Overview**

-   **Users**

-   **Practitioners**

-   **Clinics**

-   **Subjects**

-   **Charts Explorer**

-   **Reports & Email Log**

-   **Rules Engine**

-   **Audit & Security**

-   **Support Tools**

-   **Settings**

**2) Global UI Patterns (Admin)**

**Global search (top bar)**

Search across: subject name, DOB, email, practitioner name/email, clinic
name, chart id.

**Global filters pattern**

-   Filter drawer (right or left)

-   Saved filter sets ("Saved Views") for repeat admin tasks:

    -   "Charts last 24h"

    -   "Failed chart runs"

    -   "Pending consents"

    -   "Practitioners at cap"

    -   "Reports failed to send"

**Export rules**

Exports are admin-only and always logged. Default: CSV only for lists;
no raw chart JSON export without explicit capability.

**3) Screen Specs**

**A) Overview (Admin Home)**

**Purpose**

A "control tower" of system health, usage, and anomalies.

**Data**

-   New users (7/30d)

-   New subjects created (7/30d)

-   Charts generated (7/30d)

-   Failed chart runs (24h/7d)

-   Email send success rate (24h/7d)

-   Practitioner utilization distribution (active clients per
    practitioner)

-   Ruleset versions in circulation (how many charts per version)

**UI components**

-   KPI cards

-   Trend charts (simple)

-   "Attention Needed" list:

    -   spikes in failed chart generation

    -   spikes in email failures

    -   practitioners exceeding expected run rates

    -   unusually high number of "managed-only subjects" created by one
        practitioner

**Actions**

-   Click-through into relevant explorers with pre-applied filters.

**Audit**

Not needed beyond standard page view telemetry.

**B) Users**

**Purpose**

Manage user identities, roles, and access.

**Data scope**

All users (profiles) + roles (profile_roles) + membership info
(clinic_members).

**UI components**

-   Table with:

    -   Name, email, roles, created_at, last_seen, clinic membership,
        status

-   Filters:

    -   role

    -   clinic

    -   last active

    -   subscription state (if tracked)

-   User detail panel:

    -   roles

    -   linked self subject/profile (owner_profile_id)

    -   notes (admin-only)

    -   activity summary

**Actions**

-   Assign/remove roles (Super Admin only)

-   Suspend user (disable access)

-   Reset role permissions (if needed)

-   View user activity log

**Audit**

Every role change and suspension event logged to audit_log.

**C) Practitioners**

**Purpose**

Operational control over practitioner licensing, caps, and conduct.

**Data**

-   Practitioners = users with role practitioner

-   Their tier, cap settings, active client counts

-   Their chart generation counts and email sends

**UI components**

-   Practitioner table:

    -   Name/email

    -   Clinic

    -   Tier (Observer/Clinical/Pro if applicable)

    -   Active clients vs cap

    -   Chart runs 7/30 days

    -   Reports sent 7/30 days

    -   Consent pending count

    -   Last activity

-   Filters:

    -   "at cap"

    -   "high chart volume"

    -   "pending consents"

-   Practitioner detail view:

    -   client list (subjects managed)

    -   recent charts

    -   recent report sends

    -   notes and flags

**Actions**

-   Set/adjust cap

-   Upgrade/downgrade tier (admin)

-   Suspend practitioner access

-   Reassign clients to another practitioner (with consent rules)

-   View full activity trail

**Audit**

All cap/tier changes, suspensions, and reassignment actions logged.

**D) Clinics**

**Purpose**

Support multi-practitioner organizations and governance.

**Data**

-   clinics, clinic_members

-   practitioner counts, activity counts

-   optional clinic-level caps

**UI components**

-   Clinic list:

    -   Name

    -   **members**

    -   **practitioners**

    -   activity 30d (charts/reports)

-   Clinic detail:

    -   members table with roles (clinic_admin, practitioner, assistant)

    -   assignment tools (bulk reassign clients within clinic)

    -   clinic notes (admin-only)

**Actions**

-   Create/edit clinic

-   Add/remove members

-   Set clinic policies (optional future)

-   Transfer practitioner membership between clinics

**Audit**

All membership changes logged.

**E) Subjects (All Report Targets)**

**Purpose**

Global view of every person in the system who has a report (self +
managed-only).

**Data model intent**

A "subject" is anyone for whom a constitutional report can be generated
and stored.

**UI components**

-   Global table:

    -   Name

    -   DOB

    -   ECM Type (latest snapshot)

    -   Subtype (latest snapshot)

    -   Owner? (self dashboard exists)

    -   Managed by? (parent/practitioner)

    -   Consent status (if practitioner-managed)

    -   Last chart date

-   Filters:

    -   owner present/absent

    -   managed relationship type

    -   ECM/subtype

    -   last chart date range

    -   duplicates suspected (same DOB+name)

-   Subject detail view:

    -   identity fields

    -   access grants list (who manages them and scope)

    -   chart timeline

    -   report send history

    -   admin actions

**Admin actions**

-   Merge duplicates (manual flow with careful logging)

-   Revoke access grant(s)

-   Assign access grant(s)

-   Lock subject (rare)

-   Convert managed-only subject to owned subject (when claiming occurs)
    --- typically done by the user flow, but admin can assist

**Audit**

Any subject merge or access change is high-sensitivity and must be
logged.

**F) Charts Explorer (Cross-Practitioner)**

**Purpose**

Search, inspect, compare, and debug individual charts across the whole
platform.

**UI components**

-   Search bar

-   Filter drawer:

    -   practitioner

    -   clinic

    -   chart created date range

    -   ECM type/subtype (if chart stores it)

    -   ruleset version

    -   status (success/failed)

    -   "has annotations"

    -   "report sent"

-   Results table columns:

    -   Chart date/time

    -   Subject name

    -   DOB

    -   Practitioner

    -   Clinic

    -   ECM type / subtype

    -   Ruleset version

    -   Confidence score (if available)

    -   Status

    -   Actions: View \| Compare \| Audit \| Rerun

**Chart Detail view**

Sections:

1.  Summary (human-readable output snapshot)

2.  Structured JSON (readable tree + copy)

3.  Derivation (if available)

4.  Annotations (practitioner + admin-only)

5.  Audit (who ran it, consent state at run time, report sends)

**Actions**

-   Rerun chart using:

    -   latest ruleset

    -   selected ruleset version

-   Compare charts (select up to 8)

-   Flag for review

**Audit**

Reruns create new chart records and link to source_chart_id
(recommended). All rerun events logged.

**G) Reports & Email Log**

**Purpose**

Operational visibility into report generation and delivery.

**UI components**

-   Table:

    -   Timestamp

    -   Subject

    -   Practitioner (if applicable)

    -   Recipients

    -   Template/version

    -   Status (sent/failed)

    -   Error reason

    -   Actions: View, Resend, Download

-   Filters:

    -   date range

    -   practitioner

    -   clinic

    -   status

    -   recipient domain (optional)

**Actions**

-   Resend (admin)

-   Download last generated PDF

-   View payload metadata (not content unless permitted)

**Audit**

Every resend logged.

**H) Rules Engine**

**Purpose**

Manage versioned rulesets and ensure reproducibility.

**UI components**

-   Rulesets list:

    -   version id

    -   created_at

    -   status (draft/staged/active)

    -   notes

-   Ruleset detail:

    -   diff view vs previous

    -   "activate" button (Super Admin / Rules Admin)

-   "Run regression checks" (optional future)

**Actions**

-   Activate ruleset

-   Rollback to previous

-   Mark as deprecated

**Audit**

Ruleset activations are critical and logged.

**I) Audit & Security**

**Purpose**

One place to investigate sensitive events.

**UI components**

-   Filters:

    -   event type

    -   actor user

    -   date range

    -   subject id

    -   practitioner id

-   Views:

    -   access grant changes

    -   role changes

    -   chart generation events

    -   report send events

    -   export events

**Actions**

-   Export audit slice (super admin only)

-   Flag user/practitioner

-   Lock subject (rare)

**J) Support Tools**

**Purpose**

Reduce support friction with safe tooling.

**Tools**

-   "Find duplicates" helper (same DOB + similar name)

-   "Access recovery" (restore accidentally revoked access)

-   "Email troubleshooting" (resend and view failure reasons)

-   "Consent override" (rare, with strict logging)

**Admin "Must-have" Safeguards (explicit)**

-   All admin actions write to audit_log

-   Subject access changes require reason notes (free text)

-   Reruns never overwrite, only append

-   Bulk export requires confirmation + logs + capability gate

**PRACTITIONER DASHBOARD SPEC (V1)**

**0) Practitioner Role Boundaries**

**Practitioner can**

-   View subjects assigned via active access grant

-   Create new managed-only subjects (clients without login)

-   Run charts (generates new chart records)

-   Generate reports (PDF)

-   Send reports via system email to registered emails

-   Add annotations (append-only)

**Practitioner cannot**

-   Edit chart outputs or derived constitutional results

-   Alter birth data after chart generation without leaving an audit
    trail (recommend: changes allowed only by creating a corrected
    subject revision or admin-assisted correction)

-   Export raw chart JSON in bulk (optional restriction)

**1) Navigation and IA**

**Left nav**

-   **Clients**

-   **Compare**

-   **New Client**

-   **Reports**

-   **Annotations**

-   **Settings**

**2) Screen Specs**

**A) Clients (Home)**

**Purpose**

See all clients under practitioner jurisdiction and find them fast.

**Data scope rule**

Subjects where:

-   subject_access.manager_profile_id = current practitioner profile id

-   subject_access.relationship_type = practitioner

-   subject_access.is_active = true

-   consent = granted/not_required (depending on your policy)

**UI components**

-   Search bar: name / email / notes

-   Filter chips (quick):

    -   ECM Type

    -   Subtype

    -   Consent status

    -   Last chart date

-   Filter drawer:

    -   Name contains

    -   DOB exact / DOB range

    -   ECM Type (multi)

    -   Subtype (multi)

    -   Last chart date range

    -   Has chart / no chart

    -   Tags (optional)

-   Table columns:

    -   Name

    -   DOB

    -   ECM type/subtype (latest snapshot)

    -   Last chart date

    -   Consent status

    -   Notes indicator

    -   Actions: View \| Run Chart \| Add to Compare

**Bulk actions**

-   Add selected to compare (max 8)

-   Generate reports (bulk optional later)

-   Email reports (bulk optional later)

**UX rule**

Hard cap compare selection at 8 with clear message.

**B) Client Detail**

**Purpose**

A single client workspace with history, charts, reports, annotations.

**Layout**

Top summary header:

-   Name

-   DOB, time, place

-   ECM type / subtype (read-only)

-   Consent status + expiry

-   Last chart date\
    Primary tabs:

1.  Overview

2.  Charts

3.  Reports

4.  Notes (Annotations)

**Tab 1: Overview**

-   Panoramic summary (like your end-user Section 0, but practitioner
    phrasing)

-   Strengths / sensitivities at a glance

-   "Key considerations" (non-prescriptive)

**Tab 2: Charts**

-   Timeline list of all chart runs:

    -   created_at

    -   ruleset version

    -   outcome summary

    -   open chart details

-   Button: **Run Updated Chart**

    -   Always creates new chart record

    -   Shows ruleset version used

**Tab 3: Reports**

-   Latest report preview card

-   Actions:

    -   Generate report (choose template/version)

    -   Download PDF

    -   Print

    -   Email report to registered emails

-   Email modal:

    -   Select recipient(s) from registered emails

    -   Add optional message

    -   Include annotations? toggle (default off)

    -   Confirm send

**Tab 4: Notes (Annotations)**

-   Add note:

    -   "Private to practitioner"

    -   "Include in report" toggle (only affects generated report
        content; does not change chart)

-   Notes are append-only; edits create new versions (recommended)

-   Each note can be linked to a chart id (best practice)

**Audit/Logging**

-   chart runs

-   report generations

-   report sends

-   annotation additions/edits\
    All should be logged.

**C) Compare (Up to 8)**

**Purpose**

Compare clients or compare chart versions.

**Entry points**

-   From client list via checkboxes

-   From chart detail view "Add to Compare"

**Compare modes**

1.  **Client compare** (default)

2.  **Chart compare** (optional toggle if selecting charts rather than
    clients)

**UI components**

-   Compare set chips (remove/replace)

-   Dimension selector:

    -   Snapshot

    -   Organ/system map

    -   Elements (if relevant)

    -   Food flags (if available)

    -   Mental/emotional tendencies

    -   Notes

-   Grid view (2x4) + detail drilldown per card

-   "Differences highlight" toggle

**Safety**

Show chart version & generation date prominently.\
Warn if mixed ruleset versions.

**D) New Client (Run Chart Without Client Login)**

**Purpose**

Create managed-only subject and run chart.

**Form**

Required:

-   Name

-   DOB\
    Optional but recommended:

-   birth time

-   birth place\
    Optional:

-   email(s)

-   notes

-   consent capture (required if your policy requires)

    -   consent status: pending/granted (your choice)

    -   method: verbal/written (optional field)

**Actions**

-   Create subject

-   Create subject_access link to practitioner

-   Generate chart immediately OR "save without running"

**Edge cases**

-   Duplicate detection:

    -   warn if existing subject with same name + DOB

    -   allow "link existing" or "create new anyway"

-   If linking existing:

    -   create subject_access = pending until consent

**E) Reports Center (Practitioner)**

**Purpose**

Manage reports across all clients.

**UI components**

-   Table:

    -   Report generated date

    -   Client

    -   Status (generated/sent)

    -   Last sent date

    -   Actions: Download \| Print \| Email \| Regenerate

-   Filters:

    -   client

    -   date range

    -   ECM type/subtype

    -   sent/not sent

**Safeguards**

-   Email only to "registered emails" stored for that client subject.

-   Every send creates a log entry.

**F) Annotations Center**

**Purpose**

See and manage all notes across clients.

**UI components**

-   Feed/table of notes:

    -   client

    -   created date

    -   linked chart version

    -   private vs include-in-report

-   Search notes content (optional)

-   Filter by:

    -   client

    -   date range

    -   include-in-report flag

**Actions**

-   Add note (routes to client)

-   Edit note (creates new version)

-   Toggle include-in-report (creates new version)

**G) Practitioner Settings**

**Sections**

-   Profile + credentials display

-   Clinic affiliation (read-only if managed by admin)

-   Default report template

-   Signature block

-   Email sending settings (from-name, reply-to if allowed)

-   Client cap and usage indicator (read-only display)

-   Notification preferences (optional)

**Practitioner "You forgot this" checklist (important additions)**

1.  **Consent capture and visibility**

    -   Practitioners need to see whether access is
        pending/granted/revoked.

2.  **Access expiry**

    -   Needs to be visible so clients aren't "free forever."

3.  **Ruleset version transparency**

    -   Every chart and report should reference the ruleset used.

4.  **Duplicate / merge handling**

    -   Practitioner should not merge---only request admin merge.

5.  **Client claiming flow**

    -   If a client buys their own subscription later, practitioner
        sees:

"Client now owns their dashboard. Your access continues by consent."

6.  **Audit friendliness**

    -   Practitioners should be able to see a lightweight activity log
        per client (charts run, reports sent, notes added).

**Shared Workflow Specs (Admin + Practitioner)**

**1) "Assign Existing Client to Practitioner"**

-   Practitioner requests access → subject_access.consent = pending

-   Admin approves OR client approves (depending on your policy)

-   Once granted → appears in practitioner client list

**2) "Client Without Login" → "Client Becomes User"**

-   Subject exists managed-only (owner_profile_id null)

-   Client creates account → owner_profile_id set

-   Practitioner access remains via subject_access (consent governed)

-   Client now has dashboard; practitioner sees "owned" badge

**3) Reporting & Email**

-   Report generation produces a PDF artifact (stored or generated on
    demand)

-   Sending uses backend mail service

-   Every send logged (status, timestamp, recipient list)
