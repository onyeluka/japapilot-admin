import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PlusIcon, SearchIcon } from '@/components/icons';
import {
  Badge,
  ButtonLink,
  Card,
  EmptyState,
  Notice,
  PageHeader,
} from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import type { ColumnConfig } from '@/lib/entities';
import { getEntity } from '@/lib/entities';
import {
  formatDate,
  formatNumber,
  isStale,
  previewValue,
} from '@/lib/format';

type PageProps = {
  params: Promise<{ entity: string }>;
  searchParams: Promise<{ q?: string; error?: string }>;
};

function cellValue(column: ColumnConfig, value: unknown) {
  if (value === null || value === undefined || value === '') {
    return <span className="text-muted/60">—</span>;
  }

  switch (column.kind) {
    case 'boolean':
      return value ? (
        <Badge tone="green">Yes</Badge>
      ) : (
        <Badge tone="neutral">No</Badge>
      );
    case 'date':
      return (
        <span className="whitespace-nowrap">
          {formatDate(value)}
          {isStale(value) ? (
            <Badge tone="red" className="ml-1.5">
              stale
            </Badge>
          ) : null}
        </span>
      );
    case 'money':
      return <span className="tabular-nums">{formatNumber(value)}</span>;
    case 'tags':
      return Array.isArray(value) ? (
        value.length ? (
          <span className="text-xs">{value.join(', ')}</span>
        ) : (
          <span className="text-muted/60">—</span>
        )
      ) : (
        String(value)
      );
    case 'json':
      return (
        <span className="font-mono text-[11px] text-muted">
          {previewValue(value, 60)}
        </span>
      );
    default:
      return <span className="line-clamp-1">{String(value)}</span>;
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { entity } = await params;
  const config = getEntity(entity);
  return { title: config?.label ?? 'Catalogue' };
}

export default async function EntityListPage({
  params,
  searchParams,
}: PageProps) {
  const { entity } = await params;
  const { q = '', error } = await searchParams;
  const config = getEntity(entity);

  if (!config) {
    notFound();
  }

  const { supabase } = await requireAdmin();
  const search = q.trim();

  let query = supabase
    .from(config.table)
    .select('*')
    .order(config.orderBy, { ascending: config.ascending ?? true })
    .limit(200);

  if (search) {
    query = query.ilike(config.searchField, `%${search}%`);
  }

  const { data, error: queryError } = await query;
  const rows = data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title={config.label}
        description={config.description}
        actions={
          <>
            <ButtonLink href="/approvals">Review queue</ButtonLink>
            <ButtonLink href={`/content/${config.slug}/new`} variant="green">
              <PlusIcon className="size-4" />
              New {config.singular}
            </ButtonLink>
          </>
        }
      />

      {error ? (
        <Notice tone="danger" title="Could not complete that action">
          {error}
        </Notice>
      ) : null}

      {queryError ? (
        <Notice tone="danger" title="Could not load this catalogue">
          {queryError.message}
        </Notice>
      ) : null}

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-5 py-3.5">
          <form
            method="get"
            action={`/content/${config.slug}`}
            className="flex w-full max-w-md items-center gap-2"
          >
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                name="q"
                defaultValue={search}
                placeholder={`Search ${config.label.toLowerCase()} by ${config.searchField.replaceAll('_', ' ')}…`}
                className="field pl-8"
                aria-label={`Search ${config.label}`}
                maxLength={120}
              />
            </div>
            <button
              type="submit"
              className="rounded-md border border-line bg-paper px-3 py-2 text-xs font-bold text-ink transition hover:border-ink"
            >
              Search
            </button>
            {search ? (
              <Link
                href={`/content/${config.slug}`}
                className="text-xs font-semibold text-muted hover:text-ink"
              >
                Clear
              </Link>
            ) : null}
          </form>

          <p className="text-[11px] text-muted">
            {rows.length} {rows.length === 1 ? 'row' : 'rows'}
            {search ? ` matching “${search}”` : ''}
            {rows.length === 200 ? ' · showing first 200' : ''}
          </p>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title={
              search ? 'No matching rows' : `No ${config.label.toLowerCase()} yet`
            }
            description={
              search
                ? 'Try a shorter search term, or clear the search to see everything.'
                : `Create the first ${config.singular} and send it through review.`
            }
            action={
              search ? (
                <ButtonLink href={`/content/${config.slug}`}>
                  Clear search
                </ButtonLink>
              ) : (
                <ButtonLink
                  href={`/content/${config.slug}/new`}
                  variant="green"
                >
                  <PlusIcon className="size-4" />
                  New {config.singular}
                </ButtonLink>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line-soft bg-mist/60">
                  {config.list.map((column) => (
                    <th
                      key={column.name}
                      scope="col"
                      className="whitespace-nowrap px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted"
                    >
                      {column.label}
                    </th>
                  ))}
                  <th scope="col" className="w-16 px-4 py-2.5">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((row) => {
                  const key = String(row[config.key] ?? '');
                  const href = `/content/${config.slug}/${encodeURIComponent(key)}`;

                  return (
                    <tr
                      key={key}
                      className="group transition hover:bg-mist/50"
                    >
                      {config.list.map((column) => {
                        const isTitle = column.name === config.titleField;

                        return (
                          <td
                            key={column.name}
                            className="max-w-[18rem] px-4 py-2.5 align-middle text-[13px] text-ink"
                          >
                            {isTitle ? (
                              <Link
                                href={href}
                                className="font-semibold hover:text-brand-deep hover:underline"
                              >
                                {String(row[column.name] ?? '—')}
                              </Link>
                            ) : (
                              cellValue(column, row[column.name])
                            )}
                          </td>
                        );
                      })}
                      <td className="px-4 py-2.5 text-right">
                        <Link
                          href={href}
                          className="text-xs font-bold text-brand-deep hover:underline"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <p className="text-[11px] leading-relaxed text-muted">
        Key column:{' '}
        <code className="rounded bg-paper px-1 py-0.5 font-mono text-[10px] text-ink">
          {config.table}.{config.key}
        </code>
        . Editing or deleting creates a revision; the live row stays unchanged
        until approval.
      </p>
    </div>
  );
}
