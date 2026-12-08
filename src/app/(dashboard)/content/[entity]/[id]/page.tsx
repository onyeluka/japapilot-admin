import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { submitDelete } from '@/app/actions/content';
import { ArrowLeftIcon, PlusIcon } from '@/components/icons';
import { RecordForm } from '@/components/RecordForm';
import { SubmitButton } from '@/components/SubmitButton';
import {
  Badge,
  ButtonLink,
  Card,
  Notice,
  PageHeader,
} from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { getEntity } from '@/lib/entities';
import { relativeTime } from '@/lib/format';

type PageProps = {
  params: Promise<{ entity: string; id: string }>;
  searchParams: Promise<{ error?: string }>;
};

const STATUS_TONE = {
  pending: 'gold',
  approved: 'green',
  rejected: 'red',
} as const;

const ACTION_TONE = {
  create: 'green',
  update: 'blue',
  delete: 'red',
} as const;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { entity } = await params;
  const config = getEntity(entity);
  return { title: config ? `Edit ${config.singular}` : 'Edit record' };
}

export default async function EditEntityPage({
  params,
  searchParams,
}: PageProps) {
  const { entity, id } = await params;
  const { error } = await searchParams;
  const config = getEntity(entity);

  if (!config) {
    notFound();
  }

  const key = decodeURIComponent(id);
  const { supabase } = await requireAdmin();

  const [rowRes, historyRes] = await Promise.all([
    supabase.from(config.table).select('*').eq(config.key, key).maybeSingle(),
    supabase
      .from('content_revisions')
      .select(
        'id, action, status, summary, submitted_at, submitted_email, reviewed_at, review_note',
      )
      .eq('entity', config.table)
      .eq('row_id', key)
      .order('submitted_at', { ascending: false })
      .limit(6),
  ]);

  const row = rowRes.data as Record<string, unknown> | null;
  const history = historyRes.data ?? [];

  if (rowRes.error) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow={config.label}
          title={`Could not load this ${config.singular}`}
          actions={
            <ButtonLink href={`/content/${config.slug}`}>
              <ArrowLeftIcon className="size-4" />
              Back to {config.label}
            </ButtonLink>
          }
        />
        <Notice tone="danger" title="The database rejected the read">
          {rowRes.error.message}
        </Notice>
      </div>
    );
  }

  if (!row) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow={config.label}
          title={`${config.singular} not found`}
          actions={
            <ButtonLink href={`/content/${config.slug}`}>
              <ArrowLeftIcon className="size-4" />
              Back to {config.label}
            </ButtonLink>
          }
        />
        <Notice tone="warning" title="No live row with that key">
          <p>
            Nothing in {config.table} matches{' '}
            <span className="font-mono">{key}</span>. It may have been deleted
            after a revision was approved.
          </p>
          <p className="mt-2">
            <Link
              href={`/content/${config.slug}/new`}
              className="font-bold underline"
            >
              Create a new {config.singular}
            </Link>{' '}
            instead.
          </p>
        </Notice>
      </div>
    );
  }

  const title = String(row[config.titleField] ?? key);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={config.label}
        title={title}
        description={`${config.table} · ${config.key} ${key}`}
        actions={
          <>
            <ButtonLink href={`/content/${config.slug}`}>
              <ArrowLeftIcon className="size-4" />
              Back to {config.label}
            </ButtonLink>
            <ButtonLink
              href={`/content/${config.slug}/new`}
              variant="secondary"
            >
              <PlusIcon className="size-4" />
              New {config.singular}
            </ButtonLink>
          </>
        }
      />

      {error ? (
        <Notice tone="danger" title="Could not submit that change">
          {error}
        </Notice>
      ) : null}

      <RecordForm config={config} row={row} mode="edit" />

      <Card>
        <div className="border-b border-line-soft px-5 py-3.5">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            Revision history
          </h2>
        </div>

        {history.length === 0 ? (
          <p className="px-5 py-6 text-sm text-muted">
            No revisions for this row yet. Your next save will be the first.
          </p>
        ) : (
          <ul className="divide-y divide-line-soft">
            {history.map((revision) => (
              <li key={revision.id} className="px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    tone={
                      STATUS_TONE[
                        revision.status as keyof typeof STATUS_TONE
                      ] ?? 'neutral'
                    }
                  >
                    {revision.status}
                  </Badge>
                  <Badge
                    tone={
                      ACTION_TONE[
                        revision.action as keyof typeof ACTION_TONE
                      ] ?? 'neutral'
                    }
                  >
                    {revision.action}
                  </Badge>
                  <span className="ml-auto text-[11px] text-muted">
                    {relativeTime(revision.submitted_at)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-muted">
                  {revision.submitted_email ?? 'Unknown editor'}
                  {revision.reviewed_at
                    ? ` · reviewed ${relativeTime(revision.reviewed_at)}`
                    : ''}
                </p>
                {revision.summary ? (
                  <p className="mt-1 text-xs leading-relaxed text-ink">
                    {revision.summary}
                  </p>
                ) : null}
                {revision.review_note ? (
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Reviewer note: {revision.review_note}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}

        {history.some((revision) => revision.status === 'pending') ? (
          <p className="border-t border-line-soft px-5 py-3 text-[11px] text-muted">
            A pending revision exists for this row.{' '}
            <Link href="/approvals" className="font-bold text-brand-deep">
              Review it
            </Link>{' '}
            before submitting another change.
          </p>
        ) : null}
      </Card>

      <Card className="border-[#f4c7c3]">
        <details className="group">
          <summary className="flex cursor-pointer items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
            <div>
              <p className="text-sm font-bold text-[#a3231a]">
                Delete this {config.singular}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Sends a deletion request to the review queue. The live row stays
                until approved.
              </p>
            </div>
            <span className="text-xs font-bold text-muted group-open:hidden">
              Open
            </span>
            <span className="hidden text-xs font-bold text-muted group-open:inline">
              Close
            </span>
          </summary>

          <form
            action={submitDelete}
            className="space-y-3 border-t border-[#f4c7c3] px-5 py-4"
          >
            <input type="hidden" name="__entity" value={config.slug} />
            <input type="hidden" name="__key" value={key} />
            <div>
              <label htmlFor="delete-summary" className="label mb-1.5">
                Reason for deletion
              </label>
              <input
                id="delete-summary"
                name="__summary"
                className="field"
                placeholder="e.g. Duplicate of another listing, confirmed against the source"
                maxLength={300}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <SubmitButton variant="danger" pendingLabel="Submitting…">
                Request deletion
              </SubmitButton>
              <p className="text-[11px] text-muted">
                Requires approval before the row is removed.
              </p>
            </div>
          </form>
        </details>
      </Card>
    </div>
  );
}
