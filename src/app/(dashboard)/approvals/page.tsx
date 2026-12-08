import type { Metadata } from 'next';
import Link from 'next/link';
import { approveRevision, rejectRevision } from '@/app/actions/content';
import {
  ApprovalIcon,
  AuditIcon,
  CheckIcon,
  XIcon,
} from '@/components/icons';
import {
  Badge,
  ButtonLink,
  Card,
  EmptyState,
  Notice,
  PageHeader,
} from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { diffRows } from '@/lib/diff';
import { ENTITIES, ENTITY_SLUGS, getEntity } from '@/lib/entities';
import { describeWorkflowError } from '@/lib/errors';
import { formatDateTime, previewValue, relativeTime } from '@/lib/format';

export const metadata: Metadata = { title: 'Approvals' };

type PageProps = {
  searchParams: Promise<{
    ok?: string;
    error?: string;
    submitted?: string;
    entity?: string;
  }>;
};

const ACTION_TONE = {
  create: 'green',
  update: 'blue',
  delete: 'red',
} as const;

export default async function ApprovalsPage({ searchParams }: PageProps) {
  const { ok, error, submitted, entity } = await searchParams;
  const { supabase, admin } = await requireAdmin();

  const activeConfig = entity ? getEntity(entity) : null;

  let query = supabase
    .from('content_revisions')
    .select(
      'id, entity, row_id, action, payload, previous, summary, submitted_at, submitted_email, status',
    )
    .eq('status', 'pending')
    .order('submitted_at', { ascending: false })
    .limit(100);

  if (activeConfig) {
    query = query.eq('entity', activeConfig.table);
  }

  const { data, error: queryError } = await query;
  const revisions = data ?? [];

  const configFor = (table: string) =>
    Object.values(ENTITIES).find((config) => config.table === table) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Review workflow"
        title="Approvals"
        description="Each submission is a complete snapshot of the row. Approving publishes it to the live table in one transaction and writes an audit entry."
        actions={
          <ButtonLink href="/audit">
            <AuditIcon className="size-4" />
            Audit log
          </ButtonLink>
        }
      />

      {submitted ? (
        <Notice tone="success" title="Revision submitted">
          It is now waiting below. The live catalogue has not changed yet.
        </Notice>
      ) : null}

      {ok === 'approved' ? (
        <Notice tone="success" title="Approved and published">
          The live table now matches the approved snapshot.
        </Notice>
      ) : null}

      {ok === 'rejected' ? (
        <Notice tone="info" title="Revision rejected">
          The submission was closed without touching the live catalogue.
        </Notice>
      ) : null}

      {error ? (
        <Notice tone="danger" title="Could not review that revision">
          {describeWorkflowError(error)}
        </Notice>
      ) : null}

      {queryError ? (
        <Notice tone="danger" title="Could not load the review queue">
          {describeWorkflowError(queryError.message)}
        </Notice>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5">
        <Link
          href="/approvals"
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
              href={`/approvals?entity=${slug}`}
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

      {revisions.length === 0 ? (
        <Card>
          <EmptyState
            title="Review queue is clear"
            description="New submissions from the catalogue screens will appear here with a field-by-field diff."
            action={
              <ButtonLink href="/" variant="green">
                <ApprovalIcon className="size-4" />
                Back to overview
              </ButtonLink>
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {revisions.map((revision) => {
            const config = configFor(revision.entity);
            const changes = diffRows(
              (revision.previous ?? null) as Record<string, unknown> | null,
              (revision.payload ?? null) as Record<string, unknown> | null,
            );
            const labels = new Map(
              (config?.fields ?? []).map((field) => [field.name, field.label]),
            );
            const selfReview =
              !!revision.submitted_email &&
              revision.submitted_email === admin.email;

            return (
              <Card key={revision.id}>
                <header className="flex flex-col gap-3 border-b border-line-soft px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        tone={
                          ACTION_TONE[
                            revision.action as keyof typeof ACTION_TONE
                          ] ?? 'neutral'
                        }
                      >
                        {revision.action}
                      </Badge>
                      <Badge tone="neutral">
                        {config?.label ?? revision.entity}
                      </Badge>
                      {selfReview ? <Badge tone="gold">self review</Badge> : null}
                    </div>
                    <p className="mt-2 break-all font-mono text-xs text-ink">
                      {revision.row_id}
                    </p>
                    <p className="mt-1 text-[11px] text-muted">
                      Submitted {relativeTime(revision.submitted_at)} by{' '}
                      {revision.submitted_email ?? 'an unknown editor'}
                    </p>
                  </div>
                  <p className="shrink-0 text-[11px] text-muted">
                    {formatDateTime(revision.submitted_at)}
                  </p>
                </header>

                {revision.summary ? (
                  <div className="border-b border-line-soft bg-mist/50 px-5 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                      Change summary
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink">
                      {revision.summary}
                    </p>
                  </div>
                ) : null}

                <div className="px-5 py-4">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                    {changes.length} changed{' '}
                    {changes.length === 1 ? 'field' : 'fields'}
                  </p>

                  {changes.length === 0 ? (
                    <p className="text-sm text-muted">
                      The submitted snapshot matches the live row.
                    </p>
                  ) : (
                    <div className="overflow-x-auto rounded-md border border-line-soft">
                      <table className="w-full min-w-[560px] border-collapse text-left align-top text-xs">
                        <thead>
                          <tr className="border-b border-line-soft bg-mist/60">
                            <th className="w-44 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                              Field
                            </th>
                            <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                              Live now
                            </th>
                            <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                              After approval
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line-soft">
                          {changes.slice(0, 24).map((change) => (
                            <tr key={change.key} className="align-top">
                              <td className="px-3 py-2 font-semibold text-ink">
                                {labels.get(change.key) ?? change.key}
                                <span className="mt-0.5 block font-mono text-[10px] font-normal text-muted">
                                  {change.key}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-muted">
                                <span className="line-clamp-4 whitespace-pre-wrap break-words font-mono text-[11px]">
                                  {previewValue(change.before, 260)}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-ink">
                                <span className="line-clamp-4 whitespace-pre-wrap break-words font-mono text-[11px]">
                                  {previewValue(change.after, 260)}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {changes.length > 24 ? (
                    <p className="mt-2 text-[11px] text-muted">
                      Plus {changes.length - 24} more changed fields. The full
                      snapshot is stored in the revision and applied on
                      approval.
                    </p>
                  ) : null}

                  {revision.action === 'delete' ? (
                    <p className="mt-2 rounded border border-[#f4c7c3] bg-[#fff6f5] px-3 py-2 text-xs font-semibold text-[#a3231a]">
                      Approving removes this row from {revision.entity}. Any
                      approved delete cannot be undone from the admin.
                    </p>
                  ) : null}

                  <details className="mt-3">
                    <summary className="cursor-pointer text-xs font-bold text-brand-deep">
                      Inspect full snapshots
                    </summary>
                    <div className="mt-2 grid gap-3 lg:grid-cols-2">
                      <div>
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                          Live row at submission
                        </p>
                        <pre className="max-h-72 overflow-auto rounded border border-line bg-mist/60 p-3 font-mono text-[10px] leading-relaxed text-ink">
                          {revision.previous
                            ? JSON.stringify(revision.previous, null, 2)
                            : 'No previous row (new record).'}
                        </pre>
                      </div>
                      <div>
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                          Proposed snapshot
                        </p>
                        <pre className="max-h-72 overflow-auto rounded border border-line bg-paper p-3 font-mono text-[10px] leading-relaxed text-ink">
                          {revision.action === 'delete'
                            ? 'Row will be deleted.'
                            : JSON.stringify(revision.payload, null, 2)}
                        </pre>
                      </div>
                    </div>
                  </details>
                </div>

                <form
                  action={rejectRevision}
                  className="flex flex-col gap-3 border-t border-line-soft bg-mist/30 px-5 py-4 sm:flex-row sm:items-end"
                >
                  <input
                    type="hidden"
                    name="revisionId"
                    value={revision.id}
                  />
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={`note-${revision.id}`}
                      className="label mb-1.5"
                    >
                      Reviewer note (optional)
                    </label>
                    <input
                      id={`note-${revision.id}`}
                      name="note"
                      className="field"
                      placeholder="Why this is approved or rejected"
                      maxLength={300}
                    />
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      formAction={rejectRevision}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-line bg-paper px-3.5 py-2 text-xs font-bold text-[#a3231a] transition hover:border-[#d92d20]"
                    >
                      <XIcon className="size-3.5" />
                      Reject
                    </button>
                    <button
                      type="submit"
                      formAction={approveRevision}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-deep"
                    >
                      <CheckIcon className="size-3.5" />
                      Approve &amp; publish
                    </button>
                  </div>
                </form>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
