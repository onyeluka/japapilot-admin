import Link from 'next/link';
import { signOut } from '@/app/login/actions';
import { LogOutIcon } from '@/components/icons';
import { MobileNav, SidebarNav } from '@/components/SidebarNav';
import { requireAdmin } from '@/lib/auth';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { supabase, admin } = await requireAdmin();

  // Null when the workflow migration has not been applied yet; the setup page
  // explains what to run in that case.
  const { count } = await supabase
    .from('content_revisions')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'pending');

  const pending = count ?? 0;
  const name = admin.fullName ?? admin.email ?? 'Admin';

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col bg-ink text-white lg:flex">
        <div className="border-b border-white/10 px-4 py-5">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-brand text-[13px] font-black tracking-tight">
              JP
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-black tracking-[-0.02em]">
                JapaPilot
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
                Content admin
              </span>
            </span>
          </Link>
        </div>

        <SidebarNav pending={pending} />

        <div className="border-t border-white/10 px-4 py-4">
          <p className="truncate text-[13px] font-bold text-white/90">{name}</p>
          <p className="truncate text-[11px] text-white/40">
            {admin.email ?? 'Signed in'} · {admin.role}
          </p>
          <form action={signOut} className="mt-3">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5 text-[11px] font-bold text-white/60 transition hover:border-white/30 hover:text-white"
            >
              <LogOutIcon className="size-3.5" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 border-b border-line-soft bg-paper/95 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded bg-ink text-[11px] font-black text-white">
                JP
              </span>
              <span className="text-[13px] font-black tracking-tight">
                JapaPilot admin
              </span>
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-1.5 text-[11px] font-bold text-muted"
              >
                <LogOutIcon className="size-3.5" />
                Sign out
              </button>
            </form>
          </div>
          <MobileNav pending={pending} />
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>

        <footer className="border-t border-line-soft px-4 py-4 text-[11px] leading-relaxed text-muted sm:px-6 lg:px-10">
          Nothing edits the live app directly. Saves become pending revisions
          and are applied only after review.
        </footer>
      </div>
    </div>
  );
}
