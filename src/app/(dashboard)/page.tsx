import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ApprovalIcon,
  AuditIcon,
  FeeIcon,
  GlobeIcon,
  LinkIcon,
  RoadmapIcon,
  RouteIcon,
  SchoolIcon,
} from '@/components/icons';
import {
  Badge,
  ButtonLink,
  Card,
  EmptyState,
  Notice,
  PageHeader,
  StatCard,
} from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { ENTITIES, ENTITY_SLUGS } from '@/lib/entities';
import { formatDate, relativeTime } from '@/lib/format';

export const metadata: Metadata = { title: 'Overview' };

const ENTITY_ICONS: Record<
  string,
  (props: { className?: string }) => React.ReactNode
> = {
  countries: GlobeIcon,
  routes: RouteIcon,
  fees: FeeIcon,
  schools: SchoolIcon,
  links: LinkIcon,
  roadmaps: RoadmapIcon,
};

export default async function OverviewPage() {
  const { supabase, admin } = await requireAdmin();
  const cutoff = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const [catalogue, pendingCountRes, revisionsRes, auditRes] =
    await Promise.all([
      Promise.all(
        ENTITY_SLUGS.map(async (slug) => {
          const config = ENTITIES[slug];
          const [totalRes, staleRes] = await Promise.all([
            supabase
              .from(config.table)
              .select('*', { count: 'exact', head: true }),
            config.lastVerifiedField
              ? supabase
                  .from(config.table)
                  .select('*', { count: 'exact', head: true })
                  .lt(config.lastVerifiedField, cutoff)
              : Promise.resolve({ count: 0 }),
          ]);

          return {
            slug,
            config,
            total: totalRes.count ?? 0,
            stale: staleRes.count ?? 0,
          };
        }),
      ),
      supabase
        .from('content_revisions')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending'),
      supabase
        .from('content_revisions')
        .select(
          'id, entity, row_id, action, summary, submitted_at, submitted_email',
        )
        .eq('status', 'pending')
        .order('submitted_at', { ascending: false })
        .limit(4),
      supabase
        .from('content_audit_log')
        .select(
          'id, entity, row_id, action, actor_email, summary, created_at',
        )
        .order('created_at', { ascending: false })
        .limit(6),
    ]);

  const pendingTotal = pendingCountRes.count ?? 0;
  const pending = revisionsRes.data ?? [];
  const activity = auditRes.data ?? [];
  const workflowReady = !pendingCountRes.error && !revisionsRes.error;
  const totalEntries = catalogue.reduce((sum, item) => sum + item.total, 0);
  const totalStale = catalogue.reduce((sum, item) => sum + item.stale, 0);

  const entityLabel = (table: string) =>
    Object.values(ENTITIES).find((config) => config.table === table)?.label ??
    table;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`Signed in as ${admin.role}`}
        title="Overview"
        description="Everything the mobile app reads from the catalogue, with the review queue and the recent audit trail in one place."
        actions={
          <>
            <ButtonLink href="/approvals" variant="green">
              <ApprovalIcon className="size-4" />
              Review queue
              {pendingTotal > 0 ? (
                <span className="rounded-full bg-ink px-1.5 py-0.5 text-[10px] font-black leading-none">
                  {pendingTotal}
                </span>
              ) : null}
            </ButtonLink>
            <ButtonLink href="/audit">
              <AuditIcon className="size-4" />
              Audit log
            </ButtonLink>
          </>
        }
      />

      {!workflowReady ? (
        <Notice tone="warning" title="Review workflow not installed yet">
          The admin database objects are missing, so saving will fail. Follow
          the <Link href="/setup">setup steps</Link> to apply{' '}
          <code className="font-mono text-xs">
            supabase/migrations/20261208010000_content_workflow.sql
          </code>
          .
        </Notice>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Pending approvals"
          value={pendingTotal}
          hint={
            pendingTotal === 0
              ? 'Review queue is clear'
              : 'Waiting for a reviewer'
          }
          href="/approvals"
          tone={pendingTotal > 0 ? 'gold' : 'green'}
        />
        <StatCard
          label="Live records"
          value={totalEntries}
          hint="Across the six catalogues"
          tone="blue"
        />
        <StatCard
          label="Need re-verification"
          value={totalStale}
          hint="Last verified over 180 days ago"
          tone={totalStale > 0 ? 'red' : 'green'}
        />
      </div>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 className="text-sm font-black tracking-[-0.01em] text-ink">
            Catalogues
          </h2>
          <p className="text-[11px] text-muted">
            Reads are live. Writes always start a revision.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {catalogue.map(({ slug, config, total, stale }) => {
            const Icon = ENTITY_ICONS[slug] ?? GlobeIcon;

            return (
              <Link
                key={slug}
                href={`/content/${slug}`}
                className="group flex flex-col rounded-lg border border-line-soft bg-paper p-5 shadow-[0_1px_0_rgba(11,31,58,0.04)] transition hover:border-brand-bright hover:shadow-[0_8px_24px_rgba(11,31,58,0.06)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="grid size-9 place-items-center rounded-md"
                    style={{
                      backgroundColor: `${config.accent}14`,
                      color: config.accent,
                    }}
                  >
                    <Icon className="size-4.5" />
                  </span>
                  <span className="text-2xl font-black tracking-[-0.04em] text-ink">
                    {total}
                  </span>
                </div>
                <p className="mt-4 text-sm font-bold text-ink">{config.label}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                  {config.description}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {stale > 0 ? (
                    <Badge tone="red">{stale} stale</Badge>
                  ) : (
                    <Badge tone="green">Verified</Badge>
                  )}
                  <Badge tone="neutral">{config.table}</Badge>
                  <span className="ml-auto text-xs font-bold text-brand-deep opacity-0 transition group-hover:opacity-100">
                    Manage →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between gap-3 border-b border-line-soft px-5 py-3.5">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              Waiting for review
            </h2>
            <Link
              href="/approvals"
              className="text-[11px] font-bold text-brand-deep hover:underline"
            >
              Open queue
            </Link>
          </div>

          {pending.length === 0 ? (
            <EmptyState
              title="No pending revisions"
              description="Submissions from the catalogue editors will appear here."
            />
          ) : (
            <ul className="divide-y divide-line-soft">
              {pending.map((revision) => {
                const config = Object.values(ENTITIES).find(
                  (candidate) => candidate.table === revision.entity,
                );

                return (
                  <li
                    key={revision.id}
                    className="flex items-start justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-1.5 text-[13px] font-bold text-ink">
                        <Badge
                          tone={
                            revision.action === 'delete'
                              ? 'red'
                              : revision.action === 'create'
                                ? 'green'
                                : 'blue'
                          }
                        >
                          {revision.action}
                        </Badge>
                        {config?.singular ?? revision.entity}
                      </p>
                      <p className="mt-1 truncate font-mono text-xs text-muted">
                        {revision.row_id}
                      </p>
                      {revision.summary ? (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                          {revision.summary}
                        </p>
                      ) : null}
                    </div>
                    <p className="shrink-0 text-[11px] text-muted">
                      {relativeTime(revision.submitted_at)}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-3 border-b border-line-soft px-5 py-3.5">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              Recent activity
            </h2>
            <Link
              href="/audit"
              className="text-[11px] font-bold text-brand-deep hover:underline"
            >
              Full audit log
            </Link>
          </div>

          {activity.length === 0 ? (
            <EmptyState
              title="Nothing logged yet"
              description="Submissions, approvals and rejections are recorded here permanently."
            />
          ) : (
            <ul className="divide-y divide-line-soft">
              {activity.map((entry) => (
                <li key={entry.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink">
                      <Badge
                        tone={
                          entry.action === 'approved'
                            ? 'green'
                            : entry.action === 'rejected'
                              ? 'red'
                              : 'neutral'
                        }
                      >
                        {entry.action}
                      </Badge>
                      {entityLabel(entry.entity)}
                    </p>
                    <p className="shrink-0 text-[11px] text-muted">
                      {relativeTime(entry.created_at)}
                    </p>
                  </div>
                  <p className="mt-1.5 truncate text-[11px] text-muted">
                    {entry.actor_email ?? 'Unknown actor'} ·{' '}
                    <span className="font-mono">{entry.row_id}</span>
                  </p>
                  {entry.summary ? (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {entry.summary}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            Review policy
          </p>
          <p className="mt-1.5 text-sm text-ink">
            A revision can be approved by any admin, including the person who
            submitted it. The audit log flags self-reviewed changes.
          </p>
        </div>
        <p className="shrink-0 text-xs text-muted">
          Anything last verified before {formatDate(cutoff)} is flagged stale.
        </p>
      </Card>
    </div>
  );
}
