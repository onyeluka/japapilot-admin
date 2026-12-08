import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckIcon, ShieldIcon } from '@/components/icons';
import { Badge, Card, Notice, PageHeader } from '@/components/ui';
import { getAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Setup' };

const SQL_PROMOTE = `-- Run once in the Supabase SQL editor.
-- The profile row is created when the user first signs in.
update public.profiles
set role = 'superadmin'
where email = 'you@example.com';

select id, email, role from public.profiles;`;

const SQL_CHECK = `-- Confirm the workflow objects exist.
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in ('content_revisions', 'content_audit_log');

select proname
from pg_proc
where proname in ('submit_content_revision', 'review_content_revision');`;

const CLI_PUSH = `# From the repository root, with the Supabase CLI linked
supabase link --project-ref <project-ref>
supabase db push`;

export default async function SetupPage() {
  const { user, admin, supabase } = await getAdmin();

  const envReady = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  const workflow = admin
    ? await supabase
        .from('content_revisions')
        .select('id', { count: 'exact', head: true })
    : null;

  const workflowReady = workflow ? !workflow.error : null;

  return (
    <div className="min-h-dvh bg-mist">
      <header className="border-b border-line-soft bg-ink text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded bg-brand text-[11px] font-black">
              JP
            </span>
            <span className="text-sm font-black tracking-tight">
              JapaPilot admin
            </span>
          </Link>
          <Link
            href={admin ? '/' : '/login'}
            className="rounded-md border border-white/20 px-3 py-1.5 text-xs font-bold text-white/80 transition hover:border-white/40 hover:text-white"
          >
            {admin ? 'Back to dashboard' : 'Back to sign in'}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8">
        <PageHeader
          eyebrow="One-time configuration"
          title="Setup"
          description="The admin app is a thin Next.js client. Everything that protects content lives in Postgres: role checks, the revision queue and the audit log."
        />

        <div className="mt-6 grid gap-2 sm:grid-cols-3">
          <Card className="p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              Environment
            </p>
            <p className="mt-2">
              {envReady ? (
                <Badge tone="green">Configured</Badge>
              ) : (
                <Badge tone="red">Missing</Badge>
              )}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              Workflow tables
            </p>
            <p className="mt-2">
              {workflowReady === null ? (
                <Badge tone="neutral">
                  {user ? 'Admin role required' : 'Sign in to check'}
                </Badge>
              ) : workflowReady ? (
                <Badge tone="green">Installed</Badge>
              ) : (
                <Badge tone="red">Not installed</Badge>
              )}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              Your access
            </p>
            <p className="mt-2">
              {admin ? (
                <Badge tone="green">{admin.role}</Badge>
              ) : user ? (
                <Badge tone="gold">No admin role</Badge>
              ) : (
                <Badge tone="neutral">Signed out</Badge>
              )}
            </p>
          </Card>
        </div>

        {!envReady ? (
          <Notice tone="danger" className="mt-6" title="Add the environment file">
            Create <code className="font-mono text-xs">admin/.env.local</code>{' '}
            with{' '}
            <code className="font-mono text-xs">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{' '}
            and{' '}
            <code className="font-mono text-xs">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{' '}
            from the same Supabase project the Expo app uses. Never put the
            service-role key here.
          </Notice>
        ) : null}

        <ol className="mt-8 space-y-6">
          <li>
            <StepHeading number="01" title="Point at the same project" />
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Copy the project URL and anon key from{' '}
              <code className="font-mono text-xs">admin/.env.local.example</code>{' '}
              into <code className="font-mono text-xs">admin/.env.local</code>.
              The admin uses the signed-in user&apos;s JWT, so RLS and the role
              checks apply exactly as they do for the mobile app.
            </p>
          </li>

          <li>
            <StepHeading number="02" title="Apply the migrations" />
            <p className="mt-2 text-sm leading-relaxed text-muted">
              The workflow lives in{' '}
              <code className="font-mono text-xs">
                supabase/migrations/20261208010000_content_workflow.sql
              </code>
              . Push it with the CLI, or paste the file into the Supabase SQL
              editor and run it once.
            </p>
            <CodeBlock>{CLI_PUSH}</CodeBlock>
          </li>

          <li>
            <StepHeading number="03" title="Promote the first admin" />
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Sign in to the app (or the admin) once so a{' '}
              <code className="font-mono text-xs">profiles</code> row exists,
              then set its role to{' '}
              <code className="font-mono text-xs">admin</code> or{' '}
              <code className="font-mono text-xs">superadmin</code>. Only those
              two roles can open this app or call the review functions.
            </p>
            <CodeBlock>{SQL_PROMOTE}</CodeBlock>
          </li>

          <li>
            <StepHeading number="04" title="Verify" />
            <p className="mt-2 text-sm leading-relaxed text-muted">
              The checks at the top of this page should all be green. If the
              workflow tables show as missing after running the migration,
              refresh this page — the schema cache may still be warming up.
            </p>
            <CodeBlock>{SQL_CHECK}</CodeBlock>
          </li>
        </ol>

        <Card className="mt-8 p-5">
          <div className="flex items-start gap-3">
            <ShieldIcon className="mt-0.5 size-5 shrink-0 text-brand" />
            <div>
              <p className="text-sm font-bold text-ink">How the guardrails work</p>
              <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted">
                {[
                  'Live catalogue tables stay read-only to API clients; only the security-definer review function writes to them.',
                  'submit_content_revision stores the proposed snapshot plus the previous row, so reviewers see an exact diff.',
                  'review_content_revision checks the caller’s profile role again before applying or rejecting.',
                  'Every submit, approve and reject is appended to content_audit_log, including self-review flags.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckIcon className="mt-1 size-3.5 shrink-0 text-brand" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        <p className="mt-6 text-[11px] leading-relaxed text-muted">
          Roles are stored in {''}
          <code className="font-mono text-[10px]">public.profiles.role</code>.
          The helper{' '}
          <code className="font-mono text-[10px]">is_content_admin()</code>{' '}
          accepts {ADMIN_ROLE_LIST}.
        </p>
      </main>
    </div>
  );
}

const ADMIN_ROLE_LIST = (
  <>
    <code className="font-mono text-[10px]">admin</code> and{' '}
    <code className="font-mono text-[10px]">superadmin</code>
  </>
);

function StepHeading({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-black text-white">
        {number}
      </span>
      <h2 className="text-base font-black tracking-[-0.01em] text-ink">
        {title}
      </h2>
    </div>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-md border border-line bg-ink-deep p-4 font-mono text-[11px] leading-relaxed text-[#d9e5dd]">
      {children}
    </pre>
  );
}
