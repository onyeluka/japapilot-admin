import type { Metadata } from 'next';
import Link from 'next/link';
import { AuditIcon } from '@/components/icons';
import {
  Badge,
  ButtonLink,
  Card,
  EmptyState,
  Notice,
  PageHeader,
} from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { ENTITIES, ENTITY_SLUGS, getEntity } from '@/lib/entities';
import { describeWorkflowError } from '@/lib/errors';
import { formatDateTime, previewValue, relativeTime } from '@/lib/format';

export const metadata: Metadata = { title: 'Audit log' };

type PageProps = {
  searchParams: Promise<{ entity?: string }>;
};

const ACTION_TONE = {
  submitted: 'blue',
  approved: 'green',
  rejected: 'red',
} as const;

const CHANGE_TONE = {
  create: 'green',
  update: 'blue',
  delete: 'red',
} as const;

export default async function AuditPage({ searchParams }: PageProps) {
  const { entity } = await searchParams;
  const { supabase } = await requireAdmin();
  const activeConfig = entity ? getEntity(entity) : null;

  let query = supabase
    .from('content_audit_log')
    .select(
      'id, revision_id, entity, row_id, action, actor_email, summary, details, created_at',
    )
    .order('created_at', { ascending: false })
    .limit(200);

  if (activeConfig) {
    query = query.eq('entity', activeConfig.table);
  }

  const { data, error } = await query;
  const entries = data ?? [];

  const labelFor = (table: string) =>
    Object.values(ENTITIES).find((config) => config.table === table)?.label ??
    table;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Accountability"
        title="Audit log"
        description="An append-only record of every submission, approval and rejection. Entries include the previous and proposed snapshots for approved changes."
        actions={
          <ButtonLink href="/approvals">Review queue</ButtonLink>
        }
      />

      {error ? (
        <Notice tone="danger" title="Could not load the audit log">
          {describeWorkflowError(error.message)}
        </Notice>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5">
        <Link
          href="/audit"
          className={
            !activeConfig
              ? 'rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white'
              : 'rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-bold text-muted hover:text-ink'
          }
        >
          All
        </Link>
        {ENTITY_SLUGS.map((slug) => {
          const config = ENTITIES[slug];
          const active = activeConfig?.slug === slug;

          return (
            <Link
              key={slug}
              href={`/audit?entity=${slug}`}
              className={
                active
                  ? 'rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white'
                  : 'rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-bold text-muted hover:text-ink'
              }
            >
              {config.label}
            </Link>
          );
        })}
      </div>

      {entries.length === 0 ? (
        <Card>
          <EmptyState
            title="No audit entries yet"
            description="The first submitted revision will create the first entry. Records cannot be edited after they are written."
            action={
              <ButtonLink href="/" variant="green">
                <AuditIcon className="size-4" />
                Back to overview
              </ButtonLink>
            }
          />
        </Card>
      ) : (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-5 py-3.5">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              {activeConfig ? activeConfig.label : 'All catalogues'}
            </h2>
            <p className="text-[11px] text-muted">
              Showing {entries.length} most recent{' '}
              {entries.length === 200 ? '(200 max)' : ''}
            </p>
          </div>

          <ul className="divide-y divide-line-soft">
            {entries.map((entry) => {
              const details = (entry.details ?? {}) as Record<string, unknown>;
              const change =
                typeof details.change === 'string' ? details.change : null;
              const note =
                typeof details.note === 'string' ? details.note : null;
              const selfReviewed = details.self_reviewed === true;
              const hasSnapshots =
                details.previous !== undefined || details.payload !== undefined;

              return (
                <li key={entry.id}>
                  <details className="group">
                    <summary className="flex cursor-pointer flex-wrap items-center gap-x-2 gap-y-1.5 px-5 py-3 [&::-webkit-details-marker]:hidden">
                      <span
                        className={
                          entry.action === 'approved'
                            ? 'size-2 shrink-0 rounded-full bg-brand'
                            : entry.action === 'rejected'
                              ? 'size-2 shrink-0 rounded-full bg-danger'
                              : 'size-2 shrink-0 rounded-full bg-cyan'
                        }
                        aria-hidden="true"
                      />
                      <span className="text-[13px] font-bold text-ink">
                        {labelFor(entry.entity)}
                      </span>
                      <Badge
                        tone={
                          ACTION_TONE[
                            entry.action as keyof typeof ACTION_TONE
                          ] ?? 'neutral'
                        }
                      >
                        {entry.action}
                      </Badge>
                      {change ? (
                        <Badge
                          tone={
                            CHANGE_TONE[
                              change as keyof typeof CHANGE_TONE
                            ] ?? 'neutral'
                          }
                        >
                          {change}
                        </Badge>
                      ) : null}
                      {selfReviewed ? (
                        <Badge tone="gold">self-reviewed</Badge>
                      ) : null}
                      <span className="min-w-0 max-w-[16rem] truncate font-mono text-[11px] text-muted">
                        {entry.row_id}
                      </span>
                      <span className="ml-auto shrink-0 text-[11px] text-muted">
                        {relativeTime(entry.created_at)}
                      </span>
                    </summary>

                    <div className="space-y-3 border-t border-line-soft bg-mist/40 px-5 py-4">
                      <dl className="grid gap-2 text-xs sm:grid-cols-2">
                        <div>
                          <dt className="font-bold text-muted">Actor</dt>
                          <dd className="mt-0.5 text-ink">
                            {entry.actor_email ?? 'Unknown'}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-bold text-muted">When</dt>
                          <dd className="mt-0.5 text-ink">
                            {formatDateTime(entry.created_at)}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="font-bold text-muted">Summary</dt>
                          <dd className="mt-0.5 leading-relaxed text-ink">
                            {entry.summary ?? 'No summary supplied.'}
                          </dd>
                        </div>
                        {note ? (
                          <div className="sm:col-span-2">
                            <dt className="font-bold text-muted">
                              Reviewer note
                            </dt>
                            <dd className="mt-0.5 leading-relaxed text-ink">
                              {note}
                            </dd>
                          </div>
                        ) : null}
                        <div>
                          <dt className="font-bold text-muted">Revision</dt>
                          <dd className="mt-0.5 break-all font-mono text-[10px] text-muted">
                            {entry.revision_id ?? '—'}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-bold text-muted">Table</dt>
                          <dd className="mt-0.5 font-mono text-[10px] text-muted">
                            {entry.entity}
                          </dd>
                        </div>
                      </dl>

                      {hasSnapshots ? (
                        <div className="grid gap-3 lg:grid-cols-2">
                          {details.previous !== undefined ? (
                            <div>
                              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                                Before
                              </p>
                              <pre className="max-h-64 overflow-auto rounded border border-line bg-paper p-3 font-mono text-[10px] leading-relaxed text-ink">
                                {previewValue(details.previous, 4000)}
                              </pre>
                            </div>
                          ) : null}
                          {details.payload !== undefined ? (
                            <div>
                              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                                Approved snapshot
                              </p>
                              <pre className="max-h-64 overflow-auto rounded border border-line bg-paper p-3 font-mono text-[10px] leading-relaxed text-ink">
                                {previewValue(details.payload, 4000)}
                              </pre>
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        <pre className="max-h-48 overflow-auto rounded border border-line bg-paper p-3 font-mono text-[10px] leading-relaxed text-ink">
                          {JSON.stringify(details, null, 2)}
                        </pre>
                      )}
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <p className="text-[11px] leading-relaxed text-muted">
        Audit rows are written only by the database workflow functions. There is
        no update or delete path for them from the app.
      </p>
    </div>
  );
}
