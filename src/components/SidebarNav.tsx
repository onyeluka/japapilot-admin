'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx } from '@/lib/format';
import {
  ApprovalIcon,
  AuditIcon,
  FeeIcon,
  GlobeIcon,
  LinkIcon,
  OverviewIcon,
  RoadmapIcon,
  RouteIcon,
  SchoolIcon,
} from './icons';

type NavItem = {
  href: string;
  label: string;
  icon: (props: { className?: string }) => React.ReactNode;
  badge?: boolean;
};

const primary: NavItem[] = [
  { href: '/', label: 'Overview', icon: OverviewIcon },
  { href: '/approvals', label: 'Approvals', icon: ApprovalIcon, badge: true },
];

const catalogue: NavItem[] = [
  { href: '/content/countries', label: 'Countries', icon: GlobeIcon },
  { href: '/content/routes', label: 'Routes', icon: RouteIcon },
  { href: '/content/fees', label: 'Fees', icon: FeeIcon },
  { href: '/content/schools', label: 'Schools', icon: SchoolIcon },
  { href: '/content/links', label: 'Links', icon: LinkIcon },
  { href: '/content/roadmaps', label: 'Roadmaps', icon: RoadmapIcon },
];

const secondary: NavItem[] = [
  { href: '/audit', label: 'Audit log', icon: AuditIcon },
];

function NavGroup({
  items,
  pending,
  pathname,
}: {
  items: NavItem[];
  pending: number;
  pathname: string;
}) {
  return (
    <ul className="space-y-0.5">
      {items.map((item) => {
        const active =
          item.href === '/'
            ? pathname === '/'
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              className={cx(
                'group flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-semibold transition',
                active
                  ? 'bg-white/10 text-white'
                  : 'text-white/60 hover:bg-white/5 hover:text-white',
              )}
            >
              <Icon
                className={cx(
                  'size-4 shrink-0',
                  active ? 'text-brand-bright' : 'text-white/45',
                )}
              />
              <span className="flex-1">{item.label}</span>
              {item.badge && pending > 0 ? (
                <span className="rounded-full bg-gold px-1.5 py-0.5 text-[10px] font-black leading-none text-ink">
                  {pending > 99 ? '99+' : pending}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function SidebarNav({ pending }: { pending: number }) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
      <NavGroup items={primary} pending={pending} pathname={pathname} />
      <div>
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
          Catalogue
        </p>
        <NavGroup items={catalogue} pending={pending} pathname={pathname} />
      </div>
      <div className="border-t border-white/10 pt-4">
        <NavGroup items={secondary} pending={pending} pathname={pathname} />
        <Link
          href="/setup"
          className="mt-0.5 flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-semibold text-white/50 transition hover:bg-white/5 hover:text-white"
        >
          <span className="grid size-4 place-items-center rounded-full border border-white/30 text-[9px] font-black">
            ?
          </span>
          Setup
        </Link>
      </div>
    </nav>
  );
}

/** Horizontal nav for narrow screens. */
export function MobileNav({ pending }: { pending: number }) {
  const pathname = usePathname();
  const items = [...primary, ...catalogue, ...secondary];

  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
      {items.map((item) => {
        const active =
          item.href === '/'
            ? pathname === '/'
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cx(
              'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition',
              active
                ? 'border-ink bg-ink text-white'
                : 'border-line bg-paper text-muted hover:text-ink',
            )}
          >
            {item.label}
            {item.badge && pending > 0 ? (
              <span className="rounded-full bg-gold px-1.5 text-[10px] font-black leading-4 text-ink">
                {pending > 99 ? '99+' : pending}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
