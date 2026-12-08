# JapaPilot content admin

A small Next.js app for editing the catalogue the mobile app reads from
Supabase. Writes never touch the live tables directly: every save becomes a
`content_revisions` row, and an admin approves or rejects it. Approvals and
submissions are appended to `content_audit_log`.

## Catalogues

| Admin section | Live table       | Primary key | "Last verified" column |
| ------------- | ---------------- | ----------- | ---------------------- |
| Countries     | `country_guides` | `code`      | `last_reviewed`        |
| Routes        | `process_guides` | `id`        | `last_verified`        |
| Fees          | `route_fees`     | `id`        | `last_verified`        |
| Schools       | `school_listings`| `id`        | `last_reviewed`        |
| Links         | `official_links` | `id`        | `last_verified`        |
| Roadmaps      | `roadmaps`       | `id`        | `last_reviewed`        |

Field definitions, list columns and defaults all live in
`src/lib/entities.ts`. Adding a column is one edit there plus a migration if the
column does not exist yet.

## Run it

```bash
cd admin
npm install
cp .env.local.example .env.local   # fill in the URL and anon key
npm run dev
```

Open http://localhost:3000. Sign in with an account whose
`public.profiles.role` is `admin` or `superadmin`.

```bash
npm run typecheck
npm run build
```

## Database setup

Apply `supabase/migrations/20261208010000_content_workflow.sql` to the project
the Expo app uses (SQL editor or `supabase db push`). It adds:

- `content_revisions` — pending and historical snapshots, read-only to admins.
- `content_audit_log` — append-only record of submissions and decisions.
- `is_content_admin()` — role helper used by RLS.
- `submit_content_revision(...)` and `review_content_revision(...)` — the only
  write path. Both are `security definer` and re-check the caller's role.

The `/setup` screen in the app shows the same steps and live diagnostics.

To promote the first admin, sign in once so the profile row exists, then:

```sql
update public.profiles
set role = 'superadmin'
where email = 'you@example.com';
```

## Guardrails

- Reference tables are read-only for API clients; live writes happen inside the
  approval function after its role check.
- A row can have only one pending revision at a time (partial unique index).
- Approval applies the stored snapshot with real column names from
  `information_schema`, so a tampered payload cannot invent columns.
- The audit log stores the previous and approved snapshots, the actor email and
  a `self_reviewed` flag when the submitter approves their own change.
- `route_fees` keeps its existing direct admin write policy for the mobile app;
  this admin also routes fee edits through the review queue.
