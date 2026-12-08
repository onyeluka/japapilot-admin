export interface DiffEntry {
  key: string;
  before: unknown;
  after: unknown;
}

const IGNORED = new Set(['created_at', 'updated_at']);

/**
 * Field-level diff between the stored row and the proposed snapshot. For a
 * create, `before` is null; for a delete, `after` is empty.
 */
export function diffRows(
  before: Record<string, unknown> | null,
  after: Record<string, unknown> | null,
): DiffEntry[] {
  const previous = before ?? {};
  const next = after ?? {};
  const keys = new Set([...Object.keys(previous), ...Object.keys(next)]);

  return [...keys]
    .filter((key) => !IGNORED.has(key))
    .filter((key) => JSON.stringify(previous[key]) !== JSON.stringify(next[key]))
    .sort()
    .map((key) => ({
      key,
      before: previous[key],
      after: next[key],
    }));
}
