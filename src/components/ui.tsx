import Link from 'next/link';
import type { ReactNode } from 'react';
import { cx } from '@/lib/format';

export function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        'rounded-lg border border-line-soft bg-paper shadow-[0_1px_0_rgba(11,31,58,0.04)]',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-line-soft pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-deep">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-2xl font-black tracking-[-0.03em] text-ink sm:text-[28px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </header>
  );
}

const badgeTones = {
  neutral: 'bg-mist text-muted ring-line',
  green: 'bg-[#e8f6ee] text-brand-deep ring-[#bfe3ce]',
  gold: 'bg-[#fdf3d7] text-[#7a5a00] ring-[#f0dba1]',
  red: 'bg-[#fdeceb] text-[#a3231a] ring-[#f4c7c3]',
  blue: 'bg-[#e8f4fa] text-[#085d78] ring-[#bfdfea]',
  purple: 'bg-[#f0ecfd] text-[#4a32a8] ring-[#d8cffa]',
} as const;

export type BadgeTone = keyof typeof badgeTones;

export function Badge({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] ring-1 ring-inset',
        badgeTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const noticeTones = {
  info: 'border-[#bfdfea] bg-[#f2fafd] text-[#085d78]',
  warning: 'border-[#f0dba1] bg-[#fffaf0] text-[#7a5a00]',
  danger: 'border-[#f4c7c3] bg-[#fff6f5] text-[#a3231a]',
  success: 'border-[#bfe3ce] bg-[#f4fbf7] text-brand-deep',
} as const;

export function Notice({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: keyof typeof noticeTones;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        'rounded-md border px-4 py-3 text-sm leading-relaxed',
        noticeTones[tone],
        className,
      )}
      role={tone === 'danger' ? 'alert' : undefined}
    >
      {title ? <p className="font-bold">{title}</p> : null}
      <div className={title ? 'mt-1' : undefined}>{children}</div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <p className="text-base font-bold text-ink">{title}</p>
      <p className="max-w-md text-sm text-muted">{description}</p>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  href,
  tone = 'neutral',
}: {
  label: string;
  value: number | string;
  hint?: string;
  href?: string;
  tone?: 'neutral' | 'green' | 'gold' | 'red' | 'blue';
}) {
  const accent = {
    neutral: 'text-ink',
    green: 'text-brand-deep',
    gold: 'text-[#7a5a00]',
    red: 'text-[#a3231a]',
    blue: 'text-[#085d78]',
  }[tone];

  const body = (
    <>
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
        {label}
      </p>
      <p className={cx('mt-2 text-3xl font-black tracking-[-0.04em]', accent)}>
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="rounded-lg border border-line-soft bg-paper p-5 shadow-[0_1px_0_rgba(11,31,58,0.04)] transition hover:border-brand-bright"
      >
        {body}
      </Link>
    );
  }

  return (
    <div className="rounded-lg border border-line-soft bg-paper p-5 shadow-[0_1px_0_rgba(11,31,58,0.04)]">
      {body}
    </div>
  );
}

export const buttonStyles = {
  primary:
    'inline-flex items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-bold text-white transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-50',
  secondary:
    'inline-flex items-center justify-center gap-2 rounded-md border border-line bg-paper px-4 py-2 text-sm font-bold text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-50',
  danger:
    'inline-flex items-center justify-center gap-2 rounded-md border border-[#f4c7c3] bg-[#fff6f5] px-4 py-2 text-sm font-bold text-[#a3231a] transition hover:border-[#d92d20] disabled:cursor-not-allowed disabled:opacity-50',
  green:
    'inline-flex items-center justify-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-50',
} as const;

export function ButtonLink({
  href,
  children,
  variant = 'secondary',
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof buttonStyles;
}) {
  return (
    <Link href={href} className={buttonStyles[variant]}>
      {children}
    </Link>
  );
}
