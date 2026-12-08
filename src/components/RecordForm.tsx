'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { submitRevision } from '@/app/actions/content';
import type { EntityConfig, FieldConfig } from '@/lib/entities';
import { inputValue, isChecked } from '@/lib/fields';
import { cx } from '@/lib/format';
import { SubmitButton } from './SubmitButton';

type Mode = 'create' | 'edit';

function groupFields(config: EntityConfig) {
  const groups: Array<{ name: string; fields: FieldConfig[] }> = [];
  for (const field of config.fields) {
    const name = field.section ?? 'Details';
    let group = groups.find((candidate) => candidate.name === name);
    if (!group) {
      group = { name, fields: [] };
      groups.push(group);
    }
    group.fields.push(field);
  }
  return groups;
}

function FieldControl({
  field,
  row,
  readOnly,
}: {
  field: FieldConfig;
  row: Record<string, unknown>;
  readOnly: boolean;
}) {
  const id = `field-${field.name}`;
  const common = {
    id,
    name: field.name,
    required: field.required,
    readOnly,
    'aria-describedby': field.help ? `${id}-help` : undefined,
    className: cx('field', field.wide && 'col-span-full'),
  };

  if (field.type === 'boolean') {
    return (
      <label className="col-span-full flex cursor-pointer items-center gap-2.5 rounded-md border border-line bg-paper px-3 py-2.5">
        <input
          type="checkbox"
          name={field.name}
          value="true"
          defaultChecked={isChecked(row, field)}
          className="size-4 accent-[#0e7c4a]"
        />
        <span className="text-sm font-semibold text-ink">{field.label}</span>
        {field.help ? (
          <span className="ml-auto text-xs text-muted">{field.help}</span>
        ) : null}
      </label>
    );
  }

  let control: React.ReactNode;

  if (field.type === 'textarea' || field.type === 'json') {
    control = (
      <textarea
        {...common}
        rows={field.rows ?? 4}
        defaultValue={inputValue(row, field)}
        spellCheck={field.type !== 'json'}
        placeholder={field.placeholder}
        className={cx(
          common.className,
          field.type === 'json' &&
            'min-h-48 font-mono text-xs leading-relaxed',
        )}
      />
    );
  } else if (field.type === 'select') {
    const current = String(row[field.name] ?? '');
    const options = field.options ?? [];
    const hasCurrent =
      !current || options.some((option) => option.value === current);

    control = (
      <select {...common} defaultValue={current}>
        {!field.required ? <option value="">—</option> : null}
        {!hasCurrent ? (
          <option value={current}>{current} (current)</option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  } else if (field.type === 'color') {
    const value = String(row[field.name] ?? '');
    control = (
      <input
        {...common}
        type="color"
        defaultValue={/^#[0-9a-f]{6}$/i.test(value) ? value : '#0E7C4A'}
        className={cx(common.className, 'h-10 p-1')}
      />
    );
  } else {
    control = (
      <input
        {...common}
        type={
          field.type === 'number'
            ? 'number'
            : field.type === 'date'
              ? 'date'
              : field.type === 'url'
                ? 'url'
                : 'text'
        }
        step={field.type === 'number' ? 'any' : undefined}
        defaultValue={inputValue(row, field)}
        placeholder={field.placeholder}
      />
    );
  }

  return (
    <div className={cx('min-w-0', field.wide && 'col-span-full')}>
      <label htmlFor={id} className="label mb-1.5">
        {field.label}
        {field.required ? (
          <span className="ml-1 text-danger" aria-hidden="true">
            *
          </span>
        ) : null}
        {readOnly ? (
          <span className="ml-2 normal-case tracking-normal text-[10px] font-medium text-muted">
            primary key
          </span>
        ) : null}
      </label>
      {control}
      {field.help ? (
        <p id={`${id}-help`} className="mt-1.5 text-xs leading-relaxed text-muted">
          {field.help}
        </p>
      ) : null}
    </div>
  );
}

export function RecordForm({
  config,
  row,
  mode,
}: {
  config: EntityConfig;
  row: Record<string, unknown>;
  mode: Mode;
}) {
  const [state, formAction] = useActionState(submitRevision, null);
  const groups = groupFields(config);
  const keyValue = String(row[config.key] ?? '');

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="__entity" value={config.slug} />
      <input type="hidden" name="__mode" value={mode} />
      {mode === 'edit' ? (
        <input type="hidden" name="__key" value={keyValue} />
      ) : null}

      {state?.error ? (
        <div
          role="alert"
          className="rounded-md border border-[#f4c7c3] bg-[#fff6f5] px-4 py-3 text-sm font-medium text-[#a3231a]"
        >
          {state.error}
        </div>
      ) : null}

      <div className="rounded-md border border-[#f0dba1] bg-[#fffaf0] px-4 py-3 text-sm leading-relaxed text-[#7a5a00]">
        <span className="font-bold">Nothing goes live yet.</span> Saving creates
        a pending revision. A reviewer must approve it in{' '}
        <Link href="/approvals" className="font-bold underline">
          Approvals
        </Link>
        .
      </div>

      <div>
        <label htmlFor="change-summary" className="label mb-1.5">
          Change summary
        </label>
        <input
          id="change-summary"
          name="__summary"
          className="field"
          placeholder="What changed and where did you verify it? Reviewers see this."
        />
      </div>

      {groups.map((group) => (
        <section
          key={group.name}
          className="rounded-lg border border-line-soft bg-paper"
        >
          <header className="border-b border-line-soft px-5 py-3">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              {group.name}
            </h2>
          </header>
          <div className="grid gap-5 p-5 md:grid-cols-2">
            {group.fields.map((field) => (
              <FieldControl
                key={field.name}
                field={field}
                row={row}
                readOnly={mode === 'edit' && field.name === config.key}
              />
            ))}
          </div>
        </section>
      ))}

      <div className="flex flex-wrap items-center gap-3 border-t border-line-soft pt-5">
        <SubmitButton pendingLabel="Submitting…" variant="green">
          Submit for review
        </SubmitButton>
        <Link
          href={`/content/${config.slug}`}
          className="text-sm font-semibold text-muted hover:text-ink"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
