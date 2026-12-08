import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signOut } from '@/app/login/actions';
import { ShieldIcon } from '@/components/icons';
import { LoginForm } from '@/components/LoginForm';
import { Notice } from '@/components/ui';
import { getAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { user, admin } = await getAdmin();

  if (admin) {
    redirect('/');
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_30rem]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-ink px-10 py-12 text-white lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-24 size-[30rem] rounded-full border border-white/10"
        />

        <div className="relative flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-md bg-brand text-sm font-black">
            JP
          </span>
          <div>
            <p className="text-sm font-black tracking-[-0.02em]">JapaPilot</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Content admin
            </p>
          </div>
        </div>

        <div className="relative max-w-md">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
            The catalogue control room
          </p>
          <h1 className="mt-4 text-4xl font-black leading-[1.05] tracking-[-0.04em]">
            Every figure, checked before it ships.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/55">
            Edit country guides, route processes, fees, school listings, official
            links and roadmap templates. Changes wait here until a reviewer
            approves them, and every decision is logged.
          </p>

          <ul className="mt-8 space-y-3 text-[13px] text-white/60">
            {[
              'Pending revisions are diffed field by field',
              'Approving publishes atomically to the live table',
              'Full audit trail of who submitted and who approved',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <ShieldIcon className="mt-0.5 size-4 shrink-0 text-brand-bright" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-[11px] text-white/30">
          JapaPilot · Editorial operations
        </p>
      </section>

      <section className="flex items-center justify-center bg-mist px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="grid size-9 place-items-center rounded-md bg-ink text-[12px] font-black text-white">
              JP
            </span>
            <span className="text-sm font-black tracking-tight">
              JapaPilot content admin
            </span>
          </div>

          <h2 className="text-2xl font-black tracking-[-0.03em] text-ink">
            Sign in
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Use the account linked to your admin profile.
          </p>

          {error === 'forbidden' ? (
            <Notice tone="warning" title="Admin access required" className="mt-5">
              This account is signed in but is not an admin. Ask a superadmin to
              update your profile role.
            </Notice>
          ) : null}

          {user && !admin ? (
            <Notice tone="info" className="mt-5">
              Signed in as{' '}
              <span className="font-bold">{user.email}</span> without admin
              access.{' '}
              <form action={signOut}>
                <button
                  type="submit"
                  className="font-bold underline decoration-dotted underline-offset-2"
                >
                  Sign out
                </button>
              </form>
            </Notice>
          ) : null}

          <div className="mt-6 rounded-lg border border-line-soft bg-paper p-5 shadow-[0_1px_0_rgba(11,31,58,0.04)]">
            <LoginForm />
          </div>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-muted">
            Access is limited to profiles with role{' '}
            <code className="rounded bg-mist px-1 py-0.5 font-mono text-[10px] text-ink">
              admin
            </code>{' '}
            or{' '}
            <code className="rounded bg-mist px-1 py-0.5 font-mono text-[10px] text-ink">
              superadmin
            </code>
            .
          </p>

          <p className="mt-3 text-center text-[11px] text-muted">
            <Link href="/setup" className="font-semibold hover:text-ink">
              Setup instructions
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
