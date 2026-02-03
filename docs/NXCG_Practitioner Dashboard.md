Great---let's define **two dashboards** (Practitioner + Super Admin) in
a way your team can build straight from: screens, capabilities,
safeguards, data needs, and UX details with audit, consent, caps,
exports.

**Practitioner Dashboard**

**Practitioner goals**

1.  See *all subjects (clients) under their jurisdiction*

2.  Quickly find/segment clients (search + filters)

3.  Open a client and understand them fast (overview + chart history)

4.  Compare up to **8 charts** side-by-side

5.  Generate charts for new clients (even without client login)

6.  Send/print reports (without the practitioner altering constitutional
    results)

7.  Add annotations (private + optionally shareable with client)

**Practitioner Information Architecture**

**Left nav (suggested)**

-   **Clients**

-   **Compare**

-   **New Client / Run Chart**

-   **Reports**

-   **Annotations**

-   **Settings** (signature, clinic affiliation, defaults)

You can also merge "Compare" into the Clients page as a mode---either
works.

**Screen 1 --- Clients List (Home)**

**Purpose**

Fast triage + discovery + filtering.

**Data scope rule**

Practitioner sees subjects where there is an active access grant:

-   subject_access.manager_profile_id = practitioner_profile_id

-   relationship_type = practitioner

-   is_active = true

-   consent status granted (or not_required depending on your policy)

**UI layout**

**Top bar**

-   Search input: "Search name / email / notes"

-   Quick filter chips: ECM Type, Subtype, Consent status,
    Active/Expired access, Clinic

**Filter panel (left drawer or modal)**

-   Name (contains)

-   DOB range (from--to)

-   DOB exact (date picker)

-   ECM Type (multi-select)

-   Subtype (multi-select)

-   Chart status (has chart / no chart)

-   Last chart date (range)

-   Created date (range)

-   Tags (if you add them)

-   Consent: pending / granted / revoked

-   Access expiry: expiring in 30/60/90 days

**Client table columns**

-   Name

-   DOB

-   ECM Type

-   Subtype

-   Last chart date

-   Last report sent (date)

-   Consent status

-   Notes indicator (📝)

-   Actions: View \| Compare checkbox \| Run new chart \| Report

**Bulk actions**

-   Add to compare (up to 8)

-   Export list CSV (optional; admins may restrict)

-   Send report reminder (optional)

**Safeguard**

-   Hard stop at 8 compare selections with clear microcopy:

You can compare up to 8 charts at a time to keep results readable.

**Screen 2 --- Client Detail**

**Purpose**

One client, full context, no ability to change results.

**Sections**

1.  **Client Snapshot (top)**

    -   Name, DOB, birth time, location (if stored)

    -   ECM Type + Subtype (read-only)

    -   Key "at a glance" summary (the panoramic overview)

    -   Consent and access expiry

2.  **Charts Timeline**

    -   List of generated charts with:

        -   date/time generated

        -   version (ruleset version)

        -   major outputs

        -   button: "Open chart"

    -   CTA: **Run Updated Chart** (if allowed; see safeguards below)

3.  **Reports**

    -   Latest generated report

    -   Download PDF

    -   Print

    -   Send via email (to registered emails)

    -   Report history log (sent dates, recipients)

4.  **Annotations**

    -   Practitioner notes (private)

    -   Optional "Share with client" notes (if client has an account or
        if you email a report with included notes)

    -   Timestamped, immutable edits (append-only recommended)

**Permission rule**

-   Practitioner cannot edit constitutional results (chart outputs)

-   Practitioner can create annotations linked to a specific chart
    version

**Safeguard suggestion (important)**\
If a chart is re-run, it should always:

-   create a *new chart record*

-   never overwrite old chart data

This preserves auditability.

**Screen 3 --- Compare (Up to 8 Charts)**

**Purpose**

Pattern recognition across clients or across time (same client multiple
charts, if you allow).

**Two compare modes**

1.  **Client-to-client compare** (most common)

2.  **Time-series compare** for one client (optional toggle)

**UI design (very buildable)**

**Top**

-   Compare set (chips with names) + "Remove" + "Replace"

-   Compare dimension selector:

    -   Constitution overview

    -   Organ/system map

    -   Element totals

    -   Food flags

    -   Mental/emotional patterns

    -   Notes (practitioner annotations)

**Main view**

-   A grid of up to 8 "cards" (2×4 on desktop, carousel on mobile)

-   Each card shows a normalized summary

-   A "diff" view toggle to highlight similarities/differences

**Minimum viable compare**

-   Show: ECM Type, Subtype, strongest systems, sensitive systems, key
    flags

-   Show: element distribution (if present)

-   Show: any notable rule conflicts or missing elements (if your engine
    produces these)

**Safeguards**

-   Clear indication of chart version & date on each card

-   A warning if charts were generated under different ruleset versions:

Some charts were generated under different ruleset versions. Comparisons
may differ slightly.

**Screen 4 --- New Client / Run Chart**

**Purpose**

Allow chart generation for someone not yet in DB, and assignment of
existing clients.

**Two paths**

**Path A: Create new client profile (no login)**

Form fields:

-   Full name (required)

-   DOB (required)

-   Birth time (optional but encouraged)

-   Birth place (optional but encouraged)

-   Email(s) (optional---used for sending report)

-   Consent checkbox (required if you enforce)

CTA:

-   **Generate Chart**\
    Creates:

-   subject (profile for report)

-   subject_access link to practitioner

-   constitutional_chart entry

**Path B: Assign existing client**

Search existing subjects (with explicit consent requirements):

-   by email / name / DOB

-   if found, practitioner requests access (consent workflow):

    -   status pending until approved by admin or client, depending on
        your policy

**Screen 5 --- Reports Center**

**Purpose**

Central place to generate/print/email without hunting.

**Features**

-   List of reports generated

-   Filter by: date, client, ECM Type, subtype, sent/not sent

-   Actions:

    -   Download PDF

    -   Print

    -   Email report (to registered emails)

    -   Include annotations (toggle)

**Important note on "email them using registered emails"**\
In practice, the app will:

-   send via your backend (e.g., Supabase Edge Function + email
    provider)

-   log every send in audit_log / report_send_log

The UI should show:

-   recipients

-   timestamp

-   delivery status (sent/failed)

**Practitioner Settings (small but crucial)**

-   Clinic affiliation (if relevant)

-   Default report template selection

-   Signature block (name, credentials, disclaimer)

-   Default "include notes" behavior

-   Notification preferences (optional)

**What you forgot (and you'll want)**

1.  **Consent status + proof** (especially for practitioner-managed
    clients)

2.  **Access expiry & renewal** (so clients don't become "free forever")

3.  **Client cap enforcement visibility**

    -   "You have 12/15 active clients"

4.  **Immutable audit trail**

    -   chart generation events

    -   report sends

    -   annotation creation/edits

5.  **Ruleset version display**

    -   supports clinical integrity and debugging

**Super Admin Dashboard**

**Admin goals**

1.  See global system health and usage

2.  Manage practitioners, roles, and clinic memberships

3.  Enforce pricing rules (caps, expiry, renewals)

4.  Handle consent disputes / revocations

5.  Monitor reports & emailing activity

6.  View and debug chart generation (without changing outputs manually)

**Admin Information Architecture**

**Left nav**

-   **Overview**

-   **Users & Roles**

-   **Practitioners**

-   **Clinics**

-   **Subjects (All)**

-   **Charts**

-   **Reports / Email Log**

-   **Rules Engine**

-   **Audit & Security**

-   **Support Tools**

**Screen A --- Admin Overview**

Widgets:

-   New users (7/30 days)

-   New subjects created (7/30 days)

-   Charts generated (7/30 days)

-   Top ECM types distribution (counts)

-   Practitioner utilization (active clients per practitioner)

-   Email sending health (success/fail rates)

**Screen B --- Practitioners Management**

Table:

-   Practitioner name / email

-   Clinic

-   Role(s)

-   Subscription tier

-   Active client count / cap

-   Last activity

-   Actions:

    -   Upgrade/downgrade tier

    -   Set cap

    -   Suspend access

    -   View practitioner activity log

**Safeguards**

-   Tier changes should not retroactively grant access beyond cap
    without admin intent.

**Screen C --- Clinics**

-   Create clinic

-   Add/remove members

-   Roles within clinic (practitioner, admin, assistant)

-   Clinic-level cap (optional)

-   Transfer clients between practitioners (with audit log)

**Screen D --- Subjects (All people with reports)**

Global search & filter:

-   name, DOB, ECM type, subtype

-   owner_profile_id exists? (self user vs managed-only)

-   managed by (practitioner/parent)

-   consent status

-   access expiry

Admin actions:

-   Fix duplicate subjects (merge workflow)

-   Revoke access grants

-   Reassign manager

-   Lock subject (rare; for support incidents)

**Screen E --- Charts**

-   View chart records

-   Filter by ruleset version

-   Error logs / failed generations

-   Re-run chart using current ruleset (admin-only)

-   Compare two versions for debugging (internal)

**Important**\
Admins still shouldn't "edit results."\
They can **re-run** with a different ruleset version, which creates a
new chart record.

**Screen F --- Reports / Email Log**

-   Every report generated and sent

-   Who sent it

-   Recipient(s)

-   Status

-   Failure reasons

-   Resend controls (admin)

**Screen G --- Rules Engine**

-   Versioned constitution rules list

-   Activate a ruleset version

-   A/B staging vs production (optional)

-   Notes and change logs

**Screen H --- Audit & Security**

-   Access grants created/revoked

-   Login anomalies

-   Bulk exports

-   Permission changes

-   Practitioner activity summaries

**Key Data Requirements (to make this buildable)**

To support your requested filtering/search:

-   Store **name**, **DOB**, **ECM Type**, **Subtype** directly on the
    subject or on latest chart snapshot

-   If ECM/Subtype are chart-derived, cache latest values on subject for
    performance

-   Indexes for:

    -   subject.name (text search)

    -   subject.dob

    -   subject.ecm_type

    -   subject.subtype

    -   subject_access.manager_profile_id

    -   chart.subject_id + chart.created_at

**Permission Rules (non-negotiable)**

-   Practitioners:

    -   can create subjects (clients) and run charts

    -   can view only subjects they manage (active access)

    -   cannot alter chart outputs

    -   can add annotations (append-only preferred)

    -   can generate reports and send to registered emails

-   Super Admin:

    -   can see everything

    -   can manage roles, caps, clinics, access grants

    -   can re-run charts, not "edit results"

If you want, next I can turn this into:

1.  a **Figma-ready screen list with component breakdowns** (tables,
    filters, modals, compare grid)

2.  a **developer-ready query map** (exact queries for "all clients
    under jurisdiction," filters, compare selection, etc.)

3.  the **report/email workflow spec** (templates, logs, resend, failure
    handling)

This is a very buildable dashboard set---especially with your schema's
access-relationship design.
